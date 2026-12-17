import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
    calUrl:
      'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Nikah+-+Noaman+%26+Aayesha&dates=20261224T081500Z/20261224T094500Z&location=Markaz+Badi+Masjid,+Surat&details=With+the+blessings+of+our+beloved+parents,+join+us+for+the+Nikah+of+Noaman+%26+Aayesha.',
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
    calUrl:
      'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Dawat-e-Valima+-+Noaman+%26+Aayesha&dates=20261224T153000Z/20261224T183000Z&location=Morbi+Tankara+Meman+Hall,+Surat&details=Celebrate+the+Dawat-e-Valima+of+Noaman+%26+Aayesha.',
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

function ScratchCard() {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#d8b760');
    grad.addColorStop(0.5, '#f0dc9c');
    grad.addColorStop(1, '#b88f32');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0b4f3d';
    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH HERE TO REVEAL', w / 2, h / 2);
  }, []);

  useEffect(() => {
    paintGoldFoil();
  }, [paintGoldFoil]);

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <div>
      <div className="scratch-wrapper">
        <div className="scratch-secret">
          <div className="scratch-secret-label">We Are Getting Married</div>
          <div className="scratch-secret-date">24 December 2026</div>
        </div>
        <canvas
          ref={canvasRef}
          width={320}
          height={128}
          className="scratch-canvas"
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
          }}
        />
      </div>
      <button className="reset-link" onClick={paintGoldFoil}>
        Reset Scratch Card
      </button>
    </div>
  );
}

export default function App() {
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [coverHidden, setCoverHidden] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });

  const audioRef = useRef(null);

  const petals = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(i * 7.3 + 4) % 96}%`,
        size: `${8 + (i % 4) * 3}px`,
        duration: `${10 + (i % 5) * 2.4}s`,
        delay: `${(i * 0.9) % 8}s`,
      })),
    []
  );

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

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  };

  const tryPlayAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => setIsPlaying(true)).catch(() => {
        // Silently ignore if nasheed.mp3 is blocked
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

  const handleOpenDoors = () => {
    if (isOpening || doorsOpen) return;
    setIsOpening(true);
    tryPlayAudio();
    setTimeout(() => {
      setDoorsOpen(true);
    }, 220);
    setTimeout(() => {
      setCoverHidden(true);
      setIsOpening(false);
    }, 1500);
  };

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCoverHidden(false);
    setDoorsOpen(false);
    setIsOpening(false);
  };

  const fallbackCopy = (text, msg) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(msg);
    } catch {
      showToast('Could not copy link');
    }
    document.body.removeChild(ta);
  };

  const handleCopy = (url, msg = 'Location link copied!') => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast(msg))
        .catch(() => fallbackCopy(url, msg));
    } else {
      fallbackCopy(url, msg);
    }
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      navigator
        .share({
          title: 'Wedding Invitation | Noaman & Aayesha',
          text: 'You are warmly invited to the wedding celebrations of Noaman & Aayesha on 24 December 2026.',
          url: shareUrl,
        })
        .catch(() => {});
    } else {
      handleCopy(shareUrl, 'Invitation link copied!');
    }
  };

  return (
    <>
      <audio ref={audioRef} loop preload="auto" playsInline>
        <source src="/nasheed.mp3" type="audio/mpeg" />
      </audio>

      {/* Subtle Floating Petals */}
      <div className="petals-layer" aria-hidden="true">
        {petals.map((p) => (
          <span
            key={p.id}
            className="petal"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Top-Right Nasheed Toggle */}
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

      {/* Bottom-Left Share Invite Button */}
      <button className="share-fab" onClick={handleShare} aria-label="Share Invitation">
        <span>Share Invite</span>
      </button>

      {/* Double-Door Reveal Opening Cover */}
      <div className={`door-cover ${doorsOpen ? 'open' : ''} ${coverHidden ? 'hidden' : ''}`}>
        <div className="door-panel door-left" />
        <div className="door-panel door-right" />
        <div className="door-card">
          <div className="monogram-circle">N &amp; A</div>
          <div className="door-bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</div>
          <div className="door-names">Noaman &amp; Aayesha</div>
          <div className="door-sub">together with their families</div>
          <button className="open-btn" onClick={handleOpenDoors}>
            {isOpening ? 'Opening Invitation…' : 'Open Invitation'}
          </button>
        </div>
      </div>

      {/* Main Invitation */}
      <main className="invite-main">
        <section className="card-frame">
          <span className="corner corner-tl">☪</span>
          <span className="corner corner-tr">☪</span>
          <span className="corner corner-bl">☪</span>
          <span className="corner corner-br">☪</span>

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
          <div className="date-pill">Thursday • 24 December 2026</div>
        </section>

        <div className="divider">✦</div>

        {/* Countdown */}
        <section>
          <div className="eyebrow">Counting Down to Forever</div>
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

        {/* Scratch-to-Reveal Card */}
        <section className="card-frame">
          <div className="eyebrow">A Little Surprise</div>
          <h2 className="section-title">Reveal The Date</h2>
          <p className="invite-lead" style={{ marginBottom: 8 }}>
            Rub the gold card below with your finger to reveal the special day.
          </p>
          <ScratchCard />
        </section>

        <div className="divider">✦</div>

        {/* When & Where */}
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
                <a className="btn btn-emerald" href={c.mapUrl} target="_blank" rel="noopener noreferrer">
                  View Location
                </a>
                <button className="btn btn-outline" onClick={() => handleCopy(c.mapUrl)}>
                  Copy Link
                </button>
                <a className="btn btn-outline" href={c.calUrl} target="_blank" rel="noopener noreferrer">
                  Add to Calendar
                </a>
              </div>
            </article>
          ))}
        </section>

        <div className="divider">✦</div>

        {/* Programme Schedule */}
        <section className="card-frame">
          <div className="eyebrow">Programme</div>
          <h2 className="section-title">Schedule</h2>
          <p
            style={{
              fontSize: '0.82rem',
              letterSpacing: '2px',
              color: 'var(--gold-dark)',
              fontWeight: 600,
              marginTop: '6px',
            }}
          >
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

        {/* Footer */}
        <footer>
          <p className="closing-note">
            Your presence, love, and warm wishes will make our celebration truly unforgettable.
          </p>
          <div className="family-sign">With Warm Regards • Meman Family</div>
          <button className="btn btn-outline" onClick={handleReplay}>
            Replay Door Reveal Cover
          </button>
        </footer>
      </main>

      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
    </>
  );
}