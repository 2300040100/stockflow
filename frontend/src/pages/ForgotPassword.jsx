
import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/forgot-password', {
        email,
      });

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to process request. Please try again.'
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

      <form className="auth-glass-card" onSubmit={handleSubmit}>
        <div className="auth-card-brand">
          Stock<span>Flow</span>
        </div>

        <h2>Forgot your password?</h2>
        <p className="auth-subtitle">
          Enter your registered email to receive a password reset link.
        </p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="auth-error">{error}</div>}

        <label htmlFor="forgot-email">Email Address</label>
        <input
          id="forgot-email"
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Sending...' : 'Send Reset Link →'}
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

export default ForgotPassword;
