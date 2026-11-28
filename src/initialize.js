const bcrypt = require('bcryptjs');
const connect = require('./config/connect');
const { sequelize, Role, User, Category, Product } = require('./models');

module.exports = async function initialize() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Configura JWT_SECRET con al menos 32 caracteres');
  await connect(sequelize);
  await sequelize.sync({ alter: true });
  for (const nombre of ['CUSTOMER', 'ADMIN']) await Role.findOrCreate({ where: { nombre } });
  const categories = {};
  for (const nombre of ['Computación', 'Accesorios', 'Audio']) [categories[nombre]] = await Category.findOrCreate({ where: { nombre } });
  for (const [prefix, roleName] of [['ADMIN', 'ADMIN'], ['CUSTOMER', 'CUSTOMER']]) {
    const email = process.env[`${prefix}_EMAIL`];
    const password = process.env[`${prefix}_PASSWORD`];
    if (email && password) {
      const [role] = await Role.findOrCreate({ where: { nombre: roleName } });
      const exists = await User.findOne({ where: { email } });
      if (!exists) await User.create({ nombre: prefix === 'ADMIN' ? 'Administrador' : 'Cliente de prueba', email, passwordHash: await bcrypt.hash(password, 12), RoleId: role.id });
    }
  }
  const assignments = [
    [1, 'Computación', '/products/laptop.svg'], [2, 'Accesorios', '/products/mouse.svg'],
    [3, 'Computación', '/products/monitor.svg'], [4, 'Accesorios', '/products/keyboard.svg'],
    [5, 'Audio', '/products/headphones.svg']
  ];
  for (const [id, category, image] of assignments) {
    const product = await Product.findByPk(id);
    if (product) {
      const changes = {};
      if (!product.CategoryId) changes.CategoryId = categories[category].id;
      if (!product.ImageUrl) changes.ImageUrl = image;
      if (Object.keys(changes).length) await product.update(changes);
    }
  }
};
