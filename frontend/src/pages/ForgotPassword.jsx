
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
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>StockFlow</h1>
        <p>Forgot your password?</p>
        <p>Enter your registered email to receive a reset link.</p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="auth-error">{error}</div>}

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>

        <p>
          Remember your password? <Link to="/login">Sign In</Link>
        </p>
      </form>
    </div>
  );
}

export default ForgotPassword;
