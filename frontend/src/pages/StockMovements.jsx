
import { useEffect, useState } from 'react';
import API from '../services/api';
import * as XLSX from 'xlsx';

function StockMovements() {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const MOVEMENTS_PER_PAGE = 6;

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
      (movement.productName || '').toLowerCase().includes(search.toLowerCase()) ||
      (movement.reason || '').toLowerCase().includes(search.toLowerCase());

    const matchesType =
      typeFilter === 'All' || movement.type === typeFilter;

    return matchesSearch && matchesType;
  });

  const totalPages = Math.ceil(
    filteredMovements.length / MOVEMENTS_PER_PAGE
  );

  const paginatedMovements = filteredMovements.slice(
    (currentPage - 1) * MOVEMENTS_PER_PAGE,
    currentPage * MOVEMENTS_PER_PAGE
  );

  const handleExport = () => {
    const exportData = filteredMovements.map((movement) => ({
      Product: movement.productName || 'N/A',
      Category: movement.product?.category || 'N/A',
      Type: movement.type,
      Quantity: movement.quantity,
      'Previous Stock': movement.previousStock,
      'New Stock': movement.newStock,
      Reason: movement.reason || 'N/A',
      'Performed By': movement.performedBy?.name || 'System',
      Date: new Date(movement.createdAt).toLocaleString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock Movements');

    XLSX.writeFile(
      workbook,
      `StockFlow_Movements_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  return (
    <div className="stock-movements-page">
      <div className="page-header">
        <div>
          <h1>Stock Movement History</h1>
          <p>Track all inventory stock changes.</p>
        </div>

        <button
          type="button"
          className="edit-button"
          onClick={handleExport}
          disabled={filteredMovements.length === 0}
        >
          Export Excel <span className="export-icon">↓</span>
        </button>
      </div>

      <div className="movement-filters">
        <input
          type="text"
          placeholder="Search product or reason..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Movements</option>
          <option value="Stock In">Stock In</option>
          <option value="Stock Out">Stock Out</option>
        </select>
      </div>

      {loading ? (
        <p>Loading stock movements...</p>
      ) : (
        <>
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
                {paginatedMovements.length > 0 ? (
                  paginatedMovements.map((movement) => (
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
  );
}

export default StockMovements;
