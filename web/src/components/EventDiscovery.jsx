import React, { useState } from 'react';
import { api } from '../api';

const CATEGORIES = ['ALL', 'ACADEMIC', 'CULTURAL', 'SPORTS'];

export default function EventDiscovery({
  events,
  category,
  setCategory,
  searchQuery,
  setSearchQuery,
  auth,
  onRequireAuth,
  onTicketPurchased
}) {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketType, setTicketType] = useState('GENERAL_ADMISSION');
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const openBooking = (event) => {
    if (!auth) {
      onRequireAuth();
      return;
    }
    setSelectedEvent(event);
    setTicketType(event.generalAvailable > 0 ? 'GENERAL_ADMISSION' : 'VIP');
    setAttendeeName(auth.fullName || '');
    setAttendeeEmail(auth.email || '');
    setError('');
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const pass = await api.purchaseTicket({
        eventId: selectedEvent.eventId,
        ticketType,
        attendeeName,
        attendeeEmail,
        paymentMethod
      });
      setSelectedEvent(null);
      onTicketPurchased(pass);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="ex-card p-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-lg-6">
            <span className="badge ex-badge-blue mb-2">Web Portal &middot; Attendee Journey</span>
            <h2 className="fw-bold mb-1">Discover &amp; Book Live Events</h2>
            <p className="text-secondary mb-0 small">
              Atomic ACID ticket booking with row-level locking and cryptographically signed QR passes.
            </p>
          </div>
          <div className="col-lg-6">
            <div className="d-flex flex-column flex-sm-row gap-2 justify-content-lg-end">
              <input
                type="search"
                className="form-control ex-input"
                placeholder="Search events, venues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="d-flex flex-wrap gap-2 mt-2 justify-content-lg-end">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`btn btn-sm ${
                    category === cat ? 'btn-info text-dark fw-semibold' : 'btn-outline-secondary text-light'
                  }`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {events.map((event) => {
          const totalAvailable = event.vipAvailable + event.generalAvailable;
          return (
            <div className="col-md-6 col-lg-4" key={event.eventId}>
              <div className="ex-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge ex-badge-blue">{event.category}</span>
                    <span className="small text-secondary">
                      {new Date(event.eventDate).toLocaleDateString()}
                    </span>
                  </div>
                  <h5 className="fw-bold text-white mb-2">{event.name}</h5>
                  <div className="small text-info mb-2">{event.venue}</div>
                  <p className="small text-secondary mb-3">{event.description}</p>
                </div>

                <div>
                  <div className="d-flex justify-content-between small border-top border-secondary pt-3 mb-3">
                    <div>
                      <div className="text-secondary">VIP Pass</div>
                      <div className="fw-semibold text-warning">
                        ${Number(event.vipPrice).toFixed(2)} ({event.vipAvailable} left)
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-secondary">General</div>
                      <div className="fw-semibold text-info">
                        ${Number(event.generalPrice).toFixed(2)} ({event.generalAvailable} left)
                      </div>
                    </div>
                  </div>

                  <button
                    className="btn btn-info text-dark fw-semibold w-100"
                    disabled={totalAvailable === 0}
                    onClick={() => openBooking(event)}
                  >
                    {totalAvailable === 0 ? 'Sold Out' : 'Select Ticket & Checkout'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {events.length === 0 && (
          <div className="col-12">
            <div className="ex-card p-5 text-center text-secondary">
              No matching events found for your filter.
            </div>
          </div>
        )}
      </div>

      {selectedEvent && (
        <div className="modal d-block" style={{ background: 'rgba(2, 6, 23, 0.8)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content ex-card text-light p-2">
              <div className="modal-header border-secondary">
                <div>
                  <h5 className="modal-title fw-bold mb-0">{selectedEvent.name}</h5>
                  <div className="small text-secondary">{selectedEvent.venue}</div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedEvent(null)}
                />
              </div>
              <form onSubmit={handleCheckout}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}

                  <div className="mb-3">
                    <label className="form-label small">Ticket Tier</label>
                    <select
                      className="form-select ex-select"
                      value={ticketType}
                      onChange={(e) => setTicketType(e.target.value)}
                    >
                      <option value="GENERAL_ADMISSION" disabled={selectedEvent.generalAvailable === 0}>
                        General Admission — ${Number(selectedEvent.generalPrice).toFixed(2)} (
                        {selectedEvent.generalAvailable} available)
                      </option>
                      <option value="VIP" disabled={selectedEvent.vipAvailable === 0}>
                        VIP — ${Number(selectedEvent.vipPrice).toFixed(2)} ({selectedEvent.vipAvailable} available)
                      </option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small">Attendee Name</label>
                    <input
                      className="form-control ex-input"
                      required
                      value={attendeeName}
                      onChange={(e) => setAttendeeName(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small">Attendee Email</label>
                    <input
                      type="email"
                      className="form-control ex-input"
                      required
                      value={attendeeEmail}
                      onChange={(e) => setAttendeeEmail(e.target.value)}
                    />
                  </div>

                  <div className="mb-2">
                    <label className="form-label small">Payment Method</label>
                    <select
                      className="form-select ex-select"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="CARD">Credit / Debit Card</option>
                      <option value="UPI">UPI Instant Pay</option>
                      <option value="NET_BANKING">Net Banking</option>
                    </select>
                  </div>
                </div>

                <div className="modal-footer border-secondary">
                  <button
                    type="button"
                    className="btn btn-outline-secondary text-light"
                    onClick={() => setSelectedEvent(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-info text-dark fw-semibold" disabled={submitting}>
                    {submitting ? 'Locking Seat & Paying...' : 'Confirm Payment & Generate QR'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
