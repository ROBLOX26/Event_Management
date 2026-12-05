import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminDashboard({ events, stations, onRefresh }) {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('ACADEMIC');
  const [eventDate, setEventDate] = useState('2026-12-20T10:00');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [vipCount, setVipCount] = useState(25);
  const [vipPrice, setVipPrice] = useState(149);
  const [generalCount, setGeneralCount] = useState(100);
  const [generalPrice, setGeneralPrice] = useState(49);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadUsers = async () => {
    try {
      const list = await api.listUsers();
      setUsers(list);
    } catch {
      // Ignore if unauthorized
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const created = await api.createEvent({
        name,
        category,
        eventDate: eventDate.length === 16 ? `${eventDate}:00` : eventDate,
        venue,
        description,
        vipCount: Number(vipCount),
        vipPrice: Number(vipPrice),
        generalCount: Number(generalCount),
        generalPrice: Number(generalPrice)
      });
      setStatusMsg(
        `Created "${created.name}" and provisioned ${created.capacity} ticket rows + live venue stations.`
      );
      setName('');
      setVenue('');
      setDescription('');
      onRefresh();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteEvent = async (eventId, eventName) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      await api.deleteEvent(eventId);
      setStatusMsg(`Deleted event "${eventName}".`);
      onRefresh();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.updateUserRole(userId, newRole);
      loadUsers();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {statusMsg && <div className="alert alert-success py-2 small mb-0">{statusMsg}</div>}
      {errorMsg && <div className="alert alert-danger py-2 small mb-0">{errorMsg}</div>}

      {/* Station Crowd Flow — Slide 9 */}
      <div className="ex-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <span className="badge ex-badge-coral mb-1">Operational Control &middot; Slide 9</span>
            <h4 className="fw-bold mb-0">Live Station Crowd Flow (Fire-Code Compliance)</h4>
          </div>
          <button className="btn btn-sm btn-outline-info" onClick={onRefresh}>
            Sync Occupancy
          </button>
        </div>
        <div className="row g-3">
          {stations.map((s) => {
            const pct = s.maxCapacity > 0 ? Math.round((s.currentOccupancy / s.maxCapacity) * 100) : 0;
            const nearLimit = pct >= 90;
            return (
              <div className="col-md-6 col-lg-3" key={s.stationId}>
                <div className="p-3 rounded-3" style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148,163,184,0.2)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-semibold small text-white">{s.name}</span>
                    <span className={`badge ${nearLimit ? 'bg-danger' : 'ex-badge-blue'}`}>{pct}%</span>
                  </div>
                  <div className="small text-secondary mb-2">
                    Capacity: <strong className="text-white">{s.currentOccupancy}/{s.maxCapacity}</strong>
                  </div>
                  <div className="progress ex-progress">
                    <div
                      className={`progress-bar ${nearLimit ? 'bg-danger' : 'bg-info'}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="row g-4">
        {/* Create Event & Provision Tickets — Slide 20 Step 1 */}
        <div className="col-lg-5">
          <div className="ex-card p-4 h-100">
            <span className="badge ex-badge-blue mb-1">Genesis &middot; event:write</span>
            <h5 className="fw-bold mb-3">Create Event &amp; Provision Tickets</h5>
            <form onSubmit={handleCreateEvent} className="d-flex flex-column gap-2">
              <input
                className="form-control ex-input form-control-sm"
                placeholder="Event Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <div className="row g-2">
                <div className="col-6">
                  <select
                    className="form-select ex-select form-select-sm"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="ACADEMIC">ACADEMIC</option>
                    <option value="CULTURAL">CULTURAL</option>
                    <option value="SPORTS">SPORTS</option>
                  </select>
                </div>
                <div className="col-6">
                  <input
                    type="datetime-local"
                    className="form-control ex-input form-control-sm"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
              </div>
              <input
                className="form-control ex-input form-control-sm"
                placeholder="Venue"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
              <textarea
                className="form-control ex-input form-control-sm"
                rows={2}
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="row g-2">
                <div className="col-6">
                  <label className="small text-secondary">VIP Tickets</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control ex-input form-control-sm"
                    value={vipCount}
                    onChange={(e) => setVipCount(e.target.value)}
                  />
                </div>
                <div className="col-6">
                  <label className="small text-secondary">VIP Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control ex-input form-control-sm"
                    value={vipPrice}
                    onChange={(e) => setVipPrice(e.target.value)}
                  />
                </div>
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="small text-secondary">General Tickets</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control ex-input form-control-sm"
                    value={generalCount}
                    onChange={(e) => setGeneralCount(e.target.value)}
                  />
                </div>
                <div className="col-6">
                  <label className="small text-secondary">General Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control ex-input form-control-sm"
                    value={generalPrice}
                    onChange={(e) => setGeneralPrice(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-info text-dark fw-semibold btn-sm mt-2">
                Create Event &amp; Provision Inventory
              </button>
            </form>
          </div>
        </div>

        {/* Manage Events & RBAC Roles */}
        <div className="col-lg-7 d-flex flex-column gap-4">
          <div className="ex-card p-4">
            <h5 className="fw-bold mb-3">Managed Events ({events.length})</h5>
            <div className="table-responsive">
              <table className="table table-dark table-sm align-middle mb-0" style={{ '--bs-table-bg': 'transparent' }}>
                <thead>
                  <tr className="text-secondary small">
                    <th>Event</th>
                    <th>Sold / Cap</th>
                    <th>Checked In</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.eventId}>
                      <td>
                        <div className="fw-semibold">{ev.name}</div>
                        <div className="small text-secondary">{ev.category}</div>
                      </td>
                      <td>
                        {ev.ticketsSold} / {ev.capacity}
                      </td>
                      <td>{ev.checkedInCount}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-xs btn-sm btn-outline-danger"
                          onClick={() => handleDeleteEvent(ev.eventId, ev.name)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ex-card p-4">
            <span className="badge ex-badge-blue mb-1">RBAC &middot; user:manage</span>
            <h5 className="fw-bold mb-3">Staff &amp; Attendee Role Assignment</h5>
            <div className="table-responsive">
              <table className="table table-dark table-sm align-middle mb-0" style={{ '--bs-table-bg': 'transparent' }}>
                <thead>
                  <tr className="text-secondary small">
                    <th>Name</th>
                    <th>Email</th>
                    <th>Assigned Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.userId}>
                      <td>{u.fullName}</td>
                      <td className="small text-secondary">{u.email}</td>
                      <td>
                        <select
                          className="form-select form-select-sm ex-select"
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                        >
                          <option value="ROLE_USER">ROLE_USER</option>
                          <option value="ROLE_STAFF">ROLE_STAFF</option>
                          <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
