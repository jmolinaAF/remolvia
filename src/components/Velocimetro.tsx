// Muestra la velocidad actual y el límite, en rojo si te pasas
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORES } from '../constants/tema';

interface Props {
  velocidad: number | null; // km/h
  limite: number; // km/h
}

export function Velocimetro({ velocidad, limite }: Props) {
  const excede = velocidad !== null && velocidad > limite;
  return (
    <View style={styles.fila}>
      <View style={[styles.circulo, excede && styles.circuloExcede]}>
        <Text style={[styles.numero, excede && { color: COLORES.peligro }]}>
          {velocidad === null ? '–' : Math.round(velocidad)}
        </Text>
        <Text style={styles.unidad}>km/h</Text>
      </View>
      <View style={styles.senal}>
        <Text style={styles.senalNumero}>{limite}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  circulo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORES.borde,
  },
  circuloExcede: { borderColor: COLORES.peligro, backgroundColor: COLORES.peligroClaro },
  numero: { fontSize: 30, fontWeight: '800', color: COLORES.texto },
  unidad: { fontSize: 11, color: COLORES.textoSuave, marginTop: -2 },
  // Imita una señal de velocidad máxima
  senal: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    borderWidth: 7,
    borderColor: '#D32F2F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  senalNumero: { fontSize: 22, fontWeight: '800', color: '#111' },
});
