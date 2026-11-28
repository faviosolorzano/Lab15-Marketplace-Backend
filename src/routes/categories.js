const router = require('express').Router();
const { Category } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', authorize('CUSTOMER', 'ADMIN'), async (req, res, next) => {
  try {
    res.json({ success: true, message: 'Categorías obtenidas correctamente', data: await Category.findAll({ order: [['nombre', 'ASC']] }) });
  } catch (error) { next(error); }
});
router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    if (!nombre || nombre.length > 80) return res.status(400).json({ success: false, message: 'Escribe un nombre de categoría válido', data: null });
    const category = await Category.create({ nombre });
    res.status(201).json({ success: true, message: 'Categoría creada correctamente', data: category });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ success: false, message: 'La categoría ya existe', data: null });
    next(error);
  }
});
module.exports = router;
