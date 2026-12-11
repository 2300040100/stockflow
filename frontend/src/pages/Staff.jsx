
import { useEffect, useState } from 'react';
import API from '../services/api';

function Staff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchStaff = async () => {
    try {
      const response = await API.get('/staff');
      setStaff(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load staff members.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const loadStaff = async () => {
    await fetchStaff();
  };

  loadStaff();
}, []);

  const handleDelete = async (member) => {
  if (deletingId) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete ${member.name}? This action cannot be undone.`
  );

  if (!confirmed) return;

  try {
    setDeletingId(member._id);
    setError('');
    setSuccess('');

    await API.delete(`/staff/${member._id}`);

    setStaff((previousStaff) =>
      previousStaff.filter((item) => item._id !== member._id)
    );

    setSuccess(`${member.name} was deleted successfully.`);
  } catch (err) {
    setError(
      err.response?.data?.message || 'Failed to delete staff member.'
    );
  } finally {
    setDeletingId(null);
  }
};

  const filteredStaff = staff.filter((member) =>
    `${member.name} ${member.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="staff-page">
      <div className="page-heading">
        <div>
          <h1>Staff Management</h1>
          <p>View and manage registered staff members.</p>
        </div>
      </div>

      <div className="staff-stats">
        <div className="staff-stat-card">
          <span>Total Staff Members</span>
          <h2>{staff.length}</h2>
        </div>
      </div>

      <div className="content-card staff-table-card">
        <div className="staff-table-header">
          <h2>Registered Staff</h2>

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {loading ? (
          <p className="staff-message">Loading staff members...</p>
        ) : filteredStaff.length === 0 ? (
          <p className="staff-message">No staff members found.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Joined Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStaff.map((member) => (
                  <tr key={member._id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>
                      <span className="staff-role-badge">
                        {member.role}
                      </span>
                    </td>
                    <td>
                      {new Date(member.createdAt).toLocaleDateString(
                        'en-IN',
                        {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        }
                      )}
                    </td>
                    <td>
                      <button
                      type="button"
                      className="staff-delete-button"
                      onClick={() => handleDelete(member)}
                      disabled={deletingId === member._id}
                    >
                      {deletingId === member._id ? 'Deleting...' : 'Delete'}
                    </button>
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

export default Staff;
