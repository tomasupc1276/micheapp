# MicheApp

Aplicación web (PWA) para llevar las ventas y la contabilidad de un negocio de micheladas.
Proyecto académico.

**Stack:** Next.js (React + TypeScript) · Tailwind CSS · MongoDB + Mongoose · login propio con JWT · PWA

## Requisitos

- Node.js 20 o superior
- Una base de datos MongoDB: local (`mongodb://127.0.0.1:27017/micheapp`) o gratis en [MongoDB Atlas](https://www.mongodb.com/atlas)

## Primeros pasos

```bash
npm install
cp .env.example .env.local     # en Windows: copy .env.example .env.local
# edita .env.local: pega tu MONGODB_URI y cambia AUTH_SECRET
npm run dev
```

1. Abre <http://localhost:3000/api/seed> **una vez** para cargar usuarios, categorías y productos de prueba.
2. Abre <http://localhost:3000> e inicia sesión:

| Rol    | Correo               | Contraseña  | Te lleva a      |
| ------ | -------------------- | ----------- | --------------- |
| Admin  | admin@micheapp.com   | admin123    | /admin/inicio   |
| Mesero | mesero@micheapp.com  | mesero123   | /mesero/ventas  |

## Probar la PWA (instalable)

El service worker solo se activa en producción:

```bash
npm run build
npm start
```

Abre la app en Chrome, y en el menú aparece **"Instalar app"** / **"Agregar a la pantalla de inicio"**.
Para probarla en el celular necesitas HTTPS (por ejemplo, desplegándola en Vercel).

## Estructura

```
src/
  app/
    login/            pantalla de login
    admin/            vistas del administrador (inicio, ventas, productos, reportes, ajustes)
    mesero/           vistas del mesero (ventas = nueva orden, reportes = mis ventas, perfil)
    api/auth/         login, logout, me
    api/seed/         datos de prueba (solo en desarrollo)
  components/         BottomNav, AppShell, PageHeader, ...
  lib/                db.ts (conexión Mongo), auth.ts (JWT), session.ts
  models/             User, Category, Product, Sale
  middleware.ts       protege rutas según sesión y rol
public/
  manifest.webmanifest, sw.js, offline.html, icons/
```

## Cómo funciona el acceso por roles

Un solo login. Al entrar, el servidor firma un token (JWT) con el rol del usuario y lo guarda en una
cookie `httpOnly`. El `middleware.ts` revisa esa cookie en cada pantalla: el admin solo entra a
`/admin/*` y el mesero solo a `/mesero/*`.
