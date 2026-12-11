
const express = require('express');
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
} = require('../controllers/productController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All product routes require login
router.use(protect);

// View products: Admin and Staff
router.get('/', getProducts);
router.get('/:id', getProductById);

// Manage products: Admin only
router.post('/', authorize('admin'), createProduct);
router.put('/:id', authorize('admin'), updateProduct);
router.delete('/:id', authorize('admin'), deleteProduct);

// Manual stock adjustment: Admin only
router.patch('/:id/adjust-stock', authorize('admin'), adjustStock);

module.exports = router;
