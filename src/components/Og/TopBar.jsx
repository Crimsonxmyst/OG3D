export default function TopBar({ mode, onHome, onContact }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="brand"
        onClick={onHome}
        aria-label="Opus Geeks — back to the OG mark"
      >
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 56 28" width="48" height="24" fill="none">
            <defs>
              <linearGradient id="og-brand-grad" x1="0" y1="0" x2="56" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#623595" />
                <stop offset="50%" stopColor="#3568bb" />
                <stop offset="100%" stopColor="#009ee1" />
              </linearGradient>
            </defs>
            <circle cx="13" cy="14" r="8.2" stroke="url(#og-brand-grad)" strokeWidth="4.4" />
            <path
              d="M45 10.4a10.2 10.2 0 1 0 .4 8.6v-3.6h-7.6"
              stroke="url(#og-brand-grad)"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="brand-type">
          <span className="brand-name">Opus Geeks</span>
          <span className="brand-sub">Digital product studio</span>
        </span>
      </button>

      <div className="topbar-right">
        <span className="work-status">
          <i aria-hidden="true" />
          Available for new work
        </span>

        {mode === 'page' ? (
          <button type="button" className="pill pill--ghost" onClick={onHome}>
            <span className="pill__icon" aria-hidden="true">←</span>
            Mark
          </button>
        ) : (
          <button type="button" className="pill pill--light" onClick={onContact}>
            Start a project
            <span className="pill__icon" aria-hidden="true">↗</span>
          </button>
        )}
      </div>
    </header>
  );
}
