
import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import API from '../services/api';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await API.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      setSuccess(response.data.message);

      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reset password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-background-page">
      <div className="auth-top-brand">
        Stock<span>Flow</span>
      </div>

      <div className="auth-hero-text">
        <h1>
          Manage inventory.
          <br />
          Simplify business.
        </h1>
        <p>A smarter way to manage products, orders and stock movements.</p>
      </div>

      <form className="auth-glass-card reset-password-card" onSubmit={handleSubmit}>
        <div className="auth-card-brand">
          Stock<span>Flow</span>
        </div>

        <h2>Reset your password</h2>
        <p className="auth-subtitle">Choose a new password for your account.</p>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <label htmlFor="new-password">New Password</label>
        <input
          id="new-password"
          type="password"
          placeholder="Enter new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <label htmlFor="confirm-password">Confirm Password</label>
        <input
          id="confirm-password"
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength={8}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Resetting...' : 'Reset Password →'}
        </button>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <p className="auth-register-text">
          Remember your password? <Link to="/login">Sign In</Link>
        </p>
      </form>
    </div>
  );
}

export default ResetPassword;
