
const mongoose = require('mongoose');
const Order = require('../models/order');
const Product = require('../models/product');
const StockMovement = require('../models/stockMovement');

// Helper function to create errors with HTTP status codes
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. CREATE ORDER
const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { customer, items } = req.body;

    if (!customer || !Array.isArray(items) || items.length === 0) {
      throw createError('Customer details and order items are required');
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const orderItems = [];
      const movements = [];
      let totalAmount = 0;

      for (const item of items) {
        const { product: productId, quantity } = item;

        if (
          !mongoose.isValidObjectId(productId) ||
          !Number.isInteger(quantity) ||
          quantity <= 0
        ) {
          throw createError('Invalid product ID or quantity');
        }

        const existingProduct = await Product.findById(productId).session(session);

        if (!existingProduct) {
          throw createError('Product not found', 404);
        }

        const product = await Product.findOneAndUpdate(
          {
            _id: productId,
            quantity: { $gte: quantity },
          },
          {
            $inc: { quantity: -quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!product) {
          throw createError(
            `Insufficient stock for ${existingProduct.name}`,
            400
          );
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity,
        });

        movements.push({
          product: product._id,
          productName: product.name,
          type: 'Stock Out',
          quantity,
          previousStock: existingProduct.quantity,
          newStock: product.quantity,
          reason: 'Order placed',
          performedBy: req.user?._id || null,
        });

        totalAmount += product.price * quantity;
      }

      const orders = await Order.create(
        [{
          customer,
          items: orderItems,
          totalAmount,
        }],
        { session }
      );

      createdOrder = orders[0];

      await StockMovement.insertMany(
        movements.map((movement) => ({
          ...movement,
          order: createdOrder._id,
        })),
        { session }
      );
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: createdOrder,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

// 2. GET ALL ORDERS
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('items.product', 'name price category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// 3. GET SINGLE ORDER
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      throw createError('Invalid order ID');
    }

    const order = await Order.findById(id)
      .populate('items.product', 'name price category');

    if (!order) {
      throw createError('Order not found', 404);
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// 4. UPDATE ORDER STATUS / CANCEL ORDER
const updateOrderStatus = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      throw createError('Invalid order ID');
    }

    const validStatuses = [
      'Pending',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
    ];

    if (!validStatuses.includes(status)) {
      throw createError('Invalid order status');
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        throw createError('Order not found', 404);
      }

      const allowedTransitions = {
        Pending: ['Processing', 'Cancelled'],
        Processing: ['Shipped', 'Cancelled'],
        Shipped: ['Delivered'],
        Delivered: [],
        Cancelled: [],
      };

      if (!allowedTransitions[order.status].includes(status)) {
        throw createError(
          `Cannot change order status from ${order.status} to ${status}`
        );
      }

      // Restore stock and record movements when an order is cancelled
      if (status === 'Cancelled') {
        const movements = [];

        for (const item of order.items) {
          const product = await Product.findOneAndUpdate(
            { _id: item.product },
            { $inc: { quantity: item.quantity } },
            { new: true, session }
          );

          if (!product) {
            throw createError(
              `Product ${item.name} not found. Cannot restore stock.`,
              404
            );
          }

          movements.push({
            product: product._id,
            productName: product.name,
            type: 'Stock In',
            quantity: item.quantity,
            previousStock: product.quantity - item.quantity,
            newStock: product.quantity,
            reason: 'Order cancelled - stock restored',
            order: order._id,
            performedBy: req.user?._id || null,
          });
        }

        await StockMovement.insertMany(movements, { session });
      }

      order.status = status;
      updatedOrder = await order.save({ session });
    });

    res.status(200).json({
      success: true,
      message:
        status === 'Cancelled'
          ? 'Order cancelled and stock restored successfully'
          : 'Order status updated successfully',
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
