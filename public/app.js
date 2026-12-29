const $ = (id) => document.getElementById(id);

let partyConfig = null;
let countdownTimer = null;

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* Subtle floating fairy dust & twinkling stars */
function initSparkles() {
  const canvas = $('sparkle-canvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const particles = [];
  const COUNT = 34;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      vy: -0.15 - Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.45,
    });
  }

  function frame(t) {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.002 + p.phase));
      ctx.fillStyle = p.gold
        ? `rgba(218, 175, 98, ${alpha})`
        : `rgba(232, 139, 176, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* Envelope interaction */
function initEnvelope() {
  const overlay = $('envelope-overlay');
  const card = $('envelope-card');
  const main = $('invitation-main');
  const openBtn = $('open-invite-btn');

  if (sessionStorage.getItem('inviteOpened') === '1') {
    overlay.classList.add('is-hidden');
    main.removeAttribute('aria-hidden');
    return;
  }

  function openInvitation() {
    card.classList.add('is-opening');
    sessionStorage.setItem('inviteOpened', '1');
    setTimeout(() => {
      overlay.classList.add('is-hidden');
      main.removeAttribute('aria-hidden');
    }, 480);
  }

  openBtn.addEventListener('click', openInvitation);
}

/* Countdown */
function startCountdown(isoDate) {
  if (countdownTimer) clearInterval(countdownTimer);
  const target = new Date(isoDate).getTime();

  function update() {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    $('cd-days').textContent = String(days);
    $('cd-hours').textContent = String(hours).padStart(2, '0');
    $('cd-mins').textContent = String(mins).padStart(2, '0');
    $('cd-secs').textContent = String(secs).padStart(2, '0');
  }
  update();
  countdownTimer = setInterval(update, 1000);
}

function renderConfig(cfg) {
  partyConfig = cfg;
  const fullName = `${cfg.titlePrefix} ${cfg.childName}`.trim();
  document.title = `${fullName}'s 2nd Birthday Invitation`;

  $('env-child-name').textContent = fullName;
  $('hero-prefix').textContent = cfg.titlePrefix;
  $('hero-name').textContent = cfg.childName;
  $('hero-headline').textContent = cfg.headline;
  $('hero-tagline').textContent = cfg.tagline;
  $('hero-date').textContent = cfg.displayDate;
  $('hero-time').textContent = cfg.displayTime;

  $('detail-date').textContent = cfg.displayDate;
  $('detail-time').textContent = cfg.displayTime;
  $('detail-venue').textContent = cfg.venueName;
  $('detail-address').textContent = cfg.venueAddress;
  $('detail-maps-link').href = cfg.mapsUrl || '#';
  $('detail-dress').textContent = cfg.dressCode;

  $('gift-note').textContent = cfg.giftNote;
  $('host-names').textContent = cfg.hostNames;
  $('host-contact').textContent = cfg.hostContact;
  $('rsvp-deadline').textContent = cfg.rsvpDeadline;
  $('wish-child-name').textContent = cfg.childName;
  $('footer-child-name').textContent = fullName;

  const scheduleEl = $('schedule-list');
  scheduleEl.innerHTML = (cfg.schedule || [])
    .map(
      (item) => `
      <li class="timeline-item">
        <span class="timeline-dot" aria-hidden="true">&#10022;</span>
        <div class="timeline-card">
          <span class="timeline-time">${escapeHtml(item.time)}</span>
          <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
          <p class="timeline-desc">${escapeHtml(item.description)}</p>
        </div>
      </li>`
    )
    .join('');

  startCountdown(cfg.eventDateISO);
}

function renderSummary(summary) {
  const el = $('capacity-text');
  if (!el) return;
  if (summary.remainingSpots <= 0) {
    el.textContent = `All ${summary.maxGuests} royal seats are currently reserved`;
  } else {
    el.textContent = `${summary.confirmedGuests} of ${summary.maxGuests} royal seats reserved (${summary.remainingSpots} left)`;
  }
}

function renderWishes(wishes) {
  const grid = $('wishes-grid');
  if (!wishes || wishes.length === 0) {
    grid.innerHTML = '<p class="detail-secondary" style="text-align:center;grid-column:1/-1;">Be the first to leave a birthday wish above!</p>';
    return;
  }
  grid.innerHTML = wishes
    .map(
      (w) => `
      <article class="wish-card">
        <p class="wish-text">${escapeHtml(w.wish)}</p>
        <p class="wish-author">&mdash; ${escapeHtml(w.guestName)}</p>
      </article>`
    )
    .join('');
}

function initRsvpForm() {
  const form = $('rsvp-form');
  const countsWrap = $('guest-counts-wrap');
  const errorEl = $('rsvp-error');
  const submitBtn = $('rsvp-submit-btn');
  const successBox = $('rsvp-success');
  const anotherBtn = $('rsvp-another-btn');

  form.querySelectorAll('input[name="attending"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const attending = form.querySelector('input[name="attending"]:checked').value === 'true';
      countsWrap.hidden = !attending;
    });
  });

  form.querySelectorAll('.stepper-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = $(btn.dataset.target);
      const delta = Number(btn.dataset.delta);
      const next = Math.max(0, Math.min(10, Number(target.value || 0) + delta));
      target.value = String(next);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.hidden = true;

    const guestName = $('guest-name').value.trim();
    const attending = form.querySelector('input[name="attending"]:checked').value === 'true';
    const adults = Number($('adults-count').value || 0);
    const kids = Number($('kids-count').value || 0);
    const contact = $('guest-contact').value.trim();
    const dietary = $('guest-dietary').value.trim();
    const wish = $('guest-wish').value.trim();

    if (!guestName) {
      errorEl.textContent = 'Please enter your name or family name.';
      errorEl.hidden = false;
      $('guest-name').focus();
      return;
    }

    if (attending && adults + kids < 1) {
      errorEl.textContent = 'Please select at least 1 attending guest.';
      errorEl.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Royal RSVP...';

    try {
      const res = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestName, attending, adults, kids, contact, dietary, wish }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save your RSVP.');
      }

      renderSummary(data.summary);
      if (wish) {
        const wRes = await fetch('/api/wishes');
        const wData = await wRes.json();
        renderWishes(wData.wishes);
      }

      form.hidden = true;
      successBox.hidden = false;
      const total = adults + kids;
      $('success-title').textContent = attending
        ? `See You in the Royal Garden, ${guestName}!`
        : `Thank You for Letting Us Know, ${guestName}`;
      $('success-message').textContent = attending
        ? `We've reserved ${total} ${total === 1 ? 'seat' : 'seats'} (${adults} adult${adults === 1 ? '' : 's'}, ${kids} kid${kids === 1 ? '' : 's'}) for ${partyConfig?.titlePrefix || 'Princess'} ${partyConfig?.childName || ''}'s 2nd birthday.`
        : `We'll miss you at the party, and we're so grateful for your warm thoughts!`;
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Royal RSVP';
    }
  });

  anotherBtn.addEventListener('click', () => {
    form.reset();
    $('adults-count').value = '2';
    $('kids-count').value = '1';
    countsWrap.hidden = false;
    successBox.hidden = true;
    form.hidden = false;
  });
}

async function bootstrap() {
  initSparkles();
  initEnvelope();
  initRsvpForm();

  try {
    const [cfgRes, sumRes, wishRes] = await Promise.all([
      fetch('/api/config'),
      fetch('/api/rsvps/summary'),
      fetch('/api/wishes'),
    ]);
    const [cfg, summary, wishData] = await Promise.all([
      cfgRes.json(),
      sumRes.json(),
      wishRes.json(),
    ]);
    renderConfig(cfg);
    renderSummary(summary);
    renderWishes(wishData.wishes);
  } catch (err) {
    console.error('Failed to load invitation data:', err);
  }
}

bootstrap();
