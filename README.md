# HealthTrack

Aplicación local multiplataforma para organizar citas médicas ficticias con Expo, React Native, TypeScript, Expo Router y NativeWind.

## Requisitos

- Node.js 22.13 o posterior (el entorno actual tiene Node.js 24).
- npm.
- Expo Go en Android o un emulador Android configurado.

## Instalar y ejecutar

```bash
npm install
npm run start
```

Escanea el QR desde Expo Go para Android. Para abrir la versión web ejecuta `npm run web`; para iniciar Android desde la terminal, `npm run android`.

## Estructura inicial

- `src/app/`: rutas y layout de Expo Router.
- `src/constants/`: tokens compartidos del tema.
- `global.css`, `tailwind.config.js`, `babel.config.js`, `metro.config.js`: configuración de NativeWind.

El proyecto parte con Expo SDK 57 y NativeWind 4.2.7, una combinación documentada por ambos proyectos. NativeWind 5 sigue en versión preliminar. La instalación de paquetes y la verificación de arranque están pendientes porque el registro npm no es accesible desde este entorno (`ENOTFOUND registry.npmjs.org`).
