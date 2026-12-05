import React, { useState } from 'react';
import { api } from '../api';

export default function AuthModal({ show, onClose, onSuccess }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('attendee@eventxpress.io');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!show) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ fullName, email, password });
      onSuccess(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="modal d-block" style={{ background: 'rgba(2, 6, 23, 0.78)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content ex-card text-light p-2">
          <div className="modal-header border-secondary">
            <h5 className="modal-title fw-bold">
              {mode === 'login' ? 'Sign In to EventXpress' : 'Create Attendee Account'}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <div className="small text-info mb-2">Quick-fill RBAC Demo Accounts (password: password123):</div>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-xs btn-sm btn-outline-info"
                    onClick={() => quickFill('attendee@eventxpress.io')}
                  >
                    Attendee (ROLE_USER)
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs btn-sm btn-outline-warning"
                    onClick={() => quickFill('staff@eventxpress.io')}
                  >
                    Staff (ROLE_STAFF)
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs btn-sm btn-outline-danger"
                    onClick={() => quickFill('admin@eventxpress.io')}
                  >
                    Admin (ROLE_ADMIN)
                  </button>
                </div>
              </div>

              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              {mode === 'register' && (
                <div className="mb-3">
                  <label className="form-label small">Full Name</label>
                  <input
                    className="form-control ex-input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small">Email Address</label>
                <input
                  type="email"
                  className="form-control ex-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="mb-2">
                <label className="form-label small">Password</label>
                <input
                  type="password"
                  className="form-control ex-input"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer border-secondary d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-link text-info p-0 text-decoration-none small"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              >
                {mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign In'}
              </button>
              <button type="submit" className="btn btn-info text-dark fw-semibold" disabled={loading}>
                {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Register'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
