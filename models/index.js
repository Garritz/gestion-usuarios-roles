const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Crear instancia de Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
    define: dbConfig.define
  }
);

// Importar modelos
const Rol = require('./rol')(sequelize);
const Usuario = require('./usuario')(sequelize);
const UsuarioRol = require('./usuarioRol')(sequelize);

// Definir asociaciones

// Relación Uno a Muchos: Un Rol tiene muchos Usuarios
Rol.hasMany(Usuario, {
  foreignKey: 'rol_id',
  as: 'usuarios'
});

Usuario.belongsTo(Rol, {
  foreignKey: 'rol_id',
  as: 'rolPrincipal'
});

// Relación Muchos a Muchos: Usuarios pueden tener múltiples Roles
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