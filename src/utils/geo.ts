// Cálculos geográficos sencillos sobre la ruta
import { limiteEfectivo, TipoVia } from '../constants/normativa';
import { Coordenada, ParadaDescanso, Tramo } from '../types/ruta';

/** Distancia en metros entre dos coordenadas (fórmula del haversine) */
export function distanciaMetros(a: Coordenada, b: Coordenada): number {
  const R = 6371000;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Índice del punto de la ruta más cercano a una posición, y a qué distancia está */
export function puntoMasCercano(
  puntos: Coordenada[],
  pos: Coordenada,
): { indice: number; metros: number } {
  let indice = 0;
  let metros = Infinity;
  for (let i = 0; i < puntos.length; i++) {
    const d = distanciaMetros(puntos[i], pos);
    if (d < metros) {
      metros = d;
      indice = i;
    }
  }
  return { indice, metros };
}

/** Tipo de vía y límite (con remolque) en un punto de la ruta */
export function limiteEnPunto(
  tramos: Tramo[],
  indice: number,
): { tipoVia: TipoVia; limite: number } {
  const tramo = tramos.find((t) => indice >= t.inicio && indice <= t.fin);
  const tipoVia: TipoVia = tramo?.tipoVia ?? 'convencional';
  return { tipoVia, limite: limiteEfectivo(tipoVia, tramo?.limiteSenal) };
}

/**
 * Paradas de descanso aproximadas: reparte el tiempo total por la distancia
 * recorrida (suponemos velocidad media constante a lo largo de la ruta).
 */
export function calcularParadas(
  puntos: Coordenada[],
  duracionSegundos: number,
  cadaMinutos: number,
): ParadaDescanso[] {
  if (!cadaMinutos || puntos.length < 2) return [];
  const acumulada = [0];
  for (let i = 1; i < puntos.length; i++) {
    acumulada.push(acumulada[i - 1] + distanciaMetros(puntos[i - 1], puntos[i]));
  }
  const total = acumulada[acumulada.length - 1];
  const totalMin = duracionSegundos / 60;
  const paradas: ParadaDescanso[] = [];
  let j = 0;
  for (let min = cadaMinutos; min < totalMin; min += cadaMinutos) {
    const objetivo = total * (min / totalMin);
    while (j < acumulada.length - 1 && acumulada[j] < objetivo) j++;
    paradas.push({ coordenada: puntos[j], minutos: Math.round(min) });
  }
  return paradas;
}

export function formatoDistancia(metros: number): string {
  return metros < 1000 ? `${Math.round(metros)} m` : `${(metros / 1000).toFixed(metros < 10000 ? 1 : 0)} km`;
}

export function formatoDuracion(segundos: number): string {
  const min = Math.round(segundos / 60);
  const h = Math.floor(min / 60);
  return h ? `${h} h ${min % 60} min` : `${min} min`;
}
