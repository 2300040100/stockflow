
const express = require('express');
const router = express.Router();

const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All order routes require login
router.use(protect);

// Admin and Staff can manage orders
router.route('/')
  .get(authorize('admin', 'staff'), getOrders)
  .post(authorize('admin', 'staff'), createOrder);

router.patch(
  '/:id/status',
  authorize('admin', 'staff'),
  updateOrderStatus
);

router.get('/:id', authorize('admin', 'staff'), getOrderById);

module.exports = router;
