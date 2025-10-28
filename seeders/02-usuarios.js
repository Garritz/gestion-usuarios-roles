const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    await queryInterface.bulkInsert('usuarios', [
      {
        nombre: 'Juan Pérez',
        correo: 'juan@example.com',
        contraseña: hashedPassword,
        rol_id: 1,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        nombre: 'María González',
        correo: 'maria@example.com',
        contraseña: hashedPassword,
        rol_id: 2,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        nombre: 'Carlos Rodríguez',
        correo: 'carlos@example.com',
        contraseña: hashedPassword,
        rol_id: 3,
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('usuarios', null, {});
  }
};