import { useMemo, type RefObject } from 'react';
import { FIX_HAND, FLOOR_SHADOW, GLITCH_CONFIG } from '../config/heroConfig';
import { buildFloorShadowPath } from '../utils/floorShadow';
import { CharacterSvg } from './svg/CharacterSvg';
import { LightSwitchSvg } from './svg/LightSwitchSvg';
import { PoopSignSvg } from './svg/PoopSignSvg';
import { ToiletAndFlushSvg } from './svg/ToiletAndFlushSvg';
import { ToiletRollSvg } from './svg/ToiletRollSvg';

interface HeroIllustrationProps {
  svgRef: RefObject<SVGSVGElement | null>;
  isDark: boolean;
  onCharacterHover: (hovered: boolean) => void;
  onCharacterClick: () => void;
  onRollHover: (hovered: boolean) => void;
  onRollClick: () => void;
  onSignHover: (hovered: boolean) => void;
  onSignClick: () => void;
  onFlushHover: (hovered: boolean) => void;
  onFlushClick: () => void;
  onLightSwitchClick: () => void;
}

export function HeroIllustration({
  svgRef,
  isDark,
  onCharacterHover,
  onCharacterClick,
  onRollHover,
  onRollClick,
  onSignHover,
  onSignClick,
  onFlushHover,
  onFlushClick,
  onLightSwitchClick,
}: HeroIllustrationProps) {
  const floorShadowD = useMemo(() => buildFloorShadowPath(), []);

  return (
    <svg
      ref={svgRef}
      className="hero"
      viewBox="285 50 780 800"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="group"
      aria-label="Interactive designer illustration sitting and thinking"
      style={{ transformOrigin: '0px 0px' }}
    >
      <defs>
        <filter
          id="photo-edge"
          x="-2%"
          y="-2%"
          width="104%"
          height="104%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="smooth" />
          <feComponentTransfer in="smooth" result="solid">
            <feFuncA type="linear" slope="4" intercept="-2.3" />
          </feComponentTransfer>
          <feGaussianBlur in="solid" stdDeviation=".3" result="soft" />
          <feComposite in="SourceGraphic" in2="soft" operator="in" />
        </filter>
      </defs>

      {/* Wall layer: hatched oval floor shadow */}
      <g id="wall" aria-hidden="true">
        <g
          id="pt-shadow"
          fill="none"
          stroke="var(--ink)"
          strokeLinecap="round"
          strokeWidth={FLOOR_SHADOW.line}
          opacity={FLOOR_SHADOW.ink}
        >
          <path d={floorShadowD} />
        </g>
      </g>

      {/* Main drawn scene */}
      <g id="scene">
        <ToiletRollSvg onHover={onRollHover} onClick={onRollClick} />
        <ToiletAndFlushSvg onFlushHover={onFlushHover} onFlushClick={onFlushClick} />
        <CharacterSvg
          isDark={isDark}
          onHover={onCharacterHover}
          onClick={onCharacterClick}
        />
        <PoopSignSvg onHover={onSignHover} onClick={onSignClick} />
      </g>

      {/* Light switch */}
      <LightSwitchSvg isDark={isDark} onClick={onLightSwitchClick} />

      {/* Caption, glitch ghosts/blocks, and hand-drawn bezier strike + "idea" */}
      <g id="caption-wrap">
        <rect
          id="caption-hit"
          x="876"
          y="135"
          width="335"
          height="78"
          fill="transparent"
          style={{ cursor: 'text' }}
        />

        <text
          id="caption"
          x="893.3"
          y="192"
          fontSize="27.6"
          textAnchor="start"
          aria-label="A good shit idea takes time."
        >
          A good{' '}
          <tspan className="struck">
            <tspan>shit</tspan>
          </tspan>{' '}
          takes time.
        </text>

        <g id="caption-code-group" className="code-g" style={{ opacity: 0, pointerEvents: 'none' }}>
          <rect x="888" y="164" width="215" height="36" rx="3" fill="#111111" />
          <text className="cap-code" x="893.3" y="192" fill="#ffffff">
            {GLITCH_CONFIG.code}
          </text>
        </g>

        <text
          id="caption-hover"
          x="893.3"
          y="192"
          fontSize="27.6"
          fontFamily="'Inria Serif', Georgia, serif"
          fontWeight="700"
          fill="var(--slogan-ink)"
          style={{ opacity: 0, pointerEvents: 'none' }}
        />

        <g id="caption-glitch" aria-hidden="true" style={{ pointerEvents: 'none' }} />

        <g id="pt-strike" className="pt-strike" aria-hidden="true">
          <path fill="none" strokeLinecap="round" d="M0 0L1 0" />
          <text
            className="pt-fix"
            textAnchor="middle"
            rotate={[0, -1, 0.6, -0.4, 1].map((r) => r * FIX_HAND.jitter).join(' ')}
            style={{ fontFamily: FIX_HAND.face, fontWeight: FIX_HAND.weight }}
          >
            idea
          </text>
        </g>
      </g>
    </svg>
  );
}
