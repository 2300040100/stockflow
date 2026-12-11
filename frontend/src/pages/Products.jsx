
import { useCallback, useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import API from '../services/api';

const initialForm = {
  name: '',
  description: '',
  imageUrl: '',
  price: '',
  category: 'Electronics',
  quantity: '',
};

const initialAdjustment = {
  type: 'Stock In',
  quantity: '',
  reason: '',
};

const PRODUCTS_PER_PAGE = 6;

function Products() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [adjustmentProduct, setAdjustmentProduct] = useState(null);
  const [adjustmentForm, setAdjustmentForm] = useState(initialAdjustment);
  const [adjusting, setAdjusting] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await API.get('/products');
      setProducts(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const response = await API.get('/products');

        if (isMounted) {
          setProducts(response.data.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Failed to load products.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleExport = () => {
    if (filteredProducts.length === 0) {
      setError('No products available to export.');
      return;
    }

    const exportData = filteredProducts.map((product) => ({
      'Product Name': product.name,
      Description: product.description || '',
      Category: product.category,
      'Price (INR)': product.price,
      Quantity: product.quantity,
      'Stock Value (INR)': product.price * product.quantity,
      'Image URL': product.imageUrl || '',
      'Created At': product.createdAt
        ? new Date(product.createdAt).toLocaleDateString('en-IN')
        : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

    XLSX.writeFile(
      workbook,
      `StockFlow_Products_${new Date().toISOString().slice(0, 10)}.xlsx`
    );

    setError('');
    setSuccess('Products exported successfully.');
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity),
    };

    try {
      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        setSuccess('Product updated successfully.');
      } else {
        await API.post('/products', payload);
        setSuccess('Product created successfully.');
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      setCurrentPage(1);
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save product.');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      price: String(product.price),
      category: product.category,
      quantity: String(product.quantity),
    });

    setEditingId(product._id);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      await API.delete(`/products/${id}`);
      setSuccess('Product deleted successfully.');
      setCurrentPage(1);
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete product.');
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError('');
  };

  const openAdjustment = (product) => {
    setAdjustmentProduct(product);
    setAdjustmentForm(initialAdjustment);
    setError('');
    setSuccess('');
  };

  const closeAdjustment = () => {
    setAdjustmentProduct(null);
    setAdjustmentForm(initialAdjustment);
    setAdjusting(false);
  };

  const handleAdjustmentChange = (e) => {
    setAdjustmentForm({
      ...adjustmentForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleAdjustmentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const quantity = Number(adjustmentForm.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Enter a valid positive whole number.');
      return;
    }

    if (
      adjustmentForm.type === 'Stock Out' &&
      quantity > adjustmentProduct.quantity
    ) {
      setError('Adjustment quantity cannot exceed available stock.');
      return;
    }

    if (!adjustmentForm.reason.trim()) {
      setError('Please enter a reason for the adjustment.');
      return;
    }

    setAdjusting(true);

    try {
      await API.patch(
        `/products/${adjustmentProduct._id}/adjust-stock`,
        {
          type: adjustmentForm.type,
          quantity,
          reason: adjustmentForm.reason.trim(),
        }
      );

      closeAdjustment();
      setSuccess('Stock adjusted successfully.');
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to adjust stock.'
      );
      setAdjusting(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' || product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(
    filteredProducts.length / PRODUCTS_PER_PAGE
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );



  if (loading) {
    return <div className="page-loading">Loading products...</div>;
  }

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your inventory and stock levels.</p>
        </div>

        {isAdmin && (
          <button
            className="primary-button"
            onClick={() => {
              setEditingId(null);
              setForm(initialForm);
              setError('');
              setSuccess('');
              setShowForm(true);
            }}
          >
            + Add Product
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {isAdmin && showForm && (
      <div className="adjustment-overlay">
        <div className="content-card adjustment-modal">
          <div className="section-heading">
            <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <button className="text-button" onClick={closeForm}>
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="product-form">
            <label>
              Product Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength="100"
                placeholder="Enter product name"
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength="500"
                placeholder="Enter product description"
              />
            </label>

            <label>
              Product Image URL
              <input
                type="url"
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/product.jpg"
              />
            </label>

            <div className="form-grid">
              <label>
                Price (₹)
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label>
                Category
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Electronics</option>
                  <option>Clothing</option>
                  <option>Groceries</option>
                  <option>Books</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  required
                  disabled={Boolean(editingId)}
                />
                {editingId && (
                  <small>
                    Use Adjust Stock to change inventory quantity.
                  </small>
                )}
              </label>
            </div>

            <button className="primary-button" type="submit">
              {editingId ? 'Update Product' : 'Save Product'}
            </button>
          </form>
          </div>
        </div>
    )}

      <div className="content-card">
        <div className="section-heading">
          <h2>All Products</h2>

          <div className="section-actions">
            <span>{products.length} products</span>
            <button
              className="edit-button"
              onClick={handleExport}
              disabled={filteredProducts.length === 0}
            >
              Export Excel <span className="export-icon">↓</span>
            </button>
          </div>
        </div>

        <div className="product-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            value={categoryFilter}
            onChange={(e) => {
            setCategoryFilter(e.target.value);
            setCurrentPage(1);
          }}
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Groceries">Groceries</option>
            <option value="Books">Books</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {filteredProducts.length === 0 ? (
          <p className="empty-message">No matching products found.</p>
        ) : (
          <>
            <div className="products-grid">
              {paginatedProducts.map((product) => (
                <div className="product-card" key={product._id}>
                  <div className="product-card-image">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="product-image-placeholder">
                        No Image Available
                      </div>
                    )}
                  </div>

                  <div className="product-card-content">
                    <span className="product-category">
                      {product.category}
                    </span>
                    <h3>{product.name}</h3>

                    <p className="product-card-description">
                      {product.description || 'No description available'}
                    </p>

                    <h2 className="product-card-price">
                      ₹{product.price.toLocaleString('en-IN')}
                    </h2>

                    <div className="product-card-stock">
                      <span>Available Stock</span>
                      <strong className={product.quantity <= 5 ? 'low-stock' : ''}>
                        {product.quantity} units
                      </strong>
                    </div>

                    {isAdmin && (
                      <div className="product-card-actions">
                        <button
                          className="edit-button"
                          onClick={() => openAdjustment(product)}
                        >
                          Adjust Stock
                        </button>

                        <button
                          className="edit-button"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(product._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination-controls">
                <button
                  className="pagination-button"
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <span className="pagination-info">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  className="pagination-button"
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {isAdmin && adjustmentProduct && (
        <div className="adjustment-overlay">
          <div className="content-card adjustment-modal">
            <div className="section-heading">
              <div>
                <h2>Adjust Stock</h2>
                <p>{adjustmentProduct.name}</p>
              </div>

              <button
                className="text-button"
                onClick={closeAdjustment}
                disabled={adjusting}
              >
                Cancel
              </button>
            </div>

            <div className="current-stock">
              Current Stock:{' '}
              <strong>{adjustmentProduct.quantity}</strong>
            </div>

            <form
              className="product-form"
              onSubmit={handleAdjustmentSubmit}
            >
              <label>
                Adjustment Type
                <select
                  name="type"
                  value={adjustmentForm.type}
                  onChange={handleAdjustmentChange}
                  disabled={adjusting}
                >
                  <option value="Stock In">Stock In — Add stock</option>
                  <option value="Stock Out">Stock Out — Remove stock</option>
                </select>
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  name="quantity"
                  value={adjustmentForm.quantity}
                  onChange={handleAdjustmentChange}
                  min="1"
                  step="1"
                  required
                  placeholder="Enter quantity"
                  disabled={adjusting}
                />
              </label>

              <label>
                Reason
                <textarea
                  name="reason"
                  value={adjustmentForm.reason}
                  onChange={handleAdjustmentChange}
                  required
                  maxLength="250"
                  placeholder="Example: New inventory received"
                  disabled={adjusting}
                />
              </label>

              <button
                className="primary-button"
                type="submit"
                disabled={adjusting}
              >
                {adjusting ? 'Adjusting Stock...' : 'Confirm Adjustment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
