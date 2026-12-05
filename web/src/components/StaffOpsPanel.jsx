import React, { useState } from 'react';
import { api } from '../api';

export default function StaffOpsPanel({ stations, onRefresh }) {
  const [qrPayload, setQrPayload] = useState('');
  const [stationId, setStationId] = useState(stations[0]?.stationId || '');
  const [claimType, setClaimType] = useState('MEAL');
  const [result, setResult] = useState(null);

  const handleGateScan = async (e) => {
    e.preventDefault();
    try {
      const data = await api.scanCheckIn({
        qrPayload,
        stationId: stationId ? Number(stationId) : null
      });
      setResult({ ok: data.accessGranted, title: data.status, detail: data.message, extra: data });
      onRefresh();
    } catch (err) {
      const data = err.data;
      setResult({
        ok: false,
        title: data?.status || 'DENIED',
        detail: data?.message || err.message,
        extra: data
      });
    }
  };

  const handleMealClaim = async () => {
    if (!stationId) return;
    try {
      const data = await api.claimMeal({
        qrPayload,
        stationId: Number(stationId),
        claimType
      });
      setResult({ ok: data.valid, title: data.status, detail: data.message, extra: data });
      onRefresh();
    } catch (err) {
      const data = err.data;
      setResult({
        ok: false,
        title: data?.status || 'BLOCKED',
        detail: data?.message || err.message,
        extra: data
      });
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-6">
        <div className="ex-card p-4">
          <span className="badge ex-badge-coral mb-2">Staff Operations &middot; Slides 8 &amp; 9</span>
          <h4 className="fw-bold mb-2">Venue Check-In &amp; Meal Double-Dip Guard</h4>
          <p className="small text-secondary mb-3">
            Paste a signed QR payload (e.g. from My QR Tickets) or Ticket Code (`VIP-1-0001`) to test
            real-time gate validation and meal punch-card blocking.
          </p>

          <form onSubmit={handleGateScan} className="d-flex flex-column gap-3">
            <div>
              <label className="form-label small">QR Payload or Ticket Code</label>
              <input
                className="form-control ex-input"
                required
                placeholder="EX|VIP-1-0001|1|... or VIP-1-0001"
                value={qrPayload}
                onChange={(e) => setQrPayload(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label small">Venue Station</label>
              <select
                className="form-select ex-select"
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
              >
                {stations.map((s) => (
                  <option key={s.stationId} value={s.stationId}>
                    {s.name} ({s.currentOccupancy}/{s.maxCapacity})
                  </option>
                ))}
              </select>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-info text-dark fw-semibold flex-grow-1">
                1. Scan Gate Entry (checkin:write)
              </button>
            </div>

            <div className="border-top border-secondary pt-3 d-flex gap-2 align-items-center">
              <select
                className="form-select ex-select w-auto"
                value={claimType}
                onChange={(e) => setClaimType(e.target.value)}
              >
                <option value="MEAL">MEAL</option>
                <option value="ACTIVITY">ACTIVITY</option>
              </select>
              <button
                type="button"
                className="btn btn-warning text-dark fw-semibold flex-grow-1"
                onClick={handleMealClaim}
              >
                2. Punch Meal / Activity (meal:update)
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="col-lg-6">
        <div className="ex-card p-4 h-100">
          <h5 className="fw-bold mb-3">Validation Response</h5>
          {result ? (
            <div className={`alert ${result.ok ? 'alert-success' : 'alert-danger'}`}>
              <h6 className="fw-bold mb-1">{result.title}</h6>
              <p className="mb-2 small">{result.detail}</p>
              {result.extra && (
                <pre className="small mb-0 p-2 rounded bg-dark text-info" style={{ overflowX: 'auto' }}>
                  {JSON.stringify(result.extra, null, 2)}
                </pre>
              )}
            </div>
          ) : (
            <div className="text-secondary small">
              Awaiting QR scan or punch-card check. First gate scan flips Availability to{' '}
              <code>false</code>; second scan is blocked as duplicate.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
