import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function UserDashboard({ tickets, onRefresh }) {
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <span className="badge ex-badge-blue mb-1">Attendee Hub &middot; Slide 5 &amp; 20</span>
          <h3 className="fw-bold mb-0">My Digital QR Passes &amp; Payment History</h3>
        </div>
        <button className="btn btn-sm btn-outline-info" onClick={onRefresh}>
          Refresh Passes
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="ex-card p-5 text-center text-secondary">
          You have not booked any event tickets yet. Head to Event Discovery to reserve your seat.
        </div>
      ) : (
        <div className="row g-4">
          {tickets.map((t) => (
            <div className="col-lg-6" key={t.ticketId}>
              <div className="ex-ticket-stub p-4 h-100">
                <div className="row g-3 align-items-center">
                  <div className="col-sm-5 text-center">
                    <div className="bg-white p-3 rounded-3 d-inline-block">
                      <QRCodeSVG value={t.qrPayload || t.ticketCode} size={140} />
                    </div>
                    <div className="mt-2 small fw-mono text-info">{t.ticketCode}</div>
                  </div>
                  <div className="col-sm-7">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className={`badge ${t.availability ? 'bg-success' : 'bg-secondary'}`}>
                        {t.availability ? 'VALID FOR ENTRY' : 'CHECKED IN'}
                      </span>
                      <span className="badge ex-badge-coral">{t.ticketType}</span>
                    </div>
                    <h5 className="fw-bold text-white mb-1">{t.eventName}</h5>
                    <div className="small text-secondary mb-3">
                      {t.venue} &middot; {new Date(t.eventDate).toLocaleString()}
                    </div>

                    <div className="border-top border-secondary pt-2 small">
                      <div className="d-flex justify-content-between">
                        <span className="text-secondary">Attendee</span>
                        <span className="text-white fw-semibold">{t.attendeeName}</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span className="text-secondary">Payment Confirmed</span>
                        <span className="text-success fw-semibold">
                          ${Number(t.price).toFixed(2)} ({t.paymentMethod})
                        </span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span className="text-secondary">Transaction ID</span>
                        <span className="text-info">{t.transactionRef}</span>
                      </div>
                      {t.checkedInAt && (
                        <div className="d-flex justify-content-between mt-1">
                          <span className="text-secondary">Checked In At</span>
                          <span className="text-warning">{new Date(t.checkedInAt).toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-light w-100"
                        onClick={() => navigator.clipboard?.writeText(t.qrPayload || t.ticketCode)}
                      >
                        Copy Signed QR Payload (for Staff Scan Test)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
