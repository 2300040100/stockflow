
const StockMovement = require('../models/stockMovement');

const getStockMovements = async (req, res, next) => {
  try {
    const movements = await StockMovement.find()
      .populate('product', 'name category')
      .populate('performedBy', 'name email')
      .populate('order', 'customer totalAmount')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: movements.length,
      data: movements,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStockMovements,
};
