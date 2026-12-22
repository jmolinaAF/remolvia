// Estructura principal de Remolvía: pestañas + pantalla para editar perfiles
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { COLORES } from '../constants/tema';
import { AjustesProvider } from '../context/AjustesContext';
import { PerfilesProvider } from '../context/PerfilesContext';
import { RutaProvider } from '../context/RutaContext';

export default function RootLayout() {
  return (
    <AjustesProvider>
    <PerfilesProvider>
      <RutaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: COLORES.primario,
          contentStyle: { backgroundColor: COLORES.fondo },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="perfil/[id]"
          options={{ title: 'Perfil de remolque', presentation: 'modal' }}
        />
      </Stack>
      </RutaProvider>
    </PerfilesProvider>
    </AjustesProvider>
  );
}
