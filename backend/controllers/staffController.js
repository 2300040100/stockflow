const User = require('../models/user');

// Get all staff members
const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff' })
      .select('name email role createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch staff members.',
    });
  }
};

// Delete a staff member
const deleteStaff = async (req, res) => {
  try {
    const staff = await User.findOneAndDelete({
      _id: req.params.id,
      role: 'staff',
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Staff member deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete staff member.',
    });
  }
};

module.exports = {
  getAllStaff,
  deleteStaff,
};