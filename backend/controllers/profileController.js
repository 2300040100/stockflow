
const User = require('../models/user');
const fs = require('fs');
const path = require('path');

// Remove an existing uploaded image file
const deleteImageFile = async (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;

  const filename = path.basename(imageUrl);
  const imagePath = path.join(__dirname, '../uploads', filename);

  try {
    await fs.promises.unlink(imagePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
};

// Get logged-in user's profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(
      'name email role profilePicture createdAt'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Update logged-in user's profile
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot be empty',
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Upload profile picture
const uploadProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image to upload.',
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const oldPicture = user.profilePicture;

    user.profilePicture = `/uploads/${req.file.filename}`;
    await user.save();

    await deleteImageFile(oldPicture);

    res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully.',
      data: {
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Delete profile picture
const deleteProfilePicture = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const oldPicture = user.profilePicture;

    user.profilePicture = '';
    await user.save();

    await deleteImageFile(oldPicture);

    res.status(200).json({
      success: true,
      message: 'Profile picture removed successfully.',
      data: {
        profilePicture: '',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  deleteProfilePicture,
};
