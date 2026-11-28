const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

exports.authenticate = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Inicia sesión para continuar', data: null });
  }
  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'marketplace-api' });
  } catch {
    return res.status(401).json({ success: false, message: 'Tu sesión no es válida o ha expirado', data: null });
  }
  try {
    const user = await User.findByPk(payload.sub, { include: Role });
    if (!user || !user.Role) return res.status(401).json({ success: false, message: 'Sesión no válida', data: null });
    req.user = { id: user.id, nombre: user.nombre, email: user.email, role: user.Role.nombre };
    next();
  } catch (error) {
    next(error);
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'No tienes permisos para esta operación', data: null });
  }
  next();
};
