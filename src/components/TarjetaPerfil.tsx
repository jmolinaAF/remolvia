// Tarjeta que resume un perfil de remolque
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORES, RADIO } from '../constants/tema';
import { infoTipo, PerfilRemolque } from '../types/perfil';

interface Props {
  perfil: PerfilRemolque;
  activo?: boolean;
  onPress?: () => void;
  onEditar?: () => void;
}

export function TarjetaPerfil({ perfil, activo, onPress, onEditar }: Props) {
  const tipo = infoTipo(perfil.tipo);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tarjeta, activo && styles.activa, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.icono, activo && { backgroundColor: COLORES.primario }]}>
        <MaterialCommunityIcons
          name={tipo.icono}
          size={28}
          color={activo ? '#fff' : COLORES.primario}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.nombre}>{perfil.nombre}</Text>
        <Text style={styles.detalle}>
          {tipo.nombre} · {perfil.largoTotal} m · {perfil.alto} m alto · {perfil.pesoTotal} kg
        </Text>
        {activo && <Text style={styles.etiqueta}>En uso</Text>}
      </View>
      {onEditar && (
        <Pressable onPress={onEditar} hitSlop={12} style={styles.editar}>
          <MaterialCommunityIcons name="pencil" size={22} color={COLORES.textoSuave} />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO,
    borderWidth: 2,
    borderColor: COLORES.borde,
  },
  activa: { borderColor: COLORES.primario },
  icono: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.primarioClaro,
  },
  nombre: { fontSize: 17, fontWeight: '700', color: COLORES.texto },
  detalle: { fontSize: 13, color: COLORES.textoSuave, marginTop: 2 },
  etiqueta: { fontSize: 12, fontWeight: '700', color: COLORES.primario, marginTop: 4 },
  editar: { padding: 6 },
});
