import React from 'react';

export default function Navbar({ activeTab, setActiveTab, auth, onOpenAuth, onLogout }) {
  const authorities = auth?.authorities || [];
  const canPurchase = authorities.includes('ticket:purchase');
  const canCheckIn = authorities.includes('checkin:write');
  const isAdmin = auth?.role === 'ROLE_ADMIN';

  return (
    <nav className="navbar navbar-expand-lg ex-navbar sticky-top py-3">
      <div className="container">
        <span
          className="navbar-brand fw-bold text-white d-flex align-items-center gap-2"
          style={{ cursor: 'pointer' }}
          onClick={() => setActiveTab('discover')}
        >
          <span
            className="d-inline-block rounded-circle"
            style={{ width: 12, height: 12, background: '#38bdf8', boxShadow: '0 0 12px #38bdf8' }}
          />
          EventXpress
        </span>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            className={`btn btn-sm ${activeTab === 'discover' ? 'btn-info text-dark fw-semibold' : 'btn-outline-light'}`}
            onClick={() => setActiveTab('discover')}
          >
            Event Discovery
          </button>

          {auth && canPurchase && (
            <button
              className={`btn btn-sm ${activeTab === 'tickets' ? 'btn-info text-dark fw-semibold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('tickets')}
            >
              My QR Tickets
            </button>
          )}

          {auth && canCheckIn && (
            <button
              className={`btn btn-sm ${activeTab === 'staff' ? 'btn-warning text-dark fw-semibold' : 'btn-outline-warning'}`}
              onClick={() => setActiveTab('staff')}
            >
              Staff Gate & Meal Ops
            </button>
          )}

          {auth && isAdmin && (
            <button
              className={`btn btn-sm ${activeTab === 'admin' ? 'btn-info text-dark fw-semibold' : 'btn-outline-info'}`}
              onClick={() => setActiveTab('admin')}
            >
              Admin Control
            </button>
          )}

          {auth ? (
            <div className="d-flex align-items-center gap-2 ms-2 ps-2 border-start border-secondary">
              <div className="text-end lh-sm">
                <div className="small fw-semibold text-white">{auth.fullName}</div>
                <span className="badge ex-badge-blue" style={{ fontSize: '0.68rem' }}>
                  {auth.role}
                </span>
              </div>
              <button className="btn btn-sm btn-outline-danger" onClick={onLogout}>
                Sign Out
              </button>
            </div>
          ) : (
            <button className="btn btn-sm btn-info text-dark fw-semibold ms-2" onClick={onOpenAuth}>
              Sign In / Register
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
