'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { RsvpEntry, RsvpSummary } from '@/lib/store';

export default function HostDashboardPage() {
  const [pinInput, setPinInput] = useState('');
  const [activePin, setActivePin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [summary, setSummary] = useState<RsvpSummary | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);

  const loadDashboard = useCallback(async (pin: string) => {
    const res = await fetch('/api/host/rsvps', {
      headers: { 'x-host-pin': pin },
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unauthorized');
    }
    setActivePin(pin);
    sessionStorage.setItem('hostPin', pin);
    setSummary(data.summary);
    setRsvps(data.rsvps);
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem('hostPin');
    if (saved) {
      loadDashboard(saved).catch(() => sessionStorage.removeItem('hostPin'));
    }
  }, [loadDashboard]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await loadDashboard(pinInput.trim());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid host passcode.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this RSVP entry?')) return;
    await fetch(`/api/host/rsvps/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-host-pin': activePin },
    });
    await loadDashboard(activePin);
  };

  const pct = summary
    ? Math.min(100, Math.round((summary.confirmedGuests / (summary.maxGuests || 100)) * 100))
    : 0;

  return (
    <div className="host-wrap">
      <div className="host-top">
        <h1>Host RSVP Dashboard</h1>
        <div className="hero-actions" style={{ margin: 0 }}>
          <Link href="/" className="btn btn-secondary">
            &larr; Back to Invitation
          </Link>
          {activePin && (
            <a
              href={`/api/host/export.csv?pin=${encodeURIComponent(activePin)}`}
              className="btn btn-primary"
            >
              Export CSV
            </a>
          )}
        </div>
      </div>

      {!summary ? (
        <div className="auth-card">
          <h2 className="section-title" style={{ fontSize: '1.75rem', marginBottom: '8px' }}>
            Enter Host Passcode
          </h2>
          <p className="detail-secondary" style={{ marginBottom: '18px' }}>
            Default passcode in <code>party-config.json</code> is <strong>princess2</strong>.
          </p>
          <form className="rsvp-form" onSubmit={handleUnlock}>
            <div className="form-group">
              <input
                type="password"
                placeholder="Host passcode"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
              />
            </div>
            {errorMsg && (
              <p className="form-error" role="alert">
                {errorMsg}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-full">
              Unlock Guest List
            </button>
          </form>
        </div>
      ) : (
        <div className="dash-card">
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-num">
                {summary.confirmedGuests} / {summary.maxGuests}
              </span>
              <span className="stat-lbl">Confirmed Guests</span>
            </div>
            <div className="stat-box">
              <span className="stat-num">{summary.confirmedAdults}</span>
              <span className="stat-lbl">Adults</span>
            </div>
            <div className="stat-box">
              <span className="stat-num">{summary.confirmedKids}</span>
              <span className="stat-lbl">Kids</span>
            </div>
            <div className="stat-box">
              <span className="stat-num">{summary.declinedResponses}</span>
              <span className="stat-lbl">Declined</span>
            </div>
          </div>

          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>

          <div className="table-scroll">
            <table className="rsvp-table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Status</th>
                  <th>Party Size</th>
                  <th>Contact</th>
                  <th>Dietary / Notes</th>
                  <th>Wish</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rsvps.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                      No RSVPs yet.
                    </td>
                  </tr>
                ) : (
                  rsvps.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.guestName}</strong>
                      </td>
                      <td>
                        <span className={`badge ${r.attending ? 'badge-yes' : 'badge-no'}`}>
                          {r.attending ? 'Attending' : 'Declined'}
                        </span>
                      </td>
                      <td>
                        {r.attending ? `${r.adults + r.kids} (${r.adults}A / ${r.kids}K)` : '—'}
                      </td>
                      <td>{r.contact || '—'}</td>
                      <td>{r.dietary || '—'}</td>
                      <td>{r.wish || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="del-btn"
                          onClick={() => handleDelete(r.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
