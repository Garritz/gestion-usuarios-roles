const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

// Rutas CRUD para usuarios
router.post('/', usuarioController.crearUsuario);
router.get('/', usuarioController.obtenerUsuarios);
router.get('/:id', usuarioController.obtenerUsuarioPorId);
router.put('/:id', usuarioController.actualizarUsuario);
router.delete('/:id', usuarioController.eliminarUsuario);

// Rutas para gestión de roles múltiples (relación N:N)
router.post('/:id/roles', usuarioController.asignarRoles);
router.delete('/:id/roles/:rolId', usuarioController.removerRol);

module.exports = router;