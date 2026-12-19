// Crear o editar un perfil de remolque
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { carnetOrientativo } from '../../constants/normativa';
import { COLORES, ESPACIO, RADIO } from '../../constants/tema';
import { nuevoId, usePerfiles } from '../../context/PerfilesContext';
import { infoTipo, PerfilRemolque, TipoCarga, TIPOS } from '../../types/perfil';

// Convierte "2,5" o "2.5" en número
function aNumero(texto: string): number {
  const n = parseFloat(texto.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export default function EditarPerfilScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { perfiles, guardarPerfil, borrarPerfil } = usePerfiles();
  const existente = perfiles.find((p) => p.id === id);
  const esNuevo = !existente;

  const [nombre, setNombre] = useState(existente?.nombre ?? '');
  const [tipo, setTipo] = useState<TipoCarga>(existente?.tipo ?? 'caballos');
  const [largo, setLargo] = useState(existente ? String(existente.largoTotal) : '');
  const [alto, setAlto] = useState(existente ? String(existente.alto) : '');
  const [ancho, setAncho] = useState(existente ? String(existente.ancho) : '');
  const [peso, setPeso] = useState(existente ? String(existente.pesoTotal) : '');
  const [animales, setAnimales] = useState(existente?.numAnimales ? String(existente.numAnimales) : '');
  const [pausa, setPausa] = useState(existente?.pausaCadaMin ? String(existente.pausaCadaMin) : '120');
  const [error, setError] = useState('');

  const llevaAnimales = infoTipo(tipo).llevaAnimales;

  function guardar() {
    if (!nombre.trim()) {
      setError('Ponle un nombre al remolque.');
      return;
    }
    if (!aNumero(largo) || !aNumero(alto) || !aNumero(peso)) {
      setError('Rellena al menos largo, alto y peso.');
      return;
    }
    const perfil: PerfilRemolque = {
      id: existente?.id ?? nuevoId(),
      nombre: nombre.trim(),
      tipo,
      largoTotal: aNumero(largo),
      alto: aNumero(alto),
      ancho: aNumero(ancho),
      pesoTotal: Math.round(aNumero(peso)),
      numAnimales: llevaAnimales ? Math.round(aNumero(animales)) || undefined : undefined,
      pausaCadaMin: llevaAnimales ? Math.round(aNumero(pausa)) || undefined : undefined,
    };
    guardarPerfil(perfil);
    router.back();
  }

  function borrar() {
    if (existente) borrarPerfil(existente.id);
    router.back();
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Campo etiqueta="Nombre" valor={nombre} onChange={setNombre} placeholder="Ej.: Remolque de 2 caballos" teclado="default" />

        <Text style={styles.etiqueta}>¿Qué llevas?</Text>
        <View style={styles.tipos}>
          {TIPOS.map((t) => {
            const sel = t.id === tipo;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTipo(t.id)}
                style={[styles.tipo, sel && styles.tipoSel]}
              >
                <MaterialCommunityIcons name={t.icono} size={24} color={sel ? '#fff' : COLORES.primario} />
                <Text style={[styles.tipoTexto, sel && { color: '#fff' }]}>{t.nombre}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.subtitulo}>Medidas del conjunto (coche + remolque)</Text>
        <View style={styles.fila}>
          <Campo etiqueta="Largo (m)" valor={largo} onChange={setLargo} placeholder="10,5" />
          <Campo etiqueta="Alto (m)" valor={alto} onChange={setAlto} placeholder="2,6" />
          <Campo etiqueta="Ancho (m)" valor={ancho} onChange={setAncho} placeholder="2,1" />
        </View>
        <Campo etiqueta="Peso máximo del conjunto (kg)" valor={peso} onChange={setPeso} placeholder="3500" />
        <Text style={styles.pista}>{carnetOrientativo(aNumero(peso))} · orientativo</Text>

        {llevaAnimales && (
          <>
            <Text style={styles.subtitulo}>Animales</Text>
            <View style={styles.fila}>
              <Campo etiqueta="Número" valor={animales} onChange={setAnimales} placeholder="2" />
              <Campo etiqueta="Descanso cada (min)" valor={pausa} onChange={setPausa} placeholder="120" />
            </View>
          </>
        )}

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={({ pressed }) => [styles.boton, pressed && { opacity: 0.85 }]} onPress={guardar}>
          <Text style={styles.botonTexto}>{esNuevo ? 'Crear remolque' : 'Guardar cambios'}</Text>
        </Pressable>
        {!esNuevo && (
          <Pressable onPress={borrar} style={styles.borrar}>
            <Text style={styles.borrarTexto}>Borrar este remolque</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Campo({
  etiqueta,
  valor,
  onChange,
  placeholder,
  teclado = 'decimal-pad',
}: {
  etiqueta: string;
  valor: string;
  onChange: (t: string) => void;
  placeholder?: string;
  teclado?: 'default' | 'decimal-pad';
}) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={COLORES.textoSuave}
        keyboardType={teclado}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: ESPACIO, gap: 12, paddingBottom: 48 },
  etiqueta: { fontSize: 13, fontWeight: '700', color: COLORES.textoSuave },
  subtitulo: { fontSize: 16, fontWeight: '700', color: COLORES.texto, marginTop: 8 },
  input: {
    backgroundColor: COLORES.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORES.texto,
  },
  fila: { flexDirection: 'row', gap: 10 },
  tipos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tipo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORES.primarioClaro,
  },
  tipoSel: { backgroundColor: COLORES.primario },
  tipoTexto: { fontSize: 14, fontWeight: '600', color: COLORES.primario },
  pista: { fontSize: 13, color: COLORES.acento, fontWeight: '600' },
  error: {
    color: COLORES.peligro,
    backgroundColor: COLORES.peligroClaro,
    padding: 10,
    borderRadius: 10,
  },
  boton: {
    marginTop: 8,
    backgroundColor: COLORES.primario,
    borderRadius: RADIO,
    paddingVertical: 16,
    alignItems: 'center',
  },
  botonTexto: { color: '#fff', fontSize: 17, fontWeight: '700' },
  borrar: { alignItems: 'center', paddingVertical: 12 },
  borrarTexto: { color: COLORES.peligro, fontSize: 15, fontWeight: '600' },
});
