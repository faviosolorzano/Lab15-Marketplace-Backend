const { Product, Category } = require('../models');
const include = [{ model: Category, attributes: ['id', 'nombre'] }];
const reply = (res, status, message, data = null) => res.status(status).json({ success: status < 400, message, data });

exports.getAllProducts = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.category) {
      if (!/^\d+$/.test(String(req.query.category))) return reply(res, 400, 'Categoría no válida');
      where.CategoryId = Number(req.query.category);
    }
    reply(res, 200, 'Productos obtenidos correctamente', await Product.findAll({ where, include, order: [['id', 'ASC']] }));
  } catch (error) { next(error); }
};
exports.getProductById = async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return reply(res, 400, 'ID no válido');
    const product = await Product.findByPk(req.params.id, { include });
    if (!product) return reply(res, 404, 'Producto no encontrado');
    reply(res, 200, 'Producto obtenido correctamente', product);
  } catch (error) { next(error); }
};

async function validate(body) {
  const nombre = String(body.nombre || '').trim();
  const precio = Number(body.precio);
  const descripcion = String(body.descripcion || '').trim();
  const CategoryId = Number(body.CategoryId);
  const ImageUrl = String(body.ImageUrl || '').trim();
  if (!nombre || nombre.length > 100) return { error: 'El nombre es obligatorio y admite hasta 100 caracteres' };
  if (!Number.isFinite(precio) || precio <= 0 || precio > 99999999.99) return { error: 'El precio debe ser mayor a 0 y menor a 100 millones' };
  if (descripcion.length > 10000) return { error: 'La descripción es demasiado larga' };
  if (!Number.isSafeInteger(CategoryId) || !await Category.findByPk(CategoryId)) return { error: 'Selecciona una categoría existente' };
  if (ImageUrl.length > 2048 || !(/^https?:\/\//i.test(ImageUrl) || /^\/(?!\/)/.test(ImageUrl))) return { error: 'Agrega una URL de imagen http/https o una ruta local válida' };
  return { values: { nombre, precio, descripcion, CategoryId, ImageUrl } };
}
exports.createProduct = async (req, res, next) => {
  try {
    const result = await validate(req.body);
    if (result.error) return reply(res, 400, result.error);
    const created = await Product.create(result.values);
    reply(res, 201, 'Producto creado correctamente', await Product.findByPk(created.id, { include }));
  } catch (error) { next(error); }
};
exports.updateProduct = async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return reply(res, 400, 'ID no válido');
    const product = await Product.findByPk(req.params.id);
    if (!product) return reply(res, 404, 'Producto no encontrado');
    const result = await validate({ ...product.get(), ...req.body });
    if (result.error) return reply(res, 400, result.error);
    await product.update(result.values);
    reply(res, 200, 'Producto actualizado correctamente', await Product.findByPk(product.id, { include }));
  } catch (error) { next(error); }
};
exports.deleteProduct = async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return reply(res, 400, 'ID no válido');
    const product = await Product.findByPk(req.params.id);
    if (!product) return reply(res, 404, 'Producto no encontrado');
    await product.destroy();
    reply(res, 200, 'Producto eliminado correctamente');
  } catch (error) { next(error); }
};
