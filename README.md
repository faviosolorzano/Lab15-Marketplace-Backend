# ProductStore — Backend

Laboratorio 15 de Favio Solorzano. API REST de productos y categorías con Express, Sequelize, MySQL, autenticación JWT y roles CUSTOMER y ADMIN.

## Desarrollo

1. Ejecutar `npm ci`.
2. Copiar `.env.example` a `.env` y completar la conexión MySQL, `JWT_SECRET` y `CORS_ORIGINS`.
3. Ejecutar `npm run dev`.

`database/init-1.sql` contiene los productos iniciales de la guía. Al iniciar se preparan las tablas y roles. Las variables opcionales `ADMIN_EMAIL` y `ADMIN_PASSWORD` permiten crear una cuenta administradora si todavía no existe. El registro público siempre crea clientes.

## Render

Crear un Web Service Node.js con `npm ci` como comando de construcción y `npm start` como comando de inicio. Configurar las variables privadas de MySQL, `JWT_SECRET`, `NODE_ENV=production` y `CORS_ORIGINS` con el origen del frontend de Vercel. El puerto lo proporciona Render.

Comprobación de disponibilidad: `/api/health`.

Las colecciones de Postman están en `postman/`. Completar las contraseñas localmente; no publicar credenciales ni tokens.
