const { Sequelize } = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const config = require('../config/config.json')[env]; // Cambia a config.json

// Crear instancia de Sequelize
const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    logging: config.logging,
    pool: config.pool,
    define: config.define
  }
);

// Importar modelos
const Rol = require('./rol')(sequelize);
const Usuario = require('./usuario')(sequelize);
const UsuarioRol = require('./usuarioRol')(sequelize);

// Definir asociaciones
Rol.hasMany(Usuario, {
  foreignKey: 'rol_id',
  as: 'usuarios'
});

Usuario.belongsTo(Rol, {
  foreignKey: 'rol_id',
  as: 'rolPrincipal'
});

Usuario.belongsToMany(Rol, {
  through: UsuarioRol,
  foreignKey: 'usuario_id',
  otherKey: 'rol_id',
  as: 'roles'
});

Rol.belongsToMany(Usuario, {
  through: UsuarioRol,
  foreignKey: 'rol_id',
  otherKey: 'usuario_id',
  as: 'usuariosAsignados'
});

// Exportar modelos y conexión
const db = {
  sequelize,
  Sequelize,
  Rol,
  Usuario,
  UsuarioRol
};

module.exports = db;