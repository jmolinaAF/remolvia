// Barra de pestañas inferior
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { ColorValue } from 'react-native';

import { COLORES } from '../../constants/tema';

type Icono = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

function icono(nombre: Icono) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <MaterialCommunityIcons name={nombre} color={color as string} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORES.primario,
        tabBarInactiveTintColor: COLORES.textoSuave,
        headerTintColor: COLORES.primario,
        headerStyle: { backgroundColor: COLORES.fondo },
        sceneStyle: { backgroundColor: COLORES.fondo },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Mapa', headerShown: false, tabBarIcon: icono('map-marker-radius') }}
      />
      <Tabs.Screen name="ruta" options={{ title: 'Ruta', tabBarIcon: icono('routes') }} />
      <Tabs.Screen
        name="perfiles"
        options={{ title: 'Remolques', tabBarIcon: icono('truck-trailer') }}
      />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: icono('cog') }} />
    </Tabs>
  );
}
