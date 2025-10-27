const { Rol, Usuario, sequelize } = require('../models');

// Crear un nuevo rol
exports.crearRol = async (req, res, next) => {
  try {
    const { nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({
        error: 'El nombre del rol es obligatorio'
      });
    }

    const rol = await Rol.create({ nombre });

    res.status(201).json({
      mensaje: 'Rol creado exitosamente',
      rol
    });
  } catch (error) {
    next(error);
  }
};

// Obtener todos los roles
exports.obtenerRoles = async (req, res, next) => {
  try {
    const roles = await Rol.findAll({
      include: [
        {
          model: Usuario,
          as: 'usuarios',
          attributes: ['id', 'nombre', 'correo']
        }
      ],
      order: [['id', 'ASC']]
    });

    res.status(200).json({
      total: roles.length,
      roles
    });
  } catch (error) {
    next(error);
  }
};

// Obtener un rol por ID
exports.obtenerRolPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const rol = await Rol.findByPk(id, {
      include: [
        {
          model: Usuario,
          as: 'usuarios',
          attributes: ['id', 'nombre', 'correo']
        },
        {
          model: Usuario,
          as: 'usuariosAsignados',
          through: { attributes: [] },
          attributes: ['id', 'nombre', 'correo']
        }
      ]
    });

    if (!rol) {
      return res.status(404).json({
        error: 'Rol no encontrado'
      });
    }

    res.status(200).json({ rol });
  } catch (error) {
    next(error);
  }
};

// Actualizar un rol
exports.actualizarRol = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    const rol = await Rol.findByPk(id);

    if (!rol) {
      return res.status(404).json({
        error: 'Rol no encontrado'
      });
    }

    if (nombre) {
      rol.nombre = nombre;
    }

    await rol.save();

    res.status(200).json({
      mensaje: 'Rol actualizado exitosamente',
      rol
    });
  } catch (error) {
    next(error);
  }
};

// Eliminar un rol
exports.eliminarRol = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    const rol = await Rol.findByPk(id);

    if (!rol) {
      await transaction.rollback();
      return res.status(404).json({
        error: 'Rol no encontrado'
      });
    }

    // Verificar si hay usuarios con este rol principal
    const usuariosConRol = await Usuario.count({
      where: { rol_id: id }
    });

    if (usuariosConRol > 0) {
      await transaction.rollback();
      return res.status(400).json({
        error: `No se puede eliminar el rol. Hay ${usuariosConRol} usuario(s) con este rol principal asignado`
      });
    }

    // Eliminar el rol (las relaciones N:N se eliminan automáticamente por CASCADE)
    await rol.destroy({ transaction });

    await transaction.commit();

    res.status(200).json({
      mensaje: 'Rol eliminado exitosamente'
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};