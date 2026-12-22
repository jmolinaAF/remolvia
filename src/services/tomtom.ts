// Conexión con TomTom: buscar lugares y calcular rutas para vehículos con remolque.
// Todo lo específico de TomTom está en este archivo, para poder cambiar de
// proveedor de mapas (por ejemplo, a HERE) sin tocar el resto de la app.
import { LIMITES_REMOLQUE, TipoVia } from '../constants/normativa';
import { PerfilRemolque } from '../types/perfil';
import { Coordenada, Instruccion, LugarCercano, ParadaDescanso, Ruta, Tramo } from '../types/ruta';
import { calcularParadas, distanciasAcumuladas } from '../utils/geo';

const CLAVE = process.env.EXPO_PUBLIC_TOMTOM_API_KEY ?? '';
const BASE = 'https://api.tomtom.com';
// Países en los que buscar lugares (España, Portugal, Francia y Andorra)
const PAISES = 'ES,PT,FR,AD';

export interface OpcionesRuta {
  evitarPeajes: boolean;
}

export class ErrorRuta extends Error {}

function comprobarClave() {
  if (!CLAVE) {
    throw new ErrorRuta(
      'Falta la clave de TomTom. Revisa el archivo .env.local y reinicia con "npx expo start --clear".',
    );
  }
}

async function pedir(url: string): Promise<any> {
  let resp: Response;
  try {
    resp = await fetch(url);
  } catch {
    throw new ErrorRuta('Sin conexión a internet. Inténtalo de nuevo.');
  }
  if (resp.status === 403 || resp.status === 401) {
    throw new ErrorRuta('TomTom ha rechazado la clave. Comprueba que está bien copiada en .env.local.');
  }
  if (resp.status === 429) {
    throw new ErrorRuta('Has llegado al límite gratuito de peticiones de hoy en TomTom.');
  }
  if (!resp.ok) {
    let detalle = '';
    try {
      const cuerpo = await resp.json();
      detalle = cuerpo?.detailedError?.message ?? cuerpo?.error?.description ?? '';
    } catch {}
    throw new ErrorRuta(`TomTom no pudo calcular la ruta (${resp.status}). ${detalle}`.trim());
  }
  return resp.json();
}

/** Busca un lugar por texto (dirección, pueblo, hípica…) y devuelve su posición */
export async function buscarLugar(texto: string): Promise<{ nombre: string; coordenada: Coordenada }> {
  comprobarClave();
  const url =
    `${BASE}/search/2/search/${encodeURIComponent(texto.trim())}.json` +
    `?key=${CLAVE}&limit=1&language=es-ES&countrySet=${PAISES}`;
  const datos = await pedir(url);
  const r = datos?.results?.[0];
  if (!r?.position) throw new ErrorRuta(`No he encontrado "${texto}". Prueba a añadir el pueblo o la provincia.`);
  const nombre = r.poi?.name ? `${r.poi.name}, ${r.address?.municipality ?? ''}` : r.address?.freeformAddress ?? texto;
  return {
    nombre: nombre.replace(/, $/, ''),
    coordenada: { latitude: r.position.lat, longitude: r.position.lon },
  };
}

// TomTom devuelve los tipos de sección en mayúsculas (MOTORWAY, SPEED_LIMIT…)
const norm = (s: string) => String(s ?? '').toUpperCase().replace(/_/g, '');

/** Calcula la ruta entre dos puntos para el perfil de remolque indicado */
export async function calcularRuta(
  origen: { nombre: string; coordenada: Coordenada },
  destino: { nombre: string; coordenada: Coordenada },
  perfil: PerfilRemolque,
  opciones: OpcionesRuta,
): Promise<Ruta> {
  comprobarClave();
  const o = origen.coordenada;
  const d = destino.coordenada;
  const params = new URLSearchParams({
    key: CLAVE,
    travelMode: 'car',
    routeType: 'fastest',
    traffic: 'true',
    // Medidas y peso del conjunto coche + remolque
    vehicleLength: String(perfil.largoTotal || 0),
    vehicleWidth: String(perfil.ancho || 0),
    vehicleHeight: String(perfil.alto || 0),
    vehicleWeight: String(Math.round(perfil.pesoTotal || 0)),
    // Así el tiempo estimado tiene en cuenta que con remolque vas como mucho a 90
    vehicleMaxSpeed: String(LIMITES_REMOLQUE.autopista),
  });
  // Tramos que queremos que nos marque TomTom
  for (const s of ['motorway', 'urban', 'speedLimit']) params.append('sectionType', s);
  if (opciones.evitarPeajes) params.append('avoid', 'tollRoads');
  // Instrucciones de giro en texto y en español
  params.append('instructionsType', 'text');
  params.append('language', 'es-ES');

  const url = `${BASE}/routing/1/calculateRoute/${o.latitude},${o.longitude}:${d.latitude},${d.longitude}/json?${params}`;
  const datos = await pedir(url);
  const ruta = datos?.routes?.[0];
  if (!ruta) throw new ErrorRuta('TomTom no ha encontrado ninguna ruta posible para tu vehículo.');

  const puntos: Coordenada[] = (ruta.legs ?? []).flatMap((leg: any) =>
    (leg.points ?? []).map((p: any) => ({ latitude: p.latitude, longitude: p.longitude })),
  );
  const ultimo = Math.max(0, puntos.length - 1);

  // 1) Tipo de vía de cada punto: convencional por defecto, luego autovía y ciudad
  const via: TipoVia[] = puntos.map(() => 'convencional');
  const senal: (number | undefined)[] = puntos.map(() => undefined);
  const secciones: any[] = ruta.sections ?? [];
  const rango = (s: any) => [Math.max(0, s.startPointIndex ?? 0), Math.min(ultimo, s.endPointIndex ?? ultimo)];
  for (const s of secciones) {
    const tipo = norm(s.sectionType);
    const [a, b] = rango(s);
    if (tipo === 'MOTORWAY') for (let i = a; i <= b; i++) via[i] = 'autopista';
  }
  for (const s of secciones) {
    const [a, b] = rango(s);
    const tipo = norm(s.sectionType);
    if (tipo === 'URBAN') for (let i = a; i <= b; i++) if (via[i] !== 'autopista') via[i] = 'urbana';
    if (tipo === 'SPEEDLIMIT' && s.maxSpeedLimitInKmh) for (let i = a; i <= b; i++) senal[i] = s.maxSpeedLimitInKmh;
  }

  // 2) Agrupar puntos seguidos con el mismo tipo de vía y señal en tramos
  const tramos: Tramo[] = [];
  for (let i = 0; i < puntos.length; i++) {
    const ult = tramos[tramos.length - 1];
    if (ult && ult.tipoVia === via[i] && ult.limiteSenal === senal[i]) ult.fin = i;
    else tramos.push({ inicio: i, fin: i, tipoVia: via[i], limiteSenal: senal[i] });
  }

  const duracion = ruta.summary?.travelTimeInSeconds ?? 0;
  const distancias = distanciasAcumuladas(puntos);
  const llevaAnimales = perfil.tipo === 'caballos' || perfil.tipo === 'ganado';
  const paradasBase = llevaAnimales
    ? calcularParadas(puntos, distancias, duracion, perfil.pausaCadaMin ?? 0)
    : [];

  // 3) Instrucciones de giro
  const instrucciones: Instruccion[] = (ruta.guidance?.instructions ?? [])
    .filter((ins: any) => typeof ins.pointIndex === 'number' && ins.message)
    .map((ins: any) => ({
      indice: Math.min(ultimo, ins.pointIndex),
      mensaje: String(ins.message),
      maniobra: ins.maneuver,
    }));

  return {
    origenNombre: origen.nombre,
    destinoNombre: destino.nombre,
    puntos,
    distancias,
    tramos,
    instrucciones,
    distanciaMetros: ruta.summary?.lengthInMeters ?? 0,
    duracionSegundos: duracion,
    paradas: await completarParadas(paradasBase, llevaAnimales),
  };
}

/** Busca el lugar (POI) más cercano a una posición que coincida con el texto */
export async function buscarCerca(
  texto: string,
  cerca: Coordenada,
  radioMetros: number,
): Promise<LugarCercano | undefined> {
  comprobarClave();
  const url =
    `${BASE}/search/2/search/${encodeURIComponent(texto)}.json` +
    `?key=${CLAVE}&lat=${cerca.latitude}&lon=${cerca.longitude}` +
    `&radius=${radioMetros}&limit=1&idxSet=POI&language=es-ES`;
  const datos = await pedir(url);
  const r = datos?.results?.[0];
  if (!r?.position || !r?.poi?.name) return undefined;
  return {
    nombre: r.poi.name,
    coordenada: { latitude: r.position.lat, longitude: r.position.lon },
    distancia: Math.round(r.dist ?? 0),
  };
}

/** Añade a cada parada el área de servicio y, si llevas animales, el veterinario más cercano */
async function completarParadas(
  paradas: ParadaDescanso[],
  llevaAnimales: boolean,
): Promise<ParadaDescanso[]> {
  // Si una búsqueda falla, la parada se queda con su punto aproximado
  const seguro = async (p: Promise<LugarCercano | undefined>) => {
    try {
      return await p;
    } catch {
      return undefined;
    }
  };
  return Promise.all(
    paradas.map(async (parada) => {
      const area =
        (await seguro(buscarCerca('área de servicio', parada.coordenada, 10000))) ??
        (await seguro(buscarCerca('gasolinera', parada.coordenada, 10000)));
      const veterinario = llevaAnimales
        ? await seguro(buscarCerca('veterinario', parada.coordenada, 25000))
        : undefined;
      return { ...parada, area, veterinario };
    }),
  );
}
