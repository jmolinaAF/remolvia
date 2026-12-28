# 🐴 RemolVía

**App móvil de navegación tipo GPS pensada para conductores que llevan remolque**: remolques de caballos, transporte de mercancías, autocaravanas...

Los navegadores normales calculan la ruta como si fueras en un turismo. RemolVía tiene en cuenta el tipo de vehículo y la normativa de tráfico española, para que sepas en todo momento a qué velocidad puedes ir y recibas los avisos adecuados.

> Proyecto personal en desarrollo, hecho por entretenimiento y para seguir practicando lo aprendido en el Grado Superior de DAM.

## ✨ Funcionalidades (versión 0.3)

- 🚐 **Perfiles de vehículo**: turismo con remolque, remolque de caballos, transporte, autocaravana...
- 🗺️ **Cálculo de rutas** con la API de TomTom.
- 🧭 **Navegación paso a paso**.
- 🔊 **Avisos por voz** durante la conducción.
- ⚠️ **Límites de velocidad según el vehículo**, basados en la normativa española.
- 🕒 **Paradas inteligentes** durante la ruta.
- 📟 **Velocímetro** en pantalla.
- 📱 App nativa probada en iPhone.

## 🛠️ Tecnologías

- React Native + Expo (Expo Router)
- TypeScript
- TomTom Routing API
- Context API de React para el estado (perfiles, ruta y ajustes)

## 🚀 Cómo ejecutarla

1. Instala las dependencias: `npm install`
2. Crea un archivo `.env.local` en la raíz con tu clave de TomTom: `EXPO_PUBLIC_TOMTOM_API_KEY=tu_clave`
3. Arranca la app: `npx expo start`

## 👤 Autor

**Jesús Molina Hernández**, desarrollador web y multiplataforma (Granada).
[LinkedIn](https://www.linkedin.com/in/jesus-molina-hernandez/)
