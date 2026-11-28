const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', authorize('CUSTOMER', 'ADMIN'), productController.getAllProducts);
router.get('/:id', authorize('CUSTOMER', 'ADMIN'), productController.getProductById);
router.post('/', authorize('ADMIN'), productController.createProduct);
router.put('/:id', authorize('ADMIN'), productController.updateProduct);
router.delete('/:id', authorize('ADMIN'), productController.deleteProduct);

module.exports = router;
