import { useEffect, useRef, useState } from 'react';

const TARGET_DATE = new Date('2026-12-24T13:45:00+05:30').getTime();

const CEREMONIES = [
  {
    badge: 'Ceremony I',
    title: 'Nikah',
    description:
      'With the blessings of our beloved parents, join us for the sacred Nikah ceremony of Noaman & Aayesha.',
    date: 'Thursday, 24 December 2026',
    time: '1:45 PM (After Namaz-e-Zohar)',
    venue: 'Markaz Badi Masjid',
    mapUrl: 'https://maps.app.goo.gl/jwDjPF82WgUSgmZDA?g_st=ic',
  },
  {
    badge: 'Ceremony II',
    title: 'Dawat-e-Valima',
    description:
      'Together with our families, we joyfully invite you to celebrate the Valima reception of Noaman & Aayesha.',
    date: 'Thursday, 24 December 2026',
    time: '9:00 PM Onwards',
    venue: 'Morbi Tankara Meman Hall',
    mapUrl: 'https://maps.app.goo.gl/bNposMBy8uUyCjmh6?g_st=ic',
  },
];

const SCHEDULE = [
  {
    time: '01:45 PM',
    event: 'Nikah — Noaman & Aayesha',
    venue: 'After Namaz-e-Zohar • Markaz Badi Masjid',
  },
  {
    time: '09:00 PM',
    event: 'Dawat-e-Valima — Noaman & Aayesha',
    venue: '9:00 PM Onwards • Morbi Tankara Meman Hall',
  },
];

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function App() {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [overlayHidden, setOverlayHidden] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });

  const audioRef = useRef(null);

  useEffect(() => {
    const updateCountdown = () => {
      const diff = Math.max(0, TARGET_DATE - Date.now());
      setTimeLeft({
        days: pad(Math.floor(diff / 86400000)),
        hours: pad(Math.floor((diff % 86400000) / 3600000)),
        minutes: pad(Math.floor((diff % 3600000) / 60000)),
        seconds: pad(Math.floor((diff % 60000) / 1000)),
      });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const tryPlayAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => setIsPlaying(true)).catch(() => {
        // Ignore if nasheed.mp3 is missing or blocked
      });
    }
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      tryPlayAudio();
    }
  };

  const handleOpenEnvelope = () => {
    setEnvelopeOpen(true);
    tryPlayAudio(); // Works on iOS Safari because it runs inside a tap event
    setTimeout(() => setOverlayHidden(true), 1200);
  };

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setEnvelopeOpen(false);
    setOverlayHidden(false);
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  };

  const handleCopy = (url) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast('Location link copied!'))
        .catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  };

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Location link copied!');
    } catch {
      showToast('Could not copy link');
    }
    document.body.removeChild(ta);
  };

  return (
    <>
      <audio ref={audioRef} loop preload="auto" playsInline>
        <source src="/nasheed.mp3" type="audio/mpeg" />
      </audio>

      <button
        className={`music-btn ${isPlaying ? 'playing' : ''}`}
        onClick={toggleAudio}
        aria-label="Toggle Nasheed"
        title="Play / Pause Nasheed"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      </button>

      {/* Envelope Reveal Overlay */}
      <div className={`envelope-overlay ${overlayHidden ? 'hidden' : ''}`}>
        <div
          className={`envelope-container ${envelopeOpen ? 'open' : ''}`}
          onClick={handleOpenEnvelope}
          role="button"
          tabIndex={0}
          aria-label="Open Wedding Invitation"
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpenEnvelope()}
        >
          <div className="envelope-back" />
          <div className="envelope-card-preview">
            <div className="mini-bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</div>
            <div className="mini-names">Noaman &amp; Aayesha</div>
            <div className="mini-date">24 December 2026</div>
          </div>
          <div className="envelope-front-bottom" />
          <div className="envelope-flap" />
          <div className="wax-seal">N&amp;A</div>
        </div>
        <p className="tap-hint">Tap to Open Invitation</p>
      </div>

      {/* Main Invitation */}
      <main className="invite-main">
        <section className="gold-frame">
          <div className="bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</div>
          <div className="eyebrow">Wedding Invitation</div>
          <p className="invite-lead">
            Together with their beloved families, cordially invite you to the wedding celebrations of
          </p>
          <h1 className="couple-names">
            Noaman
            <span className="ampersand">&amp;</span>
            Aayesha
          </h1>
        </section>

        <div className="divider">✦</div>

        <section>
          <div className="eyebrow">Counting Down to the Celebrations</div>
          <h2 className="section-title">Save The Date</h2>
          <div className="countdown-grid">
            <div className="count-box">
              <div className="count-num">{timeLeft.days}</div>
              <div className="count-label">Days</div>
            </div>
            <div className="count-box">
              <div className="count-num">{timeLeft.hours}</div>
              <div className="count-label">Hours</div>
            </div>
            <div className="count-box">
              <div className="count-num">{timeLeft.minutes}</div>
              <div className="count-label">Minutes</div>
            </div>
            <div className="count-box">
              <div className="count-num">{timeLeft.seconds}</div>
              <div className="count-label">Seconds</div>
            </div>
          </div>
        </section>

        <div className="divider">✦</div>

        <section>
          <div className="eyebrow">When &amp; Where</div>
          <h2 className="section-title">The Celebrations</h2>

          {CEREMONIES.map((c) => (
            <article className="ceremony-card" key={c.badge}>
              <div className="ceremony-badge">{c.badge}</div>
              <h3 className="ceremony-name">{c.title}</h3>
              <p className="ceremony-desc">{c.description}</p>
              <div className="meta-list">
                <div>📅 {c.date}</div>
                <div>🕒 {c.time}</div>
                <div>📍 {c.venue}</div>
              </div>
              <div className="btn-row">
                <a className="btn btn-gold" href={c.mapUrl} target="_blank" rel="noopener noreferrer">
                  View Location
                </a>
                <button className="btn btn-outline" onClick={() => handleCopy(c.mapUrl)}>
                  Copy Link
                </button>
              </div>
            </article>
          ))}
        </section>

        <div className="divider">✦</div>

        <section className="gold-frame">
          <div className="eyebrow">Programme</div>
          <h2 className="section-title">Schedule</h2>
          <p style={{ fontSize: '0.88rem', letterSpacing: '2px', color: 'var(--gold)', marginTop: '6px' }}>
            24 DECEMBER 2026
          </p>

          <div className="timeline">
            {SCHEDULE.map((item) => (
              <div className="timeline-item" key={item.time}>
                <div className="timeline-time">{item.time}</div>
                <div className="timeline-event">{item.event}</div>
                <div className="timeline-venue">{item.venue}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="divider">✦</div>

        <footer>
          <p className="closing-note">
            Your presence, love, and warm wishes will make our celebration truly unforgettable.
          </p>
          <div className="family-sign">With Warm Regards • Meman Family</div>
          <button className="btn btn-outline" onClick={handleReplay}>
            Replay Envelope Animation
          </button>
        </footer>
      </main>

      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
    </>
  );
}