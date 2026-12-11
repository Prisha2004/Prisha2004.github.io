import { useEffect, useState } from 'react';

const Preloader = ({ ready, onComplete }) => {
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t1 = setTimeout(() => setFading(true), 450);
    const t2 = setTimeout(() => {
      setHidden(true);
      onComplete?.();
    }, 950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ready, onComplete]);

  if (hidden) return null;

  return (
    <div className={`preloader ${fading ? 'is-fading' : ''}`}>
      <div className="preloader-card">
        <div className="preloader-glyph" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="64" height="64">
            <circle cx="40" cy="40" r="30" fill="none" stroke="#181a20" strokeWidth="2.5" strokeDasharray="6 5" />
            <circle cx="40" cy="40" r="14" fill="none" stroke="#2563eb" strokeWidth="2.5" />
            <circle cx="40" cy="10" r="4" fill="#2563eb" />
            <circle cx="66" cy="55" r="4" fill="#d97706" />
            <circle cx="14" cy="55" r="4" fill="#0d9488" />
          </svg>
        </div>
        <div className="preloader-title">PRISHA SHARMA</div>
        <div className="preloader-sub">Initializing Neural Sketchbook…</div>
      </div>
    </div>
  );
};

export default Preloader;
