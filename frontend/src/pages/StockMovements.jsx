
import { useEffect, useState } from 'react';
import API from '../services/api';

function StockMovements() {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const fetchMovements = async () => {
      try {
        const response = await API.get('/stock-movements');
        setMovements(response.data.data || []);
      } catch (error) {
        console.error('Failed to fetch stock movements:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovements();
  }, []);

  const filteredMovements = movements.filter((movement) => {
    const matchesSearch =
      movement.productName.toLowerCase().includes(search.toLowerCase()) ||
      movement.reason.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      typeFilter === 'All' || movement.type === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="stock-movements-page">
      <div className="page-header">
        <div>
          <h1>Stock Movement History</h1>
          <p>Track all inventory stock changes.</p>
        </div>
      </div>

      <div className="movement-filters">
        <input
          type="text"
          placeholder="Search product or reason..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Movements</option>
          <option value="Stock In">Stock In</option>
          <option value="Stock Out">Stock Out</option>
        </select>
      </div>

      {loading ? (
        <p>Loading stock movements...</p>
      ) : (
        <div className="movement-table-container">
          <table className="movement-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Previous Stock</th>
                <th>New Stock</th>
                <th>Reason</th>
                <th>Performed By</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredMovements.length > 0 ? (
                filteredMovements.map((movement) => (
                  <tr key={movement._id}>
                    <td>
                      <strong>{movement.productName}</strong>
                      <small>
                        {movement.product?.category || 'N/A'}
                      </small>
                    </td>

                    <td>
                      <span
                        className={`movement-badge ${
                          movement.type === 'Stock In'
                            ? 'stock-in'
                            : 'stock-out'
                        }`}
                      >
                        {movement.type}
                      </span>
                    </td>

                    <td>{movement.quantity}</td>
                    <td>{movement.previousStock}</td>
                    <td>{movement.newStock}</td>
                    <td>{movement.reason}</td>
                    <td>{movement.performedBy?.name || 'System'}</td>
                    <td>
                      {new Date(movement.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No stock movements found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StockMovements;
