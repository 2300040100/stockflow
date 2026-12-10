import { useEffect, useState } from 'react';
import API from '../services/api';

const initialCustomer = {
  name: '',
  email: '',
  phone: '',
  address: '',
};

function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customer, setCustomer] = useState(initialCustomer);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchData = async () => {
    try {
      const [orderResponse, productResponse] = await Promise.all([
        API.get('/orders'),
        API.get('/products'),
      ]);

      setOrders(orderResponse.data.data || []);
      setProducts(productResponse.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load order data.');
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  const loadData = async () => {
    await fetchData();
  };

    loadData();
  }, []);

  const availableProducts = products.filter(
    (product) => product.quantity > 0
  );

  const selectedProductData = products.find(
    (product) => product._id === selectedProduct
  );

  const cartTotal = cartItems.reduce(
  (total, item) => total + item.price * item.quantity,
  0
);

  const handleCustomerChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };
    const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      (order.customer?.name || '').toLowerCase().includes(search) ||
      (order.customer?.email || '').toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleAddToCart = () => {
  setError('');

  if (!selectedProductData) {
    setError('Please select a product.');
    return;
  }

  const requestedQuantity = Number(quantity);

  if (
    !Number.isInteger(requestedQuantity) ||
    requestedQuantity < 1
  ) {
    setError('Please enter a valid quantity.');
    return;
  }

  const existingCartItem = cartItems.find(
    (item) => item.product === selectedProduct
  );

  const alreadyAddedQuantity = existingCartItem
    ? existingCartItem.quantity
    : 0;

  if (alreadyAddedQuantity + requestedQuantity > selectedProductData.quantity) {
    setError(
      `Only ${selectedProductData.quantity} units of ${selectedProductData.name} are available.`
    );
    return;
  }

  if (existingCartItem) {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.product === selectedProduct
          ? {
              ...item,
              quantity: item.quantity + requestedQuantity,
            }
          : item
      )
    );
  } else {
    setCartItems((previousItems) => [
      ...previousItems,
      {
        product: selectedProduct,
        name: selectedProductData.name,
        price: selectedProductData.price,
        quantity: requestedQuantity,
      },
    ]);
  }

  setSelectedProduct('');
  setQuantity(1);
};
const handleRemoveFromCart = (productId) => {
  setCartItems((previousItems) =>
    previousItems.filter((item) => item.product !== productId)
  );
};

  const handleCreateOrder = async (e) => {
  e.preventDefault();
  setError('');

  if (cartItems.length === 0) {
    setError('Please add at least one product to the order.');
    return;
  }

  for (const item of cartItems) {
    const product = products.find(
      (product) => product._id === item.product
    );

    if (!product || item.quantity > product.quantity) {
      setError(
        `Insufficient stock for ${item.name}. Please update your cart.`
      );
      return;
    }
  }

  setSaving(true);

  try {
    await API.post('/orders', {
      customer,
      items: cartItems.map((item) => ({
        product: item.product,
        quantity: item.quantity,
      })),
    });

    setCustomer(initialCustomer);
    setSelectedProduct('');
    setQuantity(1);
    setCartItems([]);
    setShowForm(false);

    await fetchData();
  } catch (err) {
    setError(err.response?.data?.message || 'Unable to create order.');
  } finally {
    setSaving(false);
  }
};

  const handleStatusChange = async (orderId, status) => {
    setError('');

    try {
      await API.patch(`/orders/${orderId}/status`, { status });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update order status.');
    }
  };

  if (loading) return <div className="page-loading">Loading orders...</div>;

  return (
    <div className="orders-page">
      <div className="page-heading">
        <div>
          <h1>Orders</h1>
          <p>Manage customer orders and track their status.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setError('');
            setShowForm(!showForm);
          }}
        >
          + Create Order
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="content-card form-card">
          <div className="section-heading">
            <h2>Create New Order</h2>
            <button
              className="text-button"
              type="button"
              onClick={() => {
                setShowForm(false);
                setCartItems([]);
                setSelectedProduct('');
                setQuantity(1);
                setCustomer(initialCustomer);
                setError('');
              }}
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleCreateOrder} className="product-form">
            <h3>Customer Details</h3>

            <div className="form-grid">
              <label>
                Customer Name
                <input
                  name="name"
                  value={customer.name}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Enter customer name"
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  required
                  placeholder="customer@example.com"
                />
              </label>

              <label>
                Phone
                <input
                  name="phone"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Phone number"
                />
              </label>

              <label>
                Address
                <input
                  name="address"
                  value={customer.address}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Customer address"
                />
              </label>
            </div>

            <h3>Order Items</h3>

            <div className="form-grid">
              <label>
                Select Product
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                >
                  <option value="">Choose a product</option>
                  {availableProducts.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name} — ₹{product.price} ({product.quantity} available)
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  max={selectedProductData?.quantity || 1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </label>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={handleAddToCart}
              disabled={!selectedProduct}
            >
              + Add to Cart
            </button>

            <div className="cart-section">
              <h3>Cart Items ({cartItems.length})</h3>

              {cartItems.length === 0 ? (
                <p className="empty-message">No products added yet.</p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cartItems.map((item) => (
                        <tr key={item.product}>
                          <td>{item.name}</td>
                          <td>₹{item.price.toLocaleString('en-IN')}</td>
                          <td>{item.quantity}</td>
                          <td>
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => handleRemoveFromCart(item.product)}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>


            <div className="order-total">
              <span>Order Total ({cartItems.length} products)</span>
              <strong>₹{cartTotal.toLocaleString('en-IN')}</strong>
            </div>

            <button
              className="primary-button"
              type="submit"
              disabled={saving || cartItems.length === 0}
            >
              {saving ? 'Creating...' : 'Confirm Order'}
            </button>

            {!availableProducts.length && (
              <p className="empty-message">No products are currently in stock.</p>
            )}
          </form>
        </div>
      )}

      <div className="content-card">
        <div className="section-heading">
          <h2>All Orders</h2>
          <span>
            Showing {filteredOrders.length} of {orders.length} orders
          </span>
        </div>

        <div className="order-filters">
          <input
            type="text"
            placeholder="Search by customer name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {filteredOrders.length === 0 ? (
          <p className="empty-message">
            {orders.length === 0
              ? 'No orders found.'
              : 'No orders match your search or selected filter.'}
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>{order.customer.name}</strong>
                      <small className="product-description">
                        {order.customer.email}
                      </small>
                    </td>

                    <td>
                      {order.items.map((item) => (
                        <div key={`${order._id}-${item.product?._id || item.name}`}>
                          {item.name} × {item.quantity}
                        </div>
                      ))}
                    </td>

                    <td>₹{order.totalAmount.toLocaleString('en-IN')}</td>

                    <td>
                      <span className={`status-badge ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>

                    <td>
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>

                    <td>
                      {['Delivered', 'Cancelled'].includes(order.status) ? (
                        <span className="muted-text">Completed</span>
                      ) : (
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          {order.status === 'Pending' && (
                            <option value="Processing">Processing</option>
                          )}
                          {order.status === 'Processing' && (
                            <option value="Shipped">Shipped</option>
                          )}
                          {order.status === 'Shipped' && (
                            <option value="Delivered">Delivered</option>
                          )}
                          {['Pending', 'Processing'].includes(order.status) && (
                            <option value="Cancelled">Cancelled</option>
                          )}
                        </select>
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

export default Orders;
