// Pantalla principal: mapa, tu posición, velocidad, ruta y límite con remolque
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Velocimetro } from '../../components/Velocimetro';
import { limiteEfectivo, NOMBRE_VIA, TipoVia } from '../../constants/normativa';
import { COLORES, RADIO } from '../../constants/tema';
import { usePerfiles } from '../../context/PerfilesContext';
import { useAjustes } from '../../context/AjustesContext';
import { useRuta } from '../../context/RutaContext';
import { useAvisos } from '../../hooks/useAvisos';
import { infoTipo } from '../../types/perfil';
import { Coordenada } from '../../types/ruta';
import {
  formatoDistancia,
  formatoDuracion,
  limiteEnPunto,
  puntoMasCercano,
} from '../../utils/geo';

// Centro de España para cuando aún no tenemos tu ubicación
const REGION_INICIAL = {
  latitude: 40.4168,
  longitude: -3.7038,
  latitudeDelta: 6,
  longitudeDelta: 6,
};

const VIAS: TipoVia[] = ['autopista', 'convencional', 'urbana'];
// A partir de esta distancia a la ruta consideramos que te has salido de ella
const FUERA_DE_RUTA_M = 150;

export default function MapaScreen() {
  const { perfilActivo } = usePerfiles();
  const { ruta, setRuta } = useRuta();
  const { ajustes } = useAjustes();
  const mapa = useRef<MapView>(null);
  const [permiso, setPermiso] = useState<'pendiente' | 'si' | 'no'>('pendiente');
  const [velocidad, setVelocidad] = useState<number | null>(null);
  const [posicion, setPosicion] = useState<Coordenada | null>(null);
  // Sin ruta, el tipo de vía se elige a mano
  const [viaManual, setViaManual] = useState<TipoVia>('convencional');

  useEffect(() => {
    let suscripcion: Location.LocationSubscription | undefined;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermiso('no');
        return;
      }
      setPermiso('si');
      suscripcion = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 2 },
        (pos) => {
          const ms = pos.coords.speed;
          // speed viene en m/s; puede ser null o negativa si no hay dato
          setVelocidad(ms !== null && ms >= 0 ? ms * 3.6 : null);
          setPosicion({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        },
      );
    })();
    return () => suscripcion?.remove();
  }, []);

  // Al calcular una ruta nueva, encuadrarla en el mapa
  useEffect(() => {
    if (!ruta || ruta.puntos.length < 2) return;
    const t = setTimeout(() => {
      mapa.current?.fitToCoordinates(ruta.puntos, {
        edgePadding: { top: 120, right: 40, bottom: 260, left: 40 },
        animated: true,
      });
    }, 300);
    return () => clearTimeout(t);
  }, [ruta]);

  // Con ruta: el tipo de vía y el límite salen del tramo en el que estás
  const enRuta = useMemo(() => {
    if (!ruta || !posicion || ruta.puntos.length === 0) return null;
    const { indice, metros } = puntoMasCercano(ruta.puntos, posicion);
    if (metros > FUERA_DE_RUTA_M) return { fuera: true as const };
    return { fuera: false as const, indice, ...limiteEnPunto(ruta.tramos, indice) };
  }, [ruta, posicion]);

  const automatico = enRuta && !enRuta.fuera;
  const via: TipoVia = automatico ? enRuta.tipoVia : viaManual;
  const limite = automatico ? enRuta.limite : limiteEfectivo(viaManual);
  const siguiente = useAvisos({
    ajustes,
    velocidad,
    limite,
    ruta,
    indice: automatico ? enRuta.indice : null,
  });
  const tipo = perfilActivo ? infoTipo(perfilActivo.tipo) : undefined;
  const fin = ruta?.puntos[ruta.puntos.length - 1];

  return (
    <View style={styles.contenedor}>
      <MapView
        ref={mapa}
        style={StyleSheet.absoluteFill}
        initialRegion={REGION_INICIAL}
        showsUserLocation={permiso === 'si'}
        followsUserLocation={permiso === 'si' && !ruta}
        showsMyLocationButton
        showsCompass
      >
        {ruta && (
          <>
            <Polyline coordinates={ruta.puntos} strokeColor={COLORES.primario} strokeWidth={6} />
            <Marker coordinate={ruta.puntos[0]} title="Salida" description={ruta.origenNombre} pinColor="green" />
            {fin && <Marker coordinate={fin} title="Destino" description={ruta.destinoNombre} />}
            {ruta.paradas.map((p, i) => (
              <Marker
                key={`parada-${i}`}
                coordinate={p.area?.coordenada ?? p.coordenada}
                title={`Descanso ${i + 1}${p.area ? `: ${p.area.nombre}` : ''}`}
                description={[
                  `Aprox. a las ${formatoDuracion(p.minutos * 60)} de viaje`,
                  p.veterinario
                    ? `Veterinario: ${p.veterinario.nombre} (${formatoDistancia(p.veterinario.distancia)})`
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
                pinColor="orange"
              />
            ))}
          </>
        )}
      </MapView>

      <SafeAreaView edges={['top']} style={styles.arriba} pointerEvents="box-none">
        <Pressable style={styles.chipPerfil} onPress={() => router.push('/perfiles')}>
          <MaterialCommunityIcons name={tipo?.icono ?? 'truck-trailer'} size={22} color={COLORES.primario} />
          <Text style={styles.chipTexto} numberOfLines={1}>
            {perfilActivo?.nombre ?? 'Elige tu remolque'}
          </Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color={COLORES.textoSuave} />
        </Pressable>

        {siguiente && (
          <View style={styles.giro}>
            <MaterialCommunityIcons name={iconoManiobra(siguiente.instruccion.maniobra)} size={30} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.giroMetros}>{formatoDistancia(siguiente.metros)}</Text>
              <Text style={styles.giroTexto} numberOfLines={2}>
                {siguiente.instruccion.mensaje}
              </Text>
            </View>
          </View>
        )}

        {ruta && !siguiente && (
          <View style={styles.resumen}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resumenTitulo} numberOfLines={1}>
                {ruta.destinoNombre}
              </Text>
              <Text style={styles.resumenTexto}>
                {formatoDistancia(ruta.distanciaMetros)} · {formatoDuracion(ruta.duracionSegundos)}
                {ruta.paradas.length ? ` · ${ruta.paradas.length} descanso${ruta.paradas.length > 1 ? 's' : ''}` : ''}
              </Text>
            </View>
            <Pressable onPress={() => setRuta(null)} hitSlop={10} style={styles.cerrar}>
              <MaterialCommunityIcons name="close" size={20} color={COLORES.textoSuave} />
            </Pressable>
          </View>
        )}

        {permiso === 'no' && (
          <Text style={styles.aviso}>
            Activa la ubicación en Ajustes del iPhone para ver tu posición y velocidad.
          </Text>
        )}
      </SafeAreaView>

      <View style={styles.panel}>
        <Velocimetro velocidad={velocidad} limite={limite} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={styles.panelTitulo}>Límite con remolque</Text>
          {automatico ? (
            <>
              <Text style={styles.viaAuto}>{NOMBRE_VIA[via]}</Text>
              <Text style={styles.nota}>Detectado según tu ruta.</Text>
            </>
          ) : (
            <>
              <View style={styles.selector}>
                {VIAS.map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => setViaManual(v)}
                    style={[styles.opcion, viaManual === v && styles.opcionActiva]}
                  >
                    <Text style={[styles.opcionTexto, viaManual === v && { color: '#fff' }]}>
                      {NOMBRE_VIA[v]}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.nota}>
                {enRuta?.fuera
                  ? 'Te has salido de la ruta: elige el tipo de vía.'
                  : 'Calcula una ruta para detectarlo solo.'}
              </Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

type Icono = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Icono según la maniobra que devuelve TomTom (TURN_LEFT, ROUNDABOUT_RIGHT…) */
function iconoManiobra(maniobra?: string): Icono {
  const m = (maniobra ?? '').toUpperCase();
  if (m.includes('ROUNDABOUT')) return 'rotate-right';
  if (m.includes('ARRIVE')) return 'flag-checkered';
  if (m.includes('LEFT')) return 'arrow-top-left';
  if (m.includes('RIGHT')) return 'arrow-top-right';
  if (m.includes('MOTORWAY') || m.includes('EXIT')) return 'highway';
  return 'arrow-up';
}

const sombra = {
  shadowColor: '#000',
  shadowOpacity: 0.15,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 4,
};

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  arriba: { position: 'absolute', top: 0, left: 0, right: 0, padding: 16, gap: 8 },
  chipPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    maxWidth: '90%',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    ...sombra,
  },
  chipTexto: { fontSize: 15, fontWeight: '700', color: COLORES.texto, flexShrink: 1 },
  resumen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: RADIO,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...sombra,
  },
  resumenTitulo: { fontSize: 15, fontWeight: '700', color: COLORES.texto },
  resumenTexto: { fontSize: 13, color: COLORES.textoSuave, marginTop: 2 },
  cerrar: { padding: 4 },
  giro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORES.primario,
    borderRadius: RADIO,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...sombra,
  },
  giroMetros: { fontSize: 22, fontWeight: '800', color: '#fff' },
  giroTexto: { fontSize: 14, color: '#fff', marginTop: 2 },
  aviso: {
    backgroundColor: COLORES.peligroClaro,
    color: COLORES.peligro,
    padding: 10,
    borderRadius: 10,
    fontSize: 13,
  },
  panel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO,
    ...sombra,
    shadowRadius: 10,
    elevation: 6,
  },
  panelTitulo: { fontSize: 14, fontWeight: '700', color: COLORES.texto },
  viaAuto: { fontSize: 18, fontWeight: '800', color: COLORES.primario },
  selector: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  opcion: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORES.primarioClaro,
  },
  opcionActiva: { backgroundColor: COLORES.primario },
  opcionTexto: { fontSize: 13, fontWeight: '600', color: COLORES.primario },
  nota: { fontSize: 11, color: COLORES.textoSuave },
});
