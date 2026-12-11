
const mongoose = require('mongoose');

// Define Product Schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },

    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },

    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: [
          'Electronics',
          'Clothing',
          'Groceries',
          'Books',
          'Other',
        ],
        message: 'Invalid product category',
      },
    },

    quantity: {
      type: Number,
      required: [true, 'Product quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Create and export Product Model
const Product = mongoose.model('Product', productSchema);

module.exports = Product;
