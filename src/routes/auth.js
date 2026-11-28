const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');
const { authenticate } = require('../middleware/auth');
const { rateLimit } = require('express-rate-limit');
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Demasiados intentos. Vuelve a intentarlo en 15 minutos.', data: null } });
router.use(['/login', '/register'], authLimit);

const publicUser = user => ({ id: user.id, nombre: user.nombre, email: user.email, role: user.Role.nombre });
const tokenFor = user => jwt.sign({}, process.env.JWT_SECRET, {
  algorithm: 'HS256', subject: String(user.id), issuer: 'marketplace-api', expiresIn: '8h'
});

router.post('/register', async (req, res, next) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    if (!nombre || nombre.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ success: false, message: 'Completa un nombre, un correo válido y una contraseña de 8 a 72 bytes', data: null });
    }
    const role = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const user = await User.create({ nombre, email, passwordHash: await bcrypt.hash(password, 12), RoleId: role.id });
    user.Role = role;
    res.status(201).json({ success: true, message: 'Cuenta creada correctamente', data: { token: tokenFor(user), user: publicUser(user) } });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ success: false, message: 'El correo ya está registrado', data: null });
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    if (typeof password !== 'string' || password.length > 200 || email.length > 254) {
      return res.status(400).json({ success: false, message: 'Revisa los datos ingresados', data: null });
    }
    const user = await User.unscoped().findOne({ where: { email }, include: Role });
    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos', data: null });
    }
    res.json({ success: true, message: 'Sesión iniciada correctamente', data: { token: tokenFor(user), user: publicUser(user) } });
  } catch (error) { next(error); }
});

router.get('/me', authenticate, (req, res) => res.json({ success: true, message: 'Sesión válida', data: req.user }));
module.exports = router;
