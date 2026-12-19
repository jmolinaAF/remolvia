// Planificar una ruta adaptada al remolque (el cálculo llegará con la API de mapas)
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { COLORES, ESPACIO, RADIO } from '../../constants/tema';
import { usePerfiles } from '../../context/PerfilesContext';
import { infoTipo } from '../../types/perfil';

export default function RutaScreen() {
  const { perfilActivo } = usePerfiles();
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [evitarCurvas, setEvitarCurvas] = useState(true);
  const [evitarPuertos, setEvitarPuertos] = useState(false);
  const [evitarPeajes, setEvitarPeajes] = useState(false);

  const tipo = perfilActivo ? infoTipo(perfilActivo.tipo) : undefined;

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <View style={styles.tarjeta}>
        <View style={styles.campo}>
          <MaterialCommunityIcons name="circle-outline" size={18} color={COLORES.primario} />
          <TextInput
            style={styles.input}
            placeholder="Origen (o tu ubicación)"
            placeholderTextColor={COLORES.textoSuave}
            value={origen}
            onChangeText={setOrigen}
          />
        </View>
        <View style={styles.separador} />
        <View style={styles.campo}>
          <MaterialCommunityIcons name="map-marker" size={18} color={COLORES.acento} />
          <TextInput
            style={styles.input}
            placeholder="Destino: hípica, camping, puerto…"
            placeholderTextColor={COLORES.textoSuave}
            value={destino}
            onChangeText={setDestino}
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
        <Opcion texto="Evitar curvas cerradas y calles estrechas" valor={evitarCurvas} onChange={setEvitarCurvas} />
        <View style={styles.separador} />
        <Opcion texto="Evitar puertos de montaña" valor={evitarPuertos} onChange={setEvitarPuertos} />
        <View style={styles.separador} />
        <Opcion texto="Evitar peajes" valor={evitarPeajes} onChange={setEvitarPeajes} />
      </View>

      <View style={[styles.boton, styles.botonDesactivado]}>
        <Text style={styles.botonTexto}>Calcular ruta</Text>
      </View>
      <Text style={styles.nota}>
        Disponible en el siguiente paso, cuando conectemos el servicio de mapas.
      </Text>
    </ScrollView>
  );
}

function Opcion({
  texto,
  valor,
  onChange,
}: {
  texto: string;
  valor: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.opcion}>
      <Text style={[styles.texto, { flex: 1 }]}>{texto}</Text>
      <Switch value={valor} onValueChange={onChange} trackColor={{ true: COLORES.primario }} />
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
  botonDesactivado: { opacity: 0.4 },
  botonTexto: { color: '#fff', fontSize: 17, fontWeight: '700' },
  nota: { fontSize: 13, color: COLORES.textoSuave, textAlign: 'center' },
});
