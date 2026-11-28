const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Product = require('./Product');

const Role = sequelize.define('Role', {
  nombre: { type: DataTypes.STRING(20), allowNull: false, unique: true }
}, { tableName: 'roles', timestamps: false });

const User = sequelize.define('User', {
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(254), allowNull: false, unique: true, validate: { isEmail: true } },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false }
}, { tableName: 'users', defaultScope: { attributes: { exclude: ['passwordHash'] } } });

const Category = sequelize.define('Category', {
  nombre: { type: DataTypes.STRING(80), allowNull: false, unique: true }
}, { tableName: 'categories' });

Role.hasMany(User);
User.belongsTo(Role);
Category.hasMany(Product);
Product.belongsTo(Category);

module.exports = { sequelize, Product, Role, User, Category };
