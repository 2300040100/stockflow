
import { useEffect, useState } from 'react';
import API from '../services/api';

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productResponse, orderResponse] = await Promise.all([
          API.get('/products'),
          API.get('/orders'),
        ]);

        setProducts(productResponse.data.data || []);
        setOrders(orderResponse.data.data || []);
      } catch (error) {
        console.error('Dashboard loading error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalProducts = products.length;
  const totalOrders = orders.length;

  const totalStock = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const totalRevenue = orders
    .filter((order) => order.status !== 'Cancelled')
    .reduce((total, order) => total + order.totalAmount, 0);

  const outOfStockProducts = products.filter(
    (product) => product.quantity === 0
  );

  const lowStockProducts = products.filter(
    (product) => product.quantity > 0 && product.quantity <= 5
  );

  const healthyProducts = products.filter(
    (product) => product.quantity > 5
  );

  const stockCategories = [
    {
      name: 'Healthy Stock',
      count: healthyProducts.length,
      color: '#16a34a',
    },
    {
      name: 'Low Stock',
      count: lowStockProducts.length,
      color: '#f59e0b',
    },
    {
      name: 'Out of Stock',
      count: outOfStockProducts.length,
      color: '#dc2626',
    },
  ];

  const categoryData = [
    'Electronics',
    'Clothing',
    'Groceries',
    'Books',
    'Other',
  ].map((category) => ({
    name: category,
    count: products.filter(
      (product) => product.category === category
    ).length,
  }));

  const maxCategoryCount = Math.max(
    ...categoryData.map((item) => item.count),
    1
  );

  if (loading) {
    return <div className="page-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's what's happening with your inventory.</p>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Products</span>
          <h2>{totalProducts}</h2>
          <p>Products in inventory</p>
        </div>

        <div className="stat-card">
          <span>Total Orders</span>
          <h2>{totalOrders}</h2>
          <p>Orders received</p>
        </div>

        <div className="stat-card">
          <span>Available Stock</span>
          <h2>{totalStock}</h2>
          <p>Units currently available</p>
        </div>

        <div className="stat-card">
          <span>Order Value</span>
          <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
          <p>Excluding cancelled orders</p>
        </div>

        <div className="stat-card">
          <span>Low Stock Items</span>
          <h2>{lowStockProducts.length}</h2>
          <p>Products needing attention</p>
        </div>
      </div>

      {/* Inventory Insights */}
      <div className="dashboard-insights">
        <div className="content-card">
          <div className="section-heading">
            <h2>Stock Overview</h2>
            <span>{totalProducts} products</span>
          </div>

          {totalProducts === 0 ? (
            <p className="empty-message">No inventory data available.</p>
          ) : (
            <div className="stock-overview">
              {stockCategories.map((item) => (
                <div className="stock-category" key={item.name}>
                  <div className="stock-category-heading">
                    <span>
                      <span
                        className="stock-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="stock-bar">
                    <div
                      className="stock-bar-fill"
                      style={{
                        width: `${(item.count / totalProducts) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="content-card">
          <div className="section-heading">
            <h2>Products by Category</h2>
          </div>

          <div className="category-chart">
            {categoryData.map((item) => (
              <div className="category-chart-item" key={item.name}>
                <div className="category-chart-heading">
                  <span>{item.name}</span>
                  <strong>{item.count}</strong>
                </div>

                <div className="category-bar">
                  <div
                    className="category-bar-fill"
                    style={{
                      width: `${(item.count / maxCategoryCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Alerts */}
      <div className="content-card">
        <div className="section-heading">
          <h2>Inventory Alerts</h2>
          <span>
            {lowStockProducts.length + outOfStockProducts.length} alerts
          </span>
        </div>

        {lowStockProducts.length === 0 &&
        outOfStockProducts.length === 0 ? (
          <p className="empty-message">
            All products have sufficient stock. No alerts!
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Available Quantity</th>
                  <th>Alert</th>
                </tr>
              </thead>

              <tbody>
                {[...outOfStockProducts, ...lowStockProducts].map(
                  (product) => (
                    <tr key={product._id}>
                      <td>
                        <strong>{product.name}</strong>
                      </td>
                      <td>{product.category}</td>
                      <td>{product.quantity}</td>
                      <td>
                        <span
                          className={
                            product.quantity === 0
                              ? 'inventory-alert out'
                              : 'inventory-alert low'
                          }
                        >
                          {product.quantity === 0
                            ? 'Out of Stock'
                            : 'Low Stock'}
                        </span>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="content-card">
        <div className="section-heading">
          <h2>Recent Orders</h2>
          <span>{totalOrders} total</span>
        </div>

        {orders.length === 0 ? (
          <p className="empty-message">No orders available yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Order Value</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr key={order._id}>
                    <td>{order.customer?.name || 'N/A'}</td>
                    <td>
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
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

export default Dashboard;
