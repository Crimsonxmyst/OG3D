import { SECTIONS } from '../../data/site';

function coord(value) {
  return value < 0 ? `−${Math.abs(value)}` : value === 0 ? '0' : `+${value}`;
}

export default function Hud({ mode, active, onStep, onMark }) {
  const section = SECTIONS[active];

  return (
    <div className={`hud hud--${mode}`}>
      <div className="hud-left">
        {mode === 'page' ? (
          <>
            <p className="mono hud-label">Surface position</p>
            <p className="hud-coord">
              <span>X</span> {coord(section.coord.x)}
              <em>/</em>
              <span>Y</span> {coord(section.coord.y)}
            </p>
            <p className="hud-chapter mono">
              CH {section.index} <i aria-hidden="true" /> {section.label}
            </p>
          </>
        ) : (
          <>
            <p className="mono hud-label">Opus Geeks / mark</p>
            <p className="hud-coord hud-coord--mark">OG <span>©</span> 2026</p>
            <p className="hud-chapter mono">Karachi <i aria-hidden="true" /> 24.86° N 67.00° E</p>
          </>
        )}
      </div>

      <div className="hud-center">
        <span className="scroll-cue" aria-hidden="true">
          <i />
        </span>
        <span className="hud-hint mono">
          {mode === 'page' ? 'Scroll to rotate the O' : 'Scroll to enter the O'}
        </span>
        <span className="hud-hint hud-hint--touch mono">
          {mode === 'page' ? 'Swipe to rotate the O' : 'Tap a chapter to enter'}
        </span>
      </div>

      <div className="hud-right">
        <div className="hud-compass" aria-hidden="true">
          {SECTIONS.map((item, index) => {
            const rad = (item.angle * Math.PI) / 180;
            return (
              <i
                key={item.id}
                className={active === index ? 'is-active' : ''}
                style={{
                  left: `${50 + Math.cos(rad) * 34}%`,
                  top: `${50 - Math.sin(rad) * 34}%`,
                }}
              />
            );
          })}
          <span />
        </div>
        <span className="hud-count mono">
          {mode === 'page' ? `${section.index} / 04` : '04 chapters'}
        </span>
        {mode === 'page' ? (
          <button type="button" className="hud-mark" onClick={onMark}>
            Mark <span aria-hidden="true">↗</span>
          </button>
        ) : (
          <div className="hud-steps">
            <button type="button" onClick={() => onStep(1)} aria-label="Enter chapters">
              ↑
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
