module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('usuario_roles', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      usuario_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      rol_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'roles',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Crear índice único compuesto para evitar duplicados
    await queryInterface.addIndex('usuario_roles', ['usuario_id', 'rol_id'], {
      name: 'usuario_roles_unique_idx',
      unique: true
    });

    // Índices individuales para mejorar rendimiento
    await queryInterface.addIndex('usuario_roles', ['usuario_id'], {
      name: 'usuario_roles_usuario_id_idx'
    });

    await queryInterface.addIndex('usuario_roles', ['rol_id'], {
      name: 'usuario_roles_rol_id_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('usuario_roles');
  }
};