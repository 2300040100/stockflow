
import {useCallback, useEffect, useState } from 'react';
import API from '../services/api';

const initialForm = {
  name: '',
  description: '',
  price: '',
  category: 'Electronics',
  quantity: '',
};

function Products() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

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

    API.get('/products')
      .then((response) => {
        if (isMounted) {
          setProducts(response.data.data || []);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Failed to load products.'
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity),
    };

    try {
      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
      } else {
        await API.post('/products', payload);
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save product.');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      category: product.category,
      quantity: String(product.quantity),
    });

    setEditingId(product._id);
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      await API.delete(`/products/${id}`);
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
  const filteredProducts = products.filter((product) => {
  const matchesSearch = product.name
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesCategory =
    categoryFilter === 'All' || product.category === categoryFilter;

  return matchesSearch && matchesCategory;
  });

  if (loading) return <div className="page-loading">Loading products...</div>;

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
              setShowForm(true);
            }}
          >
            + Add Product
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      {isAdmin && showForm && (
        <div className="content-card form-card">
          <div className="section-heading">
            <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <button className="text-button" onClick={closeForm}>
              Cancel
            </button>
          </div>
          <div className="product-filters">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Groceries">Groceries</option>
              <option value="Books">Books</option>
              <option value="Other">Other</option>
            </select>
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
                />
              </label>
            </div>

            <button className="primary-button" type="submit">
              {editingId ? 'Update Product' : 'Save Product'}
            </button>
          </form>
        </div>
      )}

      <div className="content-card">
        <div className="section-heading">
          <h2>All Products</h2>
          <span>{products.length} products</span>
        </div>

        <div className="product-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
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
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <strong>{product.name}</strong>
                      <small className="product-description">
                        {product.description}
                      </small>
                    </td>
                    <td>{product.category}</td>
                    <td>₹{product.price.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={product.quantity <= 5 ? 'low-stock' : ''}>
                        {product.quantity}
                      </span>
                    </td>
                    <td>
                      {isAdmin && (
                      <div className="action-buttons">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;
