// Ajustes de la app (por ahora se guardan solo mientras la app está abierta)
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { LIMITES_REMOLQUE } from '../../constants/normativa';
import { COLORES, ESPACIO, RADIO } from '../../constants/tema';

export default function AjustesScreen() {
  const [avisoSonoro, setAvisoSonoro] = useState(true);
  const [avisoViento, setAvisoViento] = useState(true);
  const [recordarParadas, setRecordarParadas] = useState(true);

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.seccion}>Avisos</Text>
      <View style={styles.tarjeta}>
        <Fila texto="Pitido al superar el límite" valor={avisoSonoro} onChange={setAvisoSonoro} />
        <View style={styles.separador} />
        <Fila texto="Avisar de viento fuerte en la ruta" valor={avisoViento} onChange={setAvisoViento} />
        <View style={styles.separador} />
        <Fila texto="Recordar paradas de descanso" valor={recordarParadas} onChange={setRecordarParadas} />
      </View>

      <Text style={styles.seccion}>Límites con remolque en España</Text>
      <View style={styles.tarjeta}>
        <Text style={styles.texto}>Autopista y autovía: {LIMITES_REMOLQUE.autopista} km/h</Text>
        <Text style={styles.texto}>Carretera convencional: {LIMITES_REMOLQUE.convencional} km/h</Text>
        <Text style={styles.texto}>Ciudad: el de la señal (máximo {LIMITES_REMOLQUE.urbana} km/h)</Text>
        <Text style={styles.nota}>Si una señal marca menos, manda la señal.</Text>
      </View>

      <Text style={styles.seccion}>Acerca de</Text>
      <View style={styles.tarjeta}>
        <Text style={styles.texto}>Remolvía · versión 0.1 (desarrollo)</Text>
        <Text style={styles.nota}>Rutas y límites pensados para conducir con remolque.</Text>
      </View>
    </ScrollView>
  );
}

function Fila({
  texto,
  valor,
  onChange,
}: {
  texto: string;
  valor: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.fila}>
      <Text style={[styles.texto, { flex: 1 }]}>{texto}</Text>
      <Switch value={valor} onValueChange={onChange} trackColor={{ true: COLORES.primario }} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: ESPACIO, gap: 10 },
  seccion: { fontSize: 13, fontWeight: '700', color: COLORES.textoSuave, marginTop: 8 },
  tarjeta: {
    backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORES.borde,
    gap: 4,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  separador: { height: 1, backgroundColor: COLORES.borde, marginVertical: 6 },
  texto: { fontSize: 15, color: COLORES.texto, lineHeight: 22 },
  nota: { fontSize: 13, color: COLORES.textoSuave, marginTop: 4 },
});
