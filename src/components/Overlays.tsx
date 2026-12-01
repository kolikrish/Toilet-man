import { useEffect } from 'react';
import { HERO_PROFILE } from '../config/heroConfig';

export type ActiveModal = 'about' | 'work' | null;

interface OverlaysProps {
  active: ActiveModal;
  onClose: () => void;
}

export function Overlays({ active, onClose }: OverlaysProps) {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, onClose]);

  if (!active) return null;

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={active === 'about' ? HERO_PROFILE.aboutTitle : 'Selected Work'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="overlay-card">
        <div className="overlay-head">
          <span className="overlay-kicker">
            {active === 'about' ? 'ABOUT' : 'WORK · SELECTED PROJECTS'}
          </span>
          <button type="button" className="overlay-close" onClick={onClose}>
            Close (ESC)
          </button>
        </div>

        {active === 'about' ? (
          <>
            <h2 className="overlay-title">{HERO_PROFILE.aboutTitle}</h2>
            <p className="overlay-copy">{HERO_PROFILE.aboutCopy}</p>
          </>
        ) : (
          <>
            <h2 className="overlay-title">Unrolled Work</h2>
            <p className="overlay-copy">
              Selected explorations and product systems. Customize these projects in{' '}
              <code>src/config/heroConfig.ts</code>.
            </p>
            <div className="work-list">
              {HERO_PROFILE.workProjects.map((project) => (
                <div key={project.title} className="work-item">
                  <div className="work-item-head">
                    <span className="work-item-title">{project.title}</span>
                    <span className="work-item-tag">{project.tag}</span>
                  </div>
                  <p className="work-item-summary">{project.summary}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
