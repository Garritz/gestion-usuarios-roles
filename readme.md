# Gestión de Usuarios y Roles

API RESTful para gestionar usuarios y roles con Node.js, Express, Sequelize y PostgreSQL.

## Requisitos
- Node.js >= 18
- PostgreSQL >= 12
- npm

## Instalación
1. Clona el repositorio: `git clone <repo-url>`.
2. Instala dependencias: `npm install`.
3. Configura las variables de entorno en un archivo `.env` (ver `.env.example`):

4. Crea la base de datos: `npx sequelize-cli db:create`.
5. Ejecuta las migraciones: `npx sequelize-cli db:migrate`.
6. Opcional: Ejecuta los seeders para datos iniciales: `npx sequelize-cli db:seed:all`.
7. Inicia el servidor: `npm start` o `npm run dev` (con nodemon).

## Endpoints
### Usuarios
- **POST /api/usuarios**: Crea un usuario.
- Body: `{ "nombre": "string", "correo": "string", "contraseña": "string", "rolId": number, "rolesIds": [number] }`
- **GET /api/usuarios**: Lista todos los usuarios.
- **GET /api/usuarios/:id**: Obtiene un usuario por ID.
- **PUT /api/usuarios/:id**: Actualiza un usuario.
- **DELETE /api/usuarios/:id**: Elimina un usuario.
- **POST /api/usuarios/:id/roles**: Asigna roles adicionales.
- Body: `{ "rolesIds": [number] }`
- **DELETE /api/usuarios/:id/roles/:rolId**: Elimina un rol adicional.

### Roles
- **POST /api/roles**: Crea un rol.
- Body: `{ "nombre": "string" }`
- **GET /api/roles**: Lista todos los roles.
- **GET /api/roles/:id**: Obtiene un rol por ID.
- **PUT /api/roles/:id**: Actualiza un rol.
- **DELETE /api/roles/:id**: Elimina un rol (falla si hay usuarios asignados).

## Estructura del proyecto
proyecto/
├── config/
│   └── config.json          # Configuración de la base de datos
├── models/
│   ├── index.js            # Inicialización de Sequelize
│   ├── usuario.js          # Modelo de Usuario
│   ├── rol.js             # Modelo de Rol
│   └── usuarioRol.js       # Modelo de la tabla intermedia
├── controllers/
│   ├── usuarioController.js # Lógica de usuarios
│   └── rolController.js    # Lógica de roles
├── routes/
│   ├── usuarioRoutes.js    # Rutas de usuarios
│   └── rolRoutes.js       # Rutas de roles
├── migrations/             # Migraciones de Sequelize
├── seeders/               # Seeders para datos iniciales
├── middleware/
│   └── errorHandler.js     # Manejo de errores
├── .env                   # Variables de entorno
├── app.js                 # Configuración de Express
├── server.js              # Punto de entrada
├── package.json

## Notas
- Las contraseñas son hasheadas automáticamente con bcrypt.
- Las operaciones críticas usan transacciones para garantizar consistencia.
- Endpoints probados con Postman.