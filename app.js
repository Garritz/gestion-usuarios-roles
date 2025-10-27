const express = require('express');
const app = express();

// Importar rutas
const usuarioRoutes = require('./routes/usuarioRoutes');
const rolRoutes = require('./routes/rolRoutes');

// Importar middleware de errores
const errorHandler = require('./middleware/errorHandler');

// Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware para logging de requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API de Gestión de Usuarios y Roles',
    version: '1.0.0',
    endpoints: {
      usuarios: '/api/usuarios',
      roles: '/api/roles'
    }
  });
});

// Rutas de la API
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/roles', rolRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    mensaje: `No se encontró ${req.method} ${req.path}`
  });
});

// Middleware de manejo de errores (debe ir al final)
app.use(errorHandler);

module.exports = app;