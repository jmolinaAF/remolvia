// Ajustes de la app (se guardan en el móvil)
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { LIMITES_REMOLQUE } from '../../constants/normativa';
import { COLORES, ESPACIO, RADIO } from '../../constants/tema';
import { useAjustes } from '../../context/AjustesContext';
import { hablar } from '../../hooks/useAvisos';

export default function AjustesScreen() {
  const { ajustes, cambiar } = useAjustes();

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.seccion}>Avisos mientras conduces</Text>
      <View style={styles.tarjeta}>
        <Fila
          texto="Voz y vibración al superar el límite"
          valor={ajustes.avisoVelocidad}
          onChange={(v) => cambiar('avisoVelocidad', v)}
        />
        <View style={styles.separador} />
        <Fila
          texto="Leer en voz alta las instrucciones de giro"
          valor={ajustes.vozNavegacion}
          onChange={(v) => cambiar('vozNavegacion', v)}
        />
        <View style={styles.separador} />
        <Fila
          texto="Avisar de las paradas de descanso"
          valor={ajustes.avisoParadas}
          onChange={(v) => cambiar('avisoParadas', v)}
        />
        <Pressable
          style={({ pressed }) => [styles.probar, pressed && { opacity: 0.7 }]}
          onPress={() => hablar('Reduce la velocidad. Límite con remolque, 80.')}
        >
          <Text style={styles.probarTexto}>Probar la voz</Text>
        </Pressable>
        <Text style={styles.nota}>Si no oyes nada, sube el volumen y quita el modo silencio del iPhone.</Text>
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
        <Text style={styles.texto}>Remolvía · versión 0.3 (desarrollo)</Text>
        <Text style={styles.nota}>Rutas y límites pensados para conducir con remolque. Datos de mapas: TomTom.</Text>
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
  probar: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: COLORES.primarioClaro,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  probarTexto: { color: COLORES.primario, fontWeight: '700' },
});
