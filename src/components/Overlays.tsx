import { useEffect } from 'react';
import { HERO_PROFILE } from '../config/heroConfig';
import resumePdfUrl from '../assets/akshatCV -1.pdf?url';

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
      aria-label={active === 'about' ? HERO_PROFILE.aboutTitle : HERO_PROFILE.workTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="overlay-card">
        <div className="overlay-head">
          <span className="overlay-kicker">
            {active === 'about' ? 'ABOUT' : 'WORK | SELECTED PROJECTS'}
          </span>
          <button type="button" className="overlay-close" onClick={onClose}>
            Close (ESC)
          </button>
        </div>

        {active === 'about' ? (
          <>
            <h2 className="overlay-title">{HERO_PROFILE.aboutTitle}</h2>
            <div className="about-details">
              <nav className="about-links" aria-label="Akshat's links">
                {HERO_PROFILE.socialLinks
                  .filter((link) => link.label !== 'Email')
                  .map((link) => (
                    <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  ))}
                <a href={resumePdfUrl} download="Akshat-Mishra-Resume.pdf">
                  Download Resume
                </a>
              </nav>
              {HERO_PROFILE.aboutCopy.map((paragraph) => (
                <p key={paragraph} className="overlay-copy">
                  {paragraph}
                </p>
              ))}
              <p className="overlay-copy">
                <strong>Education</strong>
                <br />
                {HERO_PROFILE.education}
              </p>
              <p className="overlay-copy">
                <strong>Experience</strong>
                <br />
                {HERO_PROFILE.experience}
              </p>
              <div className="about-skills">
                <strong className="overlay-kicker">TECHNICAL SKILLS</strong>
                {HERO_PROFILE.technicalSkills.map((skill) => (
                  <p key={skill.label} className="overlay-copy">
                    <strong>{skill.label}:</strong> {skill.detail}
                  </p>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <h2 className="overlay-title">{HERO_PROFILE.workTitle}</h2>
            <p className="overlay-copy">A production project from my enerzyAI internship.</p>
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
