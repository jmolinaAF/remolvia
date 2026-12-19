// Planificar una ruta adaptada al remolque con TomTom
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { COLORES, ESPACIO, RADIO } from '../../constants/tema';
import { usePerfiles } from '../../context/PerfilesContext';
import { useRuta } from '../../context/RutaContext';
import { buscarLugar, calcularRuta, ErrorRuta } from '../../services/tomtom';
import { infoTipo } from '../../types/perfil';
import { formatoDistancia, formatoDuracion } from '../../utils/geo';

export default function RutaScreen() {
  const { perfilActivo } = usePerfiles();
  const { ruta, setRuta } = useRuta();
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [evitarPeajes, setEvitarPeajes] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const tipo = perfilActivo ? infoTipo(perfilActivo.tipo) : undefined;

  async function calcular() {
    setError('');
    if (!perfilActivo) {
      setError('Primero crea o elige un remolque en la pestaña Remolques.');
      return;
    }
    if (!destino.trim()) {
      setError('Escribe un destino.');
      return;
    }
    setCargando(true);
    try {
      // Origen: lo escrito, o tu ubicación actual si lo dejas vacío
      let lugarOrigen;
      if (origen.trim()) {
        lugarOrigen = await buscarLugar(origen);
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') throw new ErrorRuta('Escribe un origen o permite el acceso a tu ubicación.');
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        lugarOrigen = {
          nombre: 'Tu ubicación',
          coordenada: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
        };
      }
      const lugarDestino = await buscarLugar(destino);
      const nueva = await calcularRuta(lugarOrigen, lugarDestino, perfilActivo, { evitarPeajes });
      setRuta(nueva);
      router.navigate('/');
    } catch (e) {
      setError(e instanceof ErrorRuta ? e.message : 'Algo ha fallado al calcular la ruta. Inténtalo de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <View style={styles.tarjeta}>
        <View style={styles.campo}>
          <MaterialCommunityIcons name="circle-outline" size={18} color={COLORES.primario} />
          <TextInput
            style={styles.input}
            placeholder="Origen (vacío = tu ubicación)"
            placeholderTextColor={COLORES.textoSuave}
            value={origen}
            onChangeText={setOrigen}
            returnKeyType="next"
          />
        </View>
        <View style={styles.separador} />
        <View style={styles.campo}>
          <MaterialCommunityIcons name="map-marker" size={18} color={COLORES.acento} />
          <TextInput
            style={styles.input}
            placeholder="Destino: hípica, camping, pueblo…"
            placeholderTextColor={COLORES.textoSuave}
            value={destino}
            onChangeText={setDestino}
            returnKeyType="search"
            onSubmitEditing={calcular}
          />
        </View>
      </View>

      <Text style={styles.seccion}>Tu vehículo</Text>
      <View style={styles.tarjeta}>
        {perfilActivo && tipo ? (
          <Text style={styles.texto}>
            {perfilActivo.nombre} · {perfilActivo.largoTotal} m de largo · {perfilActivo.alto} m de
            alto · {perfilActivo.pesoTotal} kg
            {tipo.llevaAnimales && perfilActivo.pausaCadaMin
              ? `\nParada de descanso cada ${perfilActivo.pausaCadaMin} min`
              : ''}
          </Text>
        ) : (
          <Text style={styles.texto}>Crea un perfil en la pestaña Remolques.</Text>
        )}
      </View>

      <Text style={styles.seccion}>Preferencias de ruta</Text>
      <View style={styles.tarjeta}>
        <Opcion texto="Evitar peajes" valor={evitarPeajes} onChange={setEvitarPeajes} />
        <View style={styles.separador} />
        <Opcion texto="Evitar curvas cerradas y calles estrechas" valor={false} desactivada />
        <View style={styles.separador} />
        <Opcion texto="Evitar puertos de montaña" valor={false} desactivada />
        <Text style={styles.nota}>Las dos últimas llegarán en una próxima versión.</Text>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={({ pressed }) => [styles.boton, (cargando || pressed) && { opacity: 0.7 }]}
        onPress={calcular}
        disabled={cargando}
      >
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Calcular ruta</Text>}
      </Pressable>

      {ruta && (
        <View style={[styles.tarjeta, { gap: 4 }]}>
          <Text style={styles.texto}>
            Ruta activa: {ruta.origenNombre} → {ruta.destinoNombre}
          </Text>
          <Text style={styles.nota}>
            {formatoDistancia(ruta.distanciaMetros)} · {formatoDuracion(ruta.duracionSegundos)} a ritmo de remolque
          </Text>
          <Pressable onPress={() => setRuta(null)} hitSlop={8}>
            <Text style={styles.quitar}>Quitar ruta</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

function Opcion({
  texto,
  valor,
  onChange,
  desactivada,
}: {
  texto: string;
  valor: boolean;
  onChange?: (v: boolean) => void;
  desactivada?: boolean;
}) {
  return (
    <View style={[styles.opcion, desactivada && { opacity: 0.45 }]}>
      <Text style={[styles.texto, { flex: 1 }]}>{texto}</Text>
      <Switch
        value={valor}
        onValueChange={onChange}
        disabled={desactivada}
        trackColor={{ true: COLORES.primario }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: ESPACIO, gap: 10 },
  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  campo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, fontSize: 16, paddingVertical: 8, color: COLORES.texto },
  separador: { height: 1, backgroundColor: COLORES.borde, marginVertical: 8 },
  seccion: { fontSize: 13, fontWeight: '700', color: COLORES.textoSuave, marginTop: 8 },
  texto: { fontSize: 15, color: COLORES.texto, lineHeight: 21 },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  boton: {
    marginTop: 12,
    backgroundColor: COLORES.primario,
    borderRadius: RADIO,
    paddingVertical: 16,
    alignItems: 'center',
  },
  botonTexto: { color: '#fff', fontSize: 17, fontWeight: '700' },
  nota: { fontSize: 13, color: COLORES.textoSuave, marginTop: 6 },
  error: {
    color: COLORES.peligro,
    backgroundColor: COLORES.peligroClaro,
    padding: 10,
    borderRadius: 10,
  },
  quitar: { color: COLORES.peligro, fontWeight: '600', marginTop: 6 },
});
