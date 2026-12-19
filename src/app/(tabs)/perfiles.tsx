// Lista de perfiles de remolque: elegir el que usas y crear nuevos
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TarjetaPerfil } from '../../components/TarjetaPerfil';
import { COLORES, ESPACIO, RADIO } from '../../constants/tema';
import { usePerfiles } from '../../context/PerfilesContext';

export default function PerfilesScreen() {
  const { perfiles, perfilActivo, elegirActivo, cargando } = usePerfiles();

  return (
    <FlatList
      data={perfiles}
      keyExtractor={(p) => p.id}
      contentContainerStyle={styles.lista}
      ListHeaderComponent={
        <Text style={styles.intro}>
          Toca un remolque para usarlo. La app adapta la ruta, la velocidad y las paradas a él.
        </Text>
      }
      ListEmptyComponent={
        cargando ? undefined : <Text style={styles.intro}>Aún no tienes remolques guardados.</Text>
      }
      renderItem={({ item }) => (
        <TarjetaPerfil
          perfil={item}
          activo={item.id === perfilActivo?.id}
          onPress={() => elegirActivo(item.id)}
          onEditar={() => router.push({ pathname: '/perfil/[id]', params: { id: item.id } })}
        />
      )}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      ListFooterComponent={
        <Pressable
          style={({ pressed }) => [styles.nuevo, pressed && { opacity: 0.85 }]}
          onPress={() => router.push({ pathname: '/perfil/[id]', params: { id: 'nuevo' } })}
        >
          <MaterialCommunityIcons name="plus" size={22} color="#fff" />
          <Text style={styles.nuevoTexto}>Nuevo remolque</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  lista: { padding: ESPACIO },
  intro: { fontSize: 14, color: COLORES.textoSuave, marginBottom: 12, lineHeight: 20 },
  nuevo: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.primario,
    borderRadius: RADIO,
    paddingVertical: 15,
  },
  nuevoTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
