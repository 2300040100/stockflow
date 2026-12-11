const express = require('express');
const router = express.Router();

const {
  getAllStaff,
  deleteStaff,
} = require('../controllers/staffController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Only admins can access staff management
router.use(protect, authorize('admin'));

router.get('/', getAllStaff);
router.delete('/:id', deleteStaff);

module.exports = router;