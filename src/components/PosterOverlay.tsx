import { useEffect, useState, type RefObject } from 'react';
import { HERO_PROFILE } from '../config/heroConfig';
import resumePdfUrl from '../assets/akshatCV -1.pdf?url';

interface PosterOverlayProps {
  topRef: RefObject<HTMLElement | null>;
  blRef: RefObject<HTMLParagraphElement | null>;
  guideRef: RefObject<HTMLElement | null>;
  guideText: string;
  onHomeClick: () => void;
}

function formatClock(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: HERO_PROFILE.timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    return `${formatted} ${HERO_PROFILE.timeZoneAbbr}`;
  } catch {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
}

export function PosterOverlay({
  topRef,
  blRef,
  guideRef,
  guideText,
  onHomeClick,
}: PosterOverlayProps) {
  const [clock, setClock] = useState<string>(() => formatClock());
  const [mailLabel, setMailLabel] = useState<'CONTACT' | 'COPY EMAIL' | 'COPIED'>('CONTACT');

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(HERO_PROFILE.email);
    }
    setMailLabel('COPIED');
    window.setTimeout(() => {
      setMailLabel((prev) => (prev === 'COPIED' ? 'CONTACT' : prev));
    }, 2200);
  };

  return (
    <div className="pt">
      <header ref={topRef} className="top">
        <p className="who">
          <a
            href="#top"
            className="home"
            onClick={(e) => {
              e.preventDefault();
              onHomeClick();
            }}
          >
            <span>{HERO_PROFILE.name}</span>
            <br />
            <span className="sub">{HERO_PROFILE.role}</span>
          </a>
        </p>

        <p className="where">
          <span>{HERO_PROFILE.location}</span>
          <br />
          <time className="sub">{clock}</time>
        </p>

        <div className="mail">
          <span className="mail-label" aria-live="polite">
            {mailLabel}
          </span>
          <a
            href={`mailto:${HERO_PROFILE.email}`}
            onMouseEnter={() => {
              if (mailLabel !== 'COPIED') setMailLabel('COPY EMAIL');
            }}
            onMouseLeave={() => {
              if (mailLabel !== 'COPIED') setMailLabel('CONTACT');
            }}
            onFocus={() => {
              if (mailLabel !== 'COPIED') setMailLabel('COPY EMAIL');
            }}
            onBlur={() => {
              if (mailLabel !== 'COPIED') setMailLabel('CONTACT');
            }}
            onClick={handleCopyEmail}
          >
            {HERO_PROFILE.email.toUpperCase()}
          </a>
          <nav className="mail-socials" aria-label="Social profiles and resume">
            {HERO_PROFILE.socialLinks
              .filter((link) => link.label !== 'Email')
              .map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                  {link.label.toUpperCase()}
                </a>
              ))}
            <a href={resumePdfUrl} download="Akshat-Mishra-Resume.pdf">
              RESUME
            </a>
          </nav>
        </div>
      </header>

      <p ref={blRef} className="bl">
        <b className="pt-head">{HERO_PROFILE.bioHead}</b>
        <br />
        <span>{HERO_PROFILE.bioLine2}</span>
        <br />
        <span>{HERO_PROFILE.bioLine3}</span>
      </p>

      <nav ref={guideRef} className="guide" aria-label="Interaction hint">
        <span className="g-hint">
          <svg viewBox="0 0 14 20" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="12" height="18" rx="6" strokeWidth="1.4" />
            <path d="M7 4.5V8" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span>{guideText}</span>
        </span>
      </nav>
    </div>
  );
}
