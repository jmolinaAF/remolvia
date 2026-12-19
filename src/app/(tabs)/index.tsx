// Pantalla principal: mapa, tu posición, velocidad y límite con remolque
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Velocimetro } from '../../components/Velocimetro';
import { limiteEfectivo, NOMBRE_VIA, TipoVia } from '../../constants/normativa';
import { COLORES, RADIO } from '../../constants/tema';
import { usePerfiles } from '../../context/PerfilesContext';
import { infoTipo } from '../../types/perfil';

// Centro de España para cuando aún no tenemos tu ubicación
const REGION_INICIAL = {
  latitude: 40.4168,
  longitude: -3.7038,
  latitudeDelta: 6,
  longitudeDelta: 6,
};

const VIAS: TipoVia[] = ['autopista', 'convencional', 'urbana'];

export default function MapaScreen() {
  const { perfilActivo } = usePerfiles();
  const [permiso, setPermiso] = useState<'pendiente' | 'si' | 'no'>('pendiente');
  const [velocidad, setVelocidad] = useState<number | null>(null);
  // Hasta conectar el servicio de mapas, el tipo de vía se elige a mano
  const [via, setVia] = useState<TipoVia>('convencional');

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
        },
      );
    })();
    return () => suscripcion?.remove();
  }, []);

  const limite = limiteEfectivo(via);
  const tipo = perfilActivo ? infoTipo(perfilActivo.tipo) : undefined;

  return (
    <View style={styles.contenedor}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={REGION_INICIAL}
        showsUserLocation={permiso === 'si'}
        followsUserLocation={permiso === 'si'}
        showsMyLocationButton
        showsCompass
      />

      <SafeAreaView edges={['top']} style={styles.arriba} pointerEvents="box-none">
        <Pressable style={styles.chipPerfil} onPress={() => router.push('/perfiles')}>
          <MaterialCommunityIcons
            name={tipo?.icono ?? 'truck-trailer'}
            size={22}
            color={COLORES.primario}
          />
          <Text style={styles.chipTexto} numberOfLines={1}>
            {perfilActivo?.nombre ?? 'Elige tu remolque'}
          </Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color={COLORES.textoSuave} />
        </Pressable>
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
          <View style={styles.selector}>
            {VIAS.map((v) => (
              <Pressable
                key={v}
                onPress={() => setVia(v)}
                style={[styles.opcion, via === v && styles.opcionActiva]}
              >
                <Text style={[styles.opcionTexto, via === v && { color: '#fff' }]}>
                  {NOMBRE_VIA[v]}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.nota}>Pronto se detectará el tipo de vía automáticamente.</Text>
        </View>
      </View>
    </View>
  );
}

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
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  chipTexto: { fontSize: 15, fontWeight: '700', color: COLORES.texto, flexShrink: 1 },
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
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  panelTitulo: { fontSize: 14, fontWeight: '700', color: COLORES.texto },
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
