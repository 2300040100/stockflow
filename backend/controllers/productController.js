
const mongoose = require('mongoose');
const Product = require('../models/product');
const StockMovement = require('../models/stockMovement');

// 1. CREATE PRODUCT
const createProduct = async (req, res, next) => {
  try {
    const { name, description, imageUrl, price, category, quantity } = req.body;

    const product = await Product.create({
      name,
      description,
      imageUrl,
      price,
      category,
      quantity,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// 2. GET ALL PRODUCTS
const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// 3. GET SINGLE PRODUCT
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// 4. UPDATE PRODUCT
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      {
        name: req.body.name,
        description: req.body.description,
        imageUrl: req.body.imageUrl,
        price: req.body.price,
        category: req.body.category,
        quantity: req.body.quantity,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// 5. DELETE PRODUCT
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// 6. MANUAL STOCK ADJUSTMENT
const adjustStock = async (req, res, next) => {
  const { id } = req.params;
  const { type, quantity, reason } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID',
    });
  }

  if (!['Stock In', 'Stock Out'].includes(type)) {
    return res.status(400).json({
      success: false,
      message: 'Type must be Stock In or Stock Out',
    });
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be a positive whole number',
    });
  }

  if (typeof reason !== 'string' || !reason.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a reason for the adjustment',
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedProduct;
    let errorMessage;

    await session.withTransaction(async () => {
      const product = await Product.findById(id).session(session);

      if (!product) {
        errorMessage = 'Product not found';
        return;
      }

      const previousStock = product.quantity;

      if (type === 'Stock Out' && quantity > previousStock) {
        errorMessage = 'Insufficient stock for this adjustment';
        return;
      }

      const newStock =
        type === 'Stock In'
          ? previousStock + quantity
          : previousStock - quantity;

      product.quantity = newStock;
      await product.save({ session });

      await StockMovement.create(
        [
          {
            product: product._id,
            productName: product.name,
            type,
            quantity,
            previousStock,
            newStock,
            reason: reason.trim(),
            performedBy: req.user?._id || null,
          },
        ],
        { session }
      );

      updatedProduct = product;
    });

    if (errorMessage) {
      return res.status(
        errorMessage === 'Product not found' ? 404 : 400
      ).json({
        success: false,
        message: errorMessage,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Stock adjusted successfully',
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
};
