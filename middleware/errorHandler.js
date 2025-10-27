// Middleware para manejo centralizado de errores
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Error de validación de Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errores = err.errors.map(e => ({
      campo: e.path,
      mensaje: e.message
    }));

    return res.status(400).json({
      error: 'Error de validación',
      detalles: errores
    });
  }

  // Error de unicidad (clave duplicada)
  if (err.name === 'SequelizeUniqueConstraintError') {
    const campo = err.errors[0].path;
    return res.status(409).json({
      error: `El ${campo} ya existe en el sistema`
    });
  }

  // Error de restricción de clave foránea
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      error: 'Error de integridad referencial',
      mensaje: 'No se puede completar la operación debido a restricciones de clave foránea'
    });
  }

  // Error de conexión a la base de datos
  if (err.name === 'SequelizeConnectionError') {
    return res.status(503).json({
      error: 'Error de conexión a la base de datos',
      mensaje: 'No se pudo establecer conexión con la base de datos'
    });
  }

  // Error de base de datos general
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(500).json({
      error: 'Error de base de datos',
      mensaje: err.message
    });
  }

  // Error genérico del servidor
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;