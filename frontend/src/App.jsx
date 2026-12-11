
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import Sidebar from './components/SideBar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import StockMovements from './pages/StockMovements';
import Profile from './pages/Profile';
import Staff from './pages/Staff';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import ForgotPassword from './pages/ForgotPassword';
import Notifications from './pages/Notifications';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return user.role === 'admin'
    ? children
    : <Navigate to="/" replace />;
}

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('stockflow-theme') === 'dark'
  );

  useEffect(() => {
    localStorage.setItem(
      'stockflow-theme',
      darkMode ? 'dark' : 'light'
    );
  }, [darkMode]);

  return (
    <div
      className={`app-layout ${collapsed ? 'sidebar-collapsed' : ''} ${
        darkMode ? 'dark-mode' : ''
      }`}
    >
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((previous) => !previous)}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((previous) => !previous)}
      />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/stock-movements" element={<StockMovements />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />

          <Route
            path="/staff"
            element={
              <AdminRoute>
                <Staff />
              </AdminRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
