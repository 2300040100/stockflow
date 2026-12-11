
import { useEffect, useState } from 'react';
import API from '../services/api';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movements, setMovements] = useState([]);
  const [activeSection, setActiveSection] = useState('alerts');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productResponse, orderResponse, movementResponse] =
        await Promise.all([
          API.get('/products'),
          API.get('/orders'),
          API.get('/stock-movements'),
        ]);

        setProducts(productResponse.data.data || []);
        setOrders(orderResponse.data.data || []);
        setMovements(movementResponse.data.data || []);
      } catch (error) {
        console.error('Dashboard loading error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const recentActivity = [
  ...movements.map((movement) => ({
    id: `movement-${movement._id}`,
    title:
      movement.type === 'Stock In'
        ? 'Stock Added'
        : 'Stock Removed',
    description: `${movement.quantity} units of ${movement.productName}`,
    date: movement.createdAt,
    type: movement.type === 'Stock In' ? 'in' : 'out',
  })),

  ...orders.map((order) => ({
    id: `order-${order._id}`,
    title:
      order.status === 'Cancelled'
        ? 'Order Cancelled'
        : 'New Order Created',
    description: `Order for ${order.customer?.name || 'Unknown Customer'}`,
    date: order.createdAt,
    type: order.status === 'Cancelled' ? 'cancelled' : 'order',
  })),
]
  .sort((a, b) => new Date(b.date) - new Date(a.date))
  .slice(0, 8);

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
  const movementChartData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (6 - index));

  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + 1);

  const dayMovements = movements.filter((movement) => {
    const movementDate = new Date(movement.createdAt);
    return movementDate >= date && movementDate < nextDate;
  });

  return {
    date: date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    }),
    stockIn: dayMovements
      .filter((movement) => movement.type === 'Stock In')
      .reduce((total, movement) => total + movement.quantity, 0),
    stockOut: dayMovements
      .filter((movement) => movement.type === 'Stock Out')
      .reduce((total, movement) => total + movement.quantity, 0),
  };
});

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
        <div className="stat-card products-card">
          <div className="stat-card-top">
            <span>Total Products</span>
            <div className="stat-icon">📦</div>
          </div>
          <h2>{totalProducts.toLocaleString('en-IN')}</h2>
          <p>Products in inventory</p>
        </div>

        <div className="stat-card orders-card">
          <div className="stat-card-top">
            <span>Total Orders</span>
            <div className="stat-icon">🛒</div>
          </div>
          <h2>{totalOrders.toLocaleString('en-IN')}</h2>
          <p>Orders received</p>
        </div>

        <div className="stat-card stock-card">
          <div className="stat-card-top">
            <span>Available Stock</span>
            <div className="stat-icon">📊</div>
          </div>
          <h2>{totalStock.toLocaleString('en-IN')}</h2>
          <p>Units currently available</p>
        </div>

        <div className="stat-card revenue-card">
          <div className="stat-card-top">
            <span>Order Value</span>
            <div className="stat-icon">₹</div>
          </div>
          <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
          <p>Excluding cancelled orders</p>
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
          <div className="stock-donut-container">
            <svg
            className="stock-donut"
            viewBox="0 0 220 220"
          >
            {(() => {
              const radius = 82;
              const circumference = 2 * Math.PI * radius;
              const total = stockCategories.reduce(
                (sum, item) => sum + item.count,
                0
              );

              let offset = 0;

              return stockCategories.map((item) => {
                const length = total
                  ? (item.count / total) * circumference
                  : 0;

                const segment = (
                  <circle
                    key={item.name}
                    cx="110"
                    cy="110"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="28"
                    strokeDasharray={`${Math.max(length - 4, 0)} ${circumference}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="round"
                    transform="rotate(-90 110 110)"
                    style={{
                      filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.12))',
                    }}
                  />
                );

                offset += length;
                return segment;
              });
            })()}
          </svg>

            <div className="stock-donut-legend">
              {stockCategories.map((item) => (
                <div className="stock-donut-legend-item" key={item.name}>
                  <div>
                    <span
                      className="stock-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </div>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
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
      {/* Stock Movement Trends */}
<div className="content-card">
  <div className="section-heading">
    <h2>Stock Movement Trends</h2>
    <span>Last 7 days</span>
  </div>

  <div className="movement-chart">
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={movementChartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" />
        <YAxis allowDecimals={false} />
        <Tooltip
        contentStyle={{
          backgroundColor: 'var(--chart-tooltip-bg, #ffffff)',
          border: '1px solid var(--chart-tooltip-border, #e2e8f0)',
          borderRadius: '10px',
          padding: '12px 16px',
          boxShadow: '0 6px 18px rgba(0,0,0,0.10)',
        }}
        labelStyle={{
          color: 'var(--chart-tooltip-text, #1e293b)',
          fontWeight: 700,
          marginBottom: '6px',
        }}
        itemStyle={{
          fontSize: '13px',
          padding: '2px 0',
        }}
      />
        <Legend />
        <Line
          type="monotone"
          dataKey="stockIn"
          name="Stock In"
          stroke="#2563eb"
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
        <Line
          type="monotone"
          dataKey="stockOut"
          name="Stock Out"
          stroke="#dc2626"
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>

      {/* Stock Alerts */}
      {/* Dashboard Lists with Tabs */}
      <div className="content-card dashboard-tabs-card">
        <div className="dashboard-tabs">
          <button
            className={activeSection === 'alerts' ? 'dashboard-tab active' : 'dashboard-tab'}
            onClick={() => setActiveSection('alerts')}
          >
            Inventory Alerts
            <span>{lowStockProducts.length + outOfStockProducts.length}</span>
          </button>

          <button
            className={activeSection === 'orders' ? 'dashboard-tab active' : 'dashboard-tab'}
            onClick={() => setActiveSection('orders')}
          >
            Recent Orders
            <span>{totalOrders}</span>
          </button>

          <button
            className={activeSection === 'activity' ? 'dashboard-tab active' : 'dashboard-tab'}
            onClick={() => setActiveSection('activity')}
          >
            Recent Activity
            <span>{recentActivity.length}</span>
          </button>
        </div>

        {/* Inventory Alerts */}
        {activeSection === 'alerts' && (
          <div className="dashboard-tab-content">
            <div className="section-heading">
              <h2>Inventory Alerts</h2>
              <span>
                {lowStockProducts.length + outOfStockProducts.length} alerts
              </span>
            </div>

            {lowStockProducts.length === 0 && outOfStockProducts.length === 0 ? (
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
                    {[...outOfStockProducts, ...lowStockProducts].map((product) => (
                      <tr key={product._id}>
                        <td><strong>{product.name}</strong></td>
                        <td>{product.category}</td>
                        <td>{product.quantity}</td>
                        <td>
                          <span className={
                            product.quantity === 0
                              ? 'inventory-alert out'
                              : 'inventory-alert low'
                          }>
                            {product.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Recent Orders */}
        {activeSection === 'orders' && (
          <div className="dashboard-tab-content">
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
                        <td>₹{order.totalAmount.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`status-badge ${order.status.toLowerCase()}`}>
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
        )}

        {/* Recent Activity */}
        {activeSection === 'activity' && (
          <div className="dashboard-tab-content">
            <div className="section-heading">
              <h2>Recent Activity</h2>
              <span>Latest 8 activities</span>
            </div>

            {recentActivity.length === 0 ? (
              <p className="empty-message">
                No recent activity available yet.
              </p>
            ) : (
              <div className="recent-activity-list">
                {recentActivity.map((activity) => (
                  <div className="recent-activity-item" key={activity.id}>
                    <div className={`activity-indicator ${activity.type}`}>
                      {activity.type === 'in'
                        ? '↓'
                        : activity.type === 'out'
                        ? '↑'
                        : activity.type === 'cancelled'
                        ? '×'
                        : '✓'}
                    </div>

                    <div className="activity-details">
                      <strong>{activity.title}</strong>
                      <p>{activity.description}</p>
                    </div>

                    <span className="activity-date">
                      {new Date(activity.date).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
