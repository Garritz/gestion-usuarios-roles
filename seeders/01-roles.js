module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('roles', [
      {
        nombre: 'Administrador',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        nombre: 'Usuario',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        nombre: 'Editor',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        nombre: 'Moderador',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roles', null, {});
  }
};