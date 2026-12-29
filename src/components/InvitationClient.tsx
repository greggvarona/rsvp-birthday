'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { PublicPartyConfig } from '@/lib/config';
import type { RsvpSummary, WishItem } from '@/lib/store';
import { FloatingPetals } from './FloatingPetals';
import {
  EnchantedFairy,
  FloralCastleDivider,
  FloralCornerSprig,
  PrincessTiaraWithFlorals,
  WaxSealCrownIcon,
} from './FloralArtwork';

interface Props {
  config: PublicPartyConfig;
  initialSummary: RsvpSummary;
  initialWishes: WishItem[];
}

export function InvitationClient({ config, initialSummary, initialWishes }: Props) {
  const [envelopeHidden, setEnvelopeHidden] = useState(false);
  const [envelopeOpening, setEnvelopeOpening] = useState(false);

  const [countdown, setCountdown] = useState({ days: '--', hours: '--', mins: '--', secs: '--' });

  const [summary, setSummary] = useState<RsvpSummary>(initialSummary);
  const [wishes, setWishes] = useState<WishItem[]>(initialWishes);

  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(1);
  const [contact, setContact] = useState('');
  const [dietary, setDietary] = useState('');
  const [wish, setWish] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState<{
    guestName: string;
    attending: boolean;
    adults: number;
    kids: number;
  } | null>(null);

  const fullName = `${config.titlePrefix} ${config.childName}`.trim();

  useEffect(() => {
    if (sessionStorage.getItem('inviteOpened') === '1') {
      setEnvelopeHidden(true);
    }
  }, []);

  useEffect(() => {
    const target = new Date(config.eventDateISO).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(days),
        hours: String(hours).padStart(2, '0'),
        mins: String(mins).padStart(2, '0'),
        secs: String(secs).padStart(2, '0'),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [config.eventDateISO]);

  const handleOpenEnvelope = () => {
    setEnvelopeOpening(true);
    sessionStorage.setItem('inviteOpened', '1');
    setTimeout(() => {
      setEnvelopeHidden(true);
    }, 480);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = guestName.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter your name or family name.');
      return;
    }
    if (attending && adults + kids < 1) {
      setErrorMsg('Please select at least 1 attending guest.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: trimmedName,
          attending,
          adults,
          kids,
          contact: contact.trim(),
          dietary: dietary.trim(),
          wish: wish.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save your RSVP.');
      }

      setSummary(data.summary);
      if (wish.trim()) {
        const wRes = await fetch('/api/wishes');
        const wData = await wRes.json();
        if (wRes.ok && Array.isArray(wData.wishes)) {
          setWishes(wData.wishes);
        }
      }

      setSubmittedInfo({ guestName: trimmedName, attending, adults, kids });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save your RSVP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setGuestName('');
    setAttending(true);
    setAdults(2);
    setKids(1);
    setContact('');
    setDietary('');
    setWish('');
    setErrorMsg('');
    setSubmittedInfo(null);
  };

  return (
    <>
      <FloatingPetals />

      {/* Envelope Reveal */}
      <div
        className={`envelope-overlay${envelopeHidden ? ' is-hidden' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Birthday Invitation Envelope"
      >
        <div className="envelope-stage">
          <div className={`envelope-card${envelopeOpening ? ' is-opening' : ''}`}>
            <div className="envelope-flap" />
            <div className="envelope-body">
              <p className="envelope-kicker">A Royal Floral Invitation</p>
              <h1 className="envelope-name">{fullName}</h1>
              <p className="envelope-sub">{config.headline}!</p>
              <button
                type="button"
                className="wax-seal-btn"
                onClick={handleOpenEnvelope}
                aria-label="Open Invitation"
              >
                <span className="wax-seal-ring">
                  <WaxSealCrownIcon />
                </span>
                <span className="wax-seal-label">Tap to Open</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Invitation */}
      <main className="invitation-main" aria-hidden={!envelopeHidden}>
        {/* Hero Card: First Version's Castle + Tiara + Fairy, Styled with Dusty Pink / Beige / White Florals */}
        <section className="hero-section">
          <div className="hero-card">
            <FloralCornerSprig side="left" />
            <FloralCornerSprig side="right" />

            <div className="hero-ornament-top">
              <PrincessTiaraWithFlorals />
            </div>

            <p className="hero-eyebrow">You Are Royally Invited To Celebrate</p>

            <div className="hero-title-wrap">
              <h1 className="hero-title">
                <span className="title-prefix">{config.titlePrefix}</span>
                <span className="title-name">{config.childName}</span>
              </h1>
              <EnchantedFairy />
            </div>

            <p className="hero-script">{config.headline}!</p>
            <p className="hero-tagline">{config.tagline}</p>

            <div className="hero-date-pill">
              <span>{config.displayDate}</span>
              <span className="dot-sep" aria-hidden="true">
                &bull;
              </span>
              <span>{config.displayTime}</span>
            </div>

            <div className="countdown" aria-label="Countdown to the party">
              <div className="countdown-box">
                <span className="countdown-num">{countdown.days}</span>
                <span className="countdown-label">Days</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-num">{countdown.hours}</span>
                <span className="countdown-label">Hours</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-num">{countdown.mins}</span>
                <span className="countdown-label">Mins</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-num">{countdown.secs}</span>
                <span className="countdown-label">Secs</span>
              </div>
            </div>

            <div className="hero-actions">
              <a href="#rsvp-section" className="btn btn-primary">
                RSVP Now
              </a>
              <a href="/api/calendar.ics" className="btn btn-secondary" download>
                Save the Date
              </a>
            </div>

            <FloralCastleDivider />
          </div>
        </section>

        {/* Details */}
        <section className="section" id="details-section">
          <div className="section-header">
            <span className="section-kicker">The Royal Details</span>
            <h2 className="section-title">When, Where &amp; What to Wear</h2>
          </div>

          <div className="details-grid">
            <article className="detail-card">
              <div className="detail-icon" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <rect x="5" y="8" width="26" height="22" rx="5" stroke="currentColor" strokeWidth="2" />
                  <path d="M5 14H31" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 5V10M24 5V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path
                    d="M18 19L19.4 21.8L22.5 22.2L20.2 24.4L20.8 27.5L18 26L15.2 27.5L15.8 24.4L13.5 22.2L16.6 21.8L18 19Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <h3>Date &amp; Time</h3>
              <p className="detail-primary">{config.displayDate}</p>
              <p className="detail-secondary">{config.displayTime}</p>
            </article>

            <article className="detail-card">
              <div className="detail-icon" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <path
                    d="M18 31C18 31 28 22.6 28 14.5C28 9 23.5 4.5 18 4.5C12.5 4.5 8 9 8 14.5C8 22.6 18 31 18 31Z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle cx="18" cy="14.5" r="3.8" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
              <h3>Enchanted Venue</h3>
              <p className="detail-primary">{config.venueName}</p>
              <p className="detail-secondary">{config.venueAddress}</p>
              <a
                className="text-link"
                href={config.mapsUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Maps &rarr;
              </a>
            </article>

            <article className="detail-card">
              <div className="detail-icon" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <circle cx="18" cy="14" r="4.5" stroke="currentColor" strokeWidth="1.9" />
                  <circle cx="12.5" cy="17.5" r="4" stroke="currentColor" strokeWidth="1.7" />
                  <circle cx="23.5" cy="17.5" r="4" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M18 22V30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M18 26C15 26 13 24.5 12 23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <h3>Dress Code</h3>
              <p className="detail-primary">Dusty Pink, Beige &amp; Florals</p>
              <p className="detail-secondary">{config.dressCode}</p>
              <div
                className="palette-swatches"
                aria-label="Theme colors: dusty pink, warm beige, ivory white, garden sage"
              >
                <span className="swatch" style={{ background: '#D59DAB' }} title="Dusty Pink" />
                <span className="swatch" style={{ background: '#E6D8C7' }} title="Warm Beige" />
                <span className="swatch" style={{ background: '#FFFDF9' }} title="Ivory White" />
                <span className="swatch" style={{ background: '#A3B198' }} title="Garden Sage" />
              </div>
            </article>
          </div>
        </section>

        {/* Schedule */}
        <section className="section" id="schedule-section">
          <div className="section-header">
            <span className="section-kicker">A Magical Afternoon</span>
            <h2 className="section-title">Enchanted Schedule</h2>
          </div>
          <ol className="timeline">
            {config.schedule.map((item) => (
              <li className="timeline-item" key={`${item.time}-${item.title}`}>
                <span className="timeline-dot" aria-hidden="true">
                  &#10047;
                </span>
                <div className="timeline-card">
                  <span className="timeline-time">{item.time}</span>
                  <h3 className="timeline-title">{item.title}</h3>
                  <p className="timeline-desc">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Gifts & Host Note */}
        <section className="section">
          <div className="note-card">
            <span className="section-kicker">A Sweet Note</span>
            <h2 className="note-title">Gifts &amp; Little Details</h2>
            <p className="note-text">{config.giftNote}</p>
            <p className="note-contact">
              Questions? Reach out to <strong>{config.hostNames}</strong> at {config.hostContact}.
            </p>
          </div>
        </section>

        {/* RSVP */}
        <section className="section" id="rsvp-section">
          <div className="rsvp-card">
            <div className="section-header">
              <span className="section-kicker">Kindly Reply By {config.rsvpDeadline}</span>
              <h2 className="section-title">RSVP to the Royal Garden</h2>
              <div className="capacity-pill" aria-live="polite">
                <span className="capacity-dot" />
                <span>
                  {summary.remainingSpots <= 0
                    ? `All ${summary.maxGuests} royal seats are currently reserved`
                    : `${summary.confirmedGuests} of ${summary.maxGuests} royal seats reserved (${summary.remainingSpots} left)`}
                </span>
              </div>
            </div>

            {submittedInfo ? (
              <div className="rsvp-success">
                <div className="success-badge" aria-hidden="true">
                  <svg viewBox="0 0 48 48" fill="none">
                    <circle cx="24" cy="24" r="22" fill="#F3E1E6" stroke="#C89B54" strokeWidth="2" />
                    <path
                      d="M15 24.5L21 30.5L33 18.5"
                      stroke="#9C5D6E"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3>
                  {submittedInfo.attending
                    ? `See You in the Royal Garden, ${submittedInfo.guestName}!`
                    : `Thank You for Letting Us Know, ${submittedInfo.guestName}`}
                </h3>
                <p>
                  {submittedInfo.attending
                    ? `We've reserved ${submittedInfo.adults + submittedInfo.kids} ${
                        submittedInfo.adults + submittedInfo.kids === 1 ? 'seat' : 'seats'
                      } (${submittedInfo.adults} adult${submittedInfo.adults === 1 ? '' : 's'}, ${
                        submittedInfo.kids
                      } kid${submittedInfo.kids === 1 ? '' : 's'}) for ${fullName}'s ${
                        config.age
                      }nd birthday.`
                    : "We'll miss you at the party, and we're so grateful for your warm thoughts!"}
                </p>
                <div className="hero-actions">
                  <a href="/api/calendar.ics" className="btn btn-secondary" download>
                    Add to Calendar
                  </a>
                  <button type="button" className="btn btn-ghost" onClick={handleResetForm}>
                    Submit Another RSVP
                  </button>
                </div>
              </div>
            ) : (
              <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="guest-name">
                    Your Name / Family Name <span className="req">*</span>
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Tita Maria & Family"
                    autoComplete="name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>

                <fieldset className="form-group">
                  <legend>
                    Will you join the celebration? <span className="req">*</span>
                  </legend>
                  <div className="attendance-options">
                    <label className="attendance-option">
                      <input
                        type="radio"
                        name="attending"
                        checked={attending}
                        onChange={() => setAttending(true)}
                      />
                      <span className="attendance-box">
                        <span className="attendance-title">Joyfully Accepts</span>
                        <span className="attendance-sub">We&apos;ll be there with fairy dust!</span>
                      </span>
                    </label>
                    <label className="attendance-option">
                      <input
                        type="radio"
                        name="attending"
                        checked={!attending}
                        onChange={() => setAttending(false)}
                      />
                      <span className="attendance-box">
                        <span className="attendance-title">Regretfully Declines</span>
                        <span className="attendance-sub">Sending sweet wishes from afar</span>
                      </span>
                    </label>
                  </div>
                </fieldset>

                {attending && (
                  <div className="counts-grid">
                    <div className="stepper-field">
                      <label>Adults</label>
                      <div className="stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Decrease adults"
                          onClick={() => setAdults((v) => Math.max(0, v - 1))}
                        >
                          &minus;
                        </button>
                        <span className="stepper-val">{adults}</span>
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Increase adults"
                          onClick={() => setAdults((v) => Math.min(10, v + 1))}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="stepper-field">
                      <label>Little Guests (Kids)</label>
                      <div className="stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Decrease kids"
                          onClick={() => setKids((v) => Math.max(0, v - 1))}
                        >
                          &minus;
                        </button>
                        <span className="stepper-val">{kids}</span>
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Increase kids"
                          onClick={() => setKids((v) => Math.min(10, v + 1))}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="guest-contact">
                      Phone or Email <span className="opt">(optional)</span>
                    </label>
                    <input
                      id="guest-contact"
                      type="text"
                      maxLength={120}
                      placeholder="For party updates or directions"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="guest-dietary">
                      Allergies / Dietary Notes <span className="opt">(optional)</span>
                    </label>
                    <input
                      id="guest-dietary"
                      type="text"
                      maxLength={200}
                      placeholder="e.g. Nut allergy, vegetarian"
                      value={dietary}
                      onChange={(e) => setDietary(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="guest-wish">
                    Leave a Fairy Wish for {config.childName} <span className="opt">(optional)</span>
                  </label>
                  <textarea
                    id="guest-wish"
                    rows={3}
                    maxLength={400}
                    placeholder="Write a sweet 2nd birthday wish for the Fairy Wishes Wall..."
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                  />
                </div>

                {errorMsg && (
                  <p className="form-error" role="alert">
                    {errorMsg}
                  </p>
                )}

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? 'Sending Royal RSVP...' : 'Send Royal RSVP'}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Wishes Wall */}
        <section className="section" id="wishes-section">
          <div className="section-header">
            <span className="section-kicker">Sprinkled With Love</span>
            <h2 className="section-title">Fairy Wishes Wall</h2>
          </div>
          <div className="wishes-grid">
            {wishes.length === 0 ? (
              <p className="detail-secondary" style={{ textAlign: 'center', gridColumn: '1 / -1' }}>
                Be the first to leave a birthday wish above!
              </p>
            ) : (
              wishes.map((w) => (
                <article className="wish-card" key={w.id}>
                  <p className="wish-text">{w.wish}</p>
                  <p className="wish-author">&mdash; {w.guestName}</p>
                </article>
              ))
            )}
          </div>
        </section>

        <footer className="site-footer">
          <p>
            Made with fairy dust &amp; blooms for {fullName}&apos;s {config.age}nd Birthday
          </p>
          <Link href="/host" className="host-link">
            Host RSVP Dashboard
          </Link>
        </footer>
      </main>
    </>
  );
}
