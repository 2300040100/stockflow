
import { useEffect, useState } from 'react';
import API from '../services/api';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await API.get('/products');
        const products = response.data.data || [];

        const alerts = products
          .filter((product) => product.quantity <= 5)
          .map((product) => ({
            id: product._id,
            name: product.name,
            quantity: product.quantity,
            type: product.quantity === 0 ? 'out' : 'low',
          }));

        setNotifications(alerts);

        // Mark current alerts as read
        const readIds = alerts.map((alert) => alert.id);
        localStorage.setItem(
          'readNotifications',
          JSON.stringify(readIds)
        );
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="page-container">
      <div className="section-heading">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated on your inventory alerts.</p>
        </div>
      </div>

      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="empty-state">
          <h3>All caught up!</h3>
          <p>No low-stock or out-of-stock alerts right now.</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Notification</th>
                <th>Product</th>
                <th>Available Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((notification) => (
                <tr key={notification.id}>
                  <td>
                    {notification.type === 'out'
                      ? 'Out of stock'
                      : 'Low stock alert'}
                  </td>
                  <td>{notification.name}</td>
                  <td>{notification.quantity}</td>
                  <td>
                    <span
                      className={
                        notification.type === 'out'
                          ? 'status-cancelled'
                          : 'status-pending'
                      }
                    >
                      {notification.type === 'out'
                        ? 'Out of Stock'
                        : 'Low Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Notifications;
