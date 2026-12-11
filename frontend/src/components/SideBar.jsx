
import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import API from '../services/api';

function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('user') || '{}')
  );

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get('/profile');
        const profile = response.data.data;

        setUser((previous) => ({
          ...previous,
          ...profile,
        }));
      } catch (error) {
        console.error('Unable to load sidebar profile:', error);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const profileImage = user.profilePicture
    ? `http://localhost:5000${user.profilePicture}`
    : '';

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-top">
        <div className="brand">
          <div className="brand-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 2 22 7.5 12 13 2 7.5 12 2Z" fill="white" />
              <path d="M2 9.5 10.5 14.2V23L2 18.3V9.5Z" fill="white" />
              <path d="M22 9.5 13.5 14.2V23L22 18.3V9.5Z" fill="#dbeafe" />
            </svg>
          </div>

          {!collapsed && (
            <div className="brand-text">
              <h2>StockFlow</h2>
              <span>Inventory Management</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
      </div>

      {!collapsed && <div className="sidebar-label">MENU</div>}

      <nav className="sidebar-nav">
        <NavLink to="/" end title="Dashboard">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="8" height="8" rx="1.5" />
            <rect x="13" y="3" width="8" height="5" rx="1.5" />
            <rect x="13" y="10" width="8" height="11" rx="1.5" />
            <rect x="3" y="13" width="8" height="8" rx="1.5" />
          </svg>
          {!collapsed && <span className="nav-text">Dashboard</span>}
        </NavLink>

        <NavLink to="/products" title="Products">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3 9 5-9 5-9-5 9-5Z" />
            <path d="m3 8 9 5 9-5" />
            <path d="M3 8v9l9 5 9-5V8" />
            <path d="M12 13v9" />
          </svg>
          {!collapsed && <span className="nav-text">Products</span>}
        </NavLink>

        <NavLink to="/orders" title="Orders">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2 3h2l2.4 12.2a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L22 7H5" />
          </svg>
          {!collapsed && <span className="nav-text">Orders</span>}
        </NavLink>

        <NavLink to="/stock-movements" title="Stock Movements">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 7v5l3 2" />
          </svg>
          {!collapsed && <span className="nav-text">Stock Movements</span>}
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/profile"
          className="sidebar-user"
          title="My Profile"
        >
          <div className="avatar">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              (user.name || 'U').charAt(0).toUpperCase()
            )}
          </div>

          {!collapsed && (
            <div className="user-info">
              <strong>{user.name || 'User'}</strong>
              <span>{user.role || 'Staff'}</span>
            </div>
          )}
        </NavLink>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
          title="Sign Out"
        >
          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>

          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
