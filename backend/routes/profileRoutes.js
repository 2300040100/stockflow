
const express = require('express');
const router = express.Router();

const {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  deleteProfilePicture,
} = require('../controllers/profileController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);

router.post(
  '/upload-picture',
  upload.single('profilePicture'),
  uploadProfilePicture
);

router.delete('/profile-picture', deleteProfilePicture);

module.exports = router;
