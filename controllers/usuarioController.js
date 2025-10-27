const { Usuario, Rol, UsuarioRol, sequelize } = require('../models');

// Crear un nuevo usuario
exports.crearUsuario = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { nombre, correo, contraseña, rolId, rolesIds } = req.body;

    // Validaciones básicas
    if (!nombre || !correo || !contraseña) {
      await transaction.rollback();
      return res.status(400).json({
        error: 'Nombre, correo y contraseña son obligatorios'
      });
    }

    // Verificar si el rol principal existe
    if (rolId) {
      const rolExiste = await Rol.findByPk(rolId);
      if (!rolExiste) {
        await transaction.rollback();
        return res.status(400).json({
          error: 'El rol principal especificado no existe'
        });
      }
    }

    // Crear el usuario
    const usuario = await Usuario.create({
      nombre,
      correo,
      contraseña,
      rol_id: rolId || null
    }, { transaction });

    // Asignar roles adicionales si se proporcionan
    if (rolesIds && Array.isArray(rolesIds) && rolesIds.length > 0) {
      const roles = await Rol.findAll({
        where: { id: rolesIds }
      });

      if (roles.length !== rolesIds.length) {
        await transaction.rollback();
        return res.status(400).json({
          error: 'Uno o más roles especificados no existen'
        });
      }

      await usuario.addRoles(roles, { transaction });
    }

    await transaction.commit();

    // Obtener el usuario con sus relaciones
    const usuarioCompleto = await Usuario.findByPk(usuario.id, {
      include: [
        {
          model: Rol,
          as: 'rolPrincipal',
          attributes: ['id', 'nombre']
        },
        {
          model: Rol,
          as: 'roles',
          through: { attributes: [] },
          attributes: ['id', 'nombre']
        }
      ]
    });

    res.status(201).json({
      mensaje: 'Usuario creado exitosamente',
      usuario: usuarioCompleto
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Obtener todos los usuarios
exports.obtenerUsuarios = async (req, res, next) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: { exclude: ['contraseña'] },
      include: [
        {
          model: Rol,
          as: 'rolPrincipal',
          attributes: ['id', 'nombre']
        },
        {
          model: Rol,
          as: 'roles',
          through: { attributes: [] },
          attributes: ['id', 'nombre']
        }
      ],
      order: [['id', 'ASC']]
    });

    res.status(200).json({
      total: usuarios.length,
      usuarios
    });
  } catch (error) {
    next(error);
  }
};

// Obtener un usuario por ID
exports.obtenerUsuarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id, {
      attributes: { exclude: ['contraseña'] },
      include: [
        {
          model: Rol,
          as: 'rolPrincipal',
          attributes: ['id', 'nombre']
        },
        {
          model: Rol,
          as: 'roles',
          through: { attributes: [] },
          attributes: ['id', 'nombre']
        }
      ]
    });

    if (!usuario) {
      return res.status(404).json({
        error: 'Usuario no encontrado'
      });
    }

    res.status(200).json({ usuario });
  } catch (error) {
    next(error);
  }
};

// Actualizar un usuario
exports.actualizarUsuario = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { nombre, correo, contraseña, rolId } = req.body;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      await transaction.rollback();
      return res.status(404).json({
        error: 'Usuario no encontrado'
      });
    }

    // Verificar si el nuevo rol existe
    if (rolId) {
      const rolExiste = await Rol.findByPk(rolId);
      if (!rolExiste) {
        await transaction.rollback();
        return res.status(400).json({
          error: 'El rol especificado no existe'
        });
      }
    }

    // Actualizar campos
    if (nombre) usuario.nombre = nombre;
    if (correo) usuario.correo = correo;
    if (contraseña) usuario.contraseña = contraseña;
    if (rolId !== undefined) usuario.rol_id = rolId;

    await usuario.save({ transaction });

    await transaction.commit();

    // Obtener usuario actualizado con relaciones
    const usuarioActualizado = await Usuario.findByPk(id, {
      attributes: { exclude: ['contraseña'] },
      include: [
        {
          model: Rol,
          as: 'rolPrincipal',
          attributes: ['id', 'nombre']
        },
        {
          model: Rol,
          as: 'roles',
          through: { attributes: [] },
          attributes: ['id', 'nombre']
        }
      ]
    });

    res.status(200).json({
      mensaje: 'Usuario actualizado exitosamente',
      usuario: usuarioActualizado
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Eliminar un usuario
exports.eliminarUsuario = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      await transaction.rollback();
      return res.status(404).json({
        error: 'Usuario no encontrado'
      });
    }

    // Eliminar el usuario (las relaciones N:N se eliminan automáticamente por CASCADE)
    await usuario.destroy({ transaction });

    await transaction.commit();

    res.status(200).json({
      mensaje: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Asignar roles a un usuario (relación N:N)
exports.asignarRoles = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { rolesIds } = req.body;

    if (!rolesIds || !Array.isArray(rolesIds) || rolesIds.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        error: 'Debe proporcionar un array de IDs de roles'
      });
    }

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      await transaction.rollback();
      return res.status(404).json({
        error: 'Usuario no encontrado'
      });
    }

    // Verificar que todos los roles existan
    const roles = await Rol.findAll({
      where: { id: rolesIds }
    });

    if (roles.length !== rolesIds.length) {
      await transaction.rollback();
      return res.status(400).json({
        error: 'Uno o más roles especificados no existen'
      });
    }

    // Asignar los roles (esto agrega sin eliminar los existentes)
    await usuario.addRoles(roles, { transaction });

    await transaction.commit();

    // Obtener usuario con roles actualizados
    const usuarioActualizado = await Usuario.findByPk(id, {
      attributes: { exclude: ['contraseña'] },
      include: [
        {
          model: Rol,
          as: 'rolPrincipal',
          attributes: ['id', 'nombre']
        },
        {
          model: Rol,
          as: 'roles',
          through: { attributes: [] },
          attributes: ['id', 'nombre']
        }
      ]
    });

    res.status(200).json({
      mensaje: 'Roles asignados exitosamente',
      usuario: usuarioActualizado
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Remover un rol de un usuario (relación N:N)
exports.removerRol = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id, rolId } = req.params;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      await transaction.rollback();
      return res.status(404).json({
        error: 'Usuario no encontrado'
      });
    }

    const rol = await Rol.findByPk(rolId);

    if (!rol) {
      await transaction.rollback();
      return res.status(404).json({
        error: 'Rol no encontrado'
      });
    }

    // Remover el rol del usuario
    await usuario.removeRol(rol, { transaction });

    await transaction.commit();

    // Obtener usuario con roles actualizados
    const usuarioActualizado = await Usuario.findByPk(id, {
      attributes: { exclude: ['contraseña'] },
      include: [
        {
          model: Rol,
          as: 'rolPrincipal',
          attributes: ['id', 'nombre']
        },
        {
          model: Rol,
          as: 'roles',
          through: { attributes: [] },
          attributes: ['id', 'nombre']
        }
      ]
    });

    res.status(200).json({
      mensaje: 'Rol removido exitosamente',
      usuario: usuarioActualizado
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};