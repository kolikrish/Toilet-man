interface LightSwitchSvgProps {
  isDark: boolean;
  onClick: () => void;
}

function TogglePaths({ flipped = false }: { flipped?: boolean }) {
  return (
    <g className="lt-copy" transform={flipped ? 'translate(0 909.6) scale(1 -1)' : undefined}>
      <path
        data-layer="Toggle"
        data-no-boil="true"
        transform="translate(1091.70 430.59)"
        d="M2.3 46.3C2.4 45 2.3 43.1 2.2 40.9C2.2 38.7 2 36.4 1.5 33.9C1.1 31.2 1.2 28.4 1.4 25.9C1.2 20.4 1.5 16.3 1.7 13.7C1.6 10.9 1.8 8.9 2.1 7.7C2.3 6.4 2.5 5.8 2.5 5.1C2.5 3.8 2.2 2.5 2.4 1.7C2.7 -0.1 5.9 1.3 7.9 1.9C8.9 2.1 10.3 2.2 11.9 2.3C13.6 2.3 15.5 2.2 17.1 2.2C17.5 2.2 17.8 2.6 18.1 3C18.3 5.1 18.5 7.8 18.9 10.3C19.2 12.8 19.3 15.4 19.3 17.2C19.4 18.9 19.4 21.9 19.2 25.1"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-layer="Toggle side"
        data-no-boil="true"
        transform="translate(1089.59 430.97)"
        d="M4.9 0.7C4.9 0.7 4.9 0.7 4.5 0.7C4.2 0.7 3.5 0.8 3.3 2C2.7 4.9 2.3 6.8 2.1 8.6C2.1 10.5 2.2 11.8 1.9 13.2C1.8 13.8 1.6 14.8 1.3 16.6C0.9 18.6 0.8 21.4 1.1 24.9C1 29.1 0.9 32.8 1.2 35.7C1.3 38.4 1.3 40.7 1.5 42.2C1.7 43.7 1.9 44.6 2 44.9C2.2 45.2 2.5 45.5 2.7 45.9C3 46.2 3.3 46.5 4 46.9"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-layer="Toggle base"
        data-no-boil="true"
        transform="translate(1095.10 455.22)"
        d="M0.8 0.6C2.6 0.7 5.5 1 8.2 1C11.2 1 13.7 1.3 14.1 1.5C14.9 1.9 15.2 3.1 15.8 5C16.6 6.7 17.7 9.2 19.4 12.7C20.4 15.1 20.8 16.3 21.1 17.2C21.3 17.7 21.6 18.3 22.3 19.4"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-layer="Toggle bottom"
        data-no-boil="true"
        transform="translate(1093.77 474.67)"
        d="M23 0.2C23.1 0.6 23 1.9 22.6 2.7C22.2 3.5 21.3 3.7 20 3.8C18.6 3.8 16.8 3.4 14.6 3.1C12.2 2.5 10.2 2.1 7.3 2C6 2.1 3.8 2.5 1.4 2.9"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-layer="Toggle corner"
        data-no-boil="true"
        transform="translate(1093.77 458.09)"
        d="M1.3 20C1.5 19.6 2.6 18 4 16.6C4.7 15.9 5.2 15.1 5.5 14.3C5.9 12.7 4.5 10.8 4.1 9.2C3.5 7.4 2.7 5.2 2.2 3.5C2.1 2.8 2 2.3 1.5 0.8"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-layer="Toggle line"
        data-no-boil="true"
        transform="translate(1099.02 471.02)"
        d="M1.5 0.1C2.8 0.1 5 0.3 7.2 0.6C9.1 1.1 11 1.4 12.2 1.6C13.3 1.8 14.2 1.9 15.2 2C15.7 2.1 16.2 2.1 16.7 2.1"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function LightSwitchSvg({ isDark, onClick }: LightSwitchSvgProps) {
  return (
    <g
      id="light-switch"
      className="obj"
      tabIndex={0}
      role="button"
      aria-label="Light switch: lights off / on"
      aria-pressed={!isDark}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <g
        id="light-switch-art"
        transform="translate(61 -128) translate(1100 455) scale(1) translate(-1100 -455)"
      >
        <path
          data-layer="Plate side"
          transform="translate(1066.98 407.22)"
          d="M7 1C7 1 6.3 0.9 5.3 1.8C3.3 3.5 2.9 5.5 3.3 7.2C3.7 8.9 4.4 10.2 4.2 11.1C3.7 13.1 3.3 15 3.1 17.7C3.1 20.7 3 22.5 2.8 23.9C2.7 25.3 2.6 26.4 2.5 27.4C2.2 29.1 1.9 31.1 1.6 33.3C1.5 35.5 1.4 37.8 1.4 41.5C1.4 43.2 1.2 45 1 46.5C0.8 47.9 0.6 49.3 0.4 50.2C0.4 50.6 0.3 51.1 0.3 55.9C0.2 57.4 0.2 59.2 0.2 61.4C0.4 63.7 0.4 66 0.3 68.1C0 70.1 -0.1 72.3 -0.1 73.9C0.2 76.9 0.6 79.5 1 82.2C1.1 84.9 1.2 87.2 1.5 88.8C1.9 90.3 2.2 91.2 2.4 91.4C3.2 91.8 4.2 92 5.1 92.1C5.5 92.2 5.9 92.3 7.2 92.8"
          fill="white"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="Plate"
          transform="translate(1071.54 405.72)"
          d="M2.6 2.8C2.6 3.7 2.8 6.4 3.1 8.1C3.2 8.6 3.2 9.5 3.1 10.7C3.1 12 3.1 13.8 3 16C2.7 18.2 2.5 20.6 2.5 22.7C2.4 24.5 2.1 25.9 1.8 27.2C1.5 28.6 1.5 30 1.7 32C1.7 32.9 1.7 33.4 1.6 39.8C1.3 41.4 1.2 43.6 1.2 45.9C1.3 48 1.3 50.1 0.9 52.2C0.5 54.7 0.5 57.3 0.7 59.3C0.9 61.3 0.9 63.2 0.7 64.9C0.4 68.9 0 71.3 -0.2 73.3C0 75.3 0.2 76.6 0.6 78.1C0.8 81.9 0.9 85.9 1.3 88.4C2 90.6 2.5 92 2.8 92.4C4 93.9 6.1 94.6 8.2 95C9.2 95.2 10.3 95.3 12.5 95.7C14.6 96.2 17.7 96.7 22.5 97.3C23.8 97.6 24.8 97.8 26 98.1C27.4 98.4 28.9 98.7 30.9 99C33.9 98.9 37 99.1 39.3 99.3C41.5 99.2 43.4 99.1 45 99.1C46.7 99.2 47.9 99.2 48.4 99.2C50.9 99 52.5 98.8 53.8 98.7C55.1 98.6 56.1 98.5 57.1 98.2C58.7 97.7 58.8 95.4 59.3 93.4C59.5 92.2 59.6 90.8 59.7 89.3C59.8 87.8 60 86.3 60.3 85C60.8 82.2 61.2 80.1 61.5 78.1C61.8 76.2 62 74.4 62.2 71.6C62.3 70 62.4 67.7 62.5 65.6C62.7 63.8 62.8 62 62.7 60.3C62.6 58.4 62.3 56.8 62.1 55.2C61.8 53.6 61.6 52 61.3 49.9C61.2 47.6 61.2 44.6 61.2 41.8C61.2 39.3 61 37 61 34.9C61.1 31.6 60.8 28.8 60.5 26.4C60.3 23.8 59.8 21.4 59.3 19.6C58.9 17.8 58.6 16.2 58.4 15.1C58 11.3 57.2 9.5 56.1 7.8C55.5 6.9 54.4 6.3 53.1 5.9C51.8 5.3 50.2 4.8 48.5 3.9C47.3 3.4 46.3 3 44.6 2.6C42.7 2.3 39.8 1.9 35.2 1.1C32.7 0.8 30.5 0.7 28.3 0.6C25.9 0.7 23.9 0.9 22.4 1C20.9 1 19.6 1.1 18.5 1.1C13.5 1 10.8 1.4 9 1.7C7.1 2 5.9 2.2 4.9 2.3C4.5 2.4 4.1 2.5 3.5 2.6"
          fill="white"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="Plate front edge"
          transform="translate(1071.54 405.72)"
          d="M2.6 2.8C2.6 3.7 2.8 6.4 3.1 8.1C3.2 8.6 3.2 9.5 3.1 10.7C3.1 12 3.1 13.8 3 16C2.7 18.2 2.5 20.6 2.5 22.7C2.4 24.5 2.1 25.9 1.8 27.2C1.5 28.6 1.5 30 1.7 32C1.7 32.9 1.7 33.4 1.6 39.8C1.3 41.4 1.2 43.6 1.2 45.9C1.3 48 1.3 50.1 0.9 52.2C0.5 54.7 0.5 57.3 0.7 59.3C0.9 61.3 0.9 63.2 0.7 64.9C0.4 68.9 0 71.3 -0.2 73.3C0 75.3 0.2 76.6 0.6 78.1C0.8 81.9 0.9 85.9 1.3 88.4C2 90.6 2.5 92 2.8 92.4"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="Plate face"
          transform="translate(1079.27 411.42)"
          d="M2.3 0.5C4.5 0.3 6.7 0.3 9.1 0.8C11.9 1.1 14.6 1 17.4 0.9C20.5 1.3 23.6 1.7 26.3 1.6C28.7 1.6 31.2 2.1 33.8 2.9C36.3 3.6 38.3 4.1 39.5 4.6C40.9 5.1 41.8 5.7 42.1 6.3C42.9 8 43.5 9.9 44.1 12C45 14.1 45.6 16.6 45.9 19C46 21 46 23.2 46.1 25.5C46.3 27.7 46.2 29.9 46.3 32.1C46.5 34.3 46.7 36.3 46.8 38.2C46.9 40.2 47.1 41.9 47.6 43.3C48.1 44.6 48.6 45.9 48.8 47.6C49 49.5 49.1 51.5 49.3 53.6C49.6 55.3 49.9 56.9 49.8 58.6C49.7 60.5 49.7 63 49.8 65.7C49.7 68.1 49.3 70.5 49 73.4C49 76.3 48.8 79 48.4 81.6C48.3 83.3 47.8 84.5 47 85.4C46.2 86.4 45 87 43.5 87.4C42 87.8 40.3 87.8 38.5 87.6C36.6 87.6 34.3 87.6 31.9 87.4C29.7 87 27.5 86.6 25.1 86.2C22.6 85.6 20.2 84.9 17.7 84.4C15.3 83.9 13.1 83.5 11.2 83.2C9.2 82.9 7.4 82.6 5.6 82.5C2.8 81.8 2 80.3 1.6 78.1C1.3 77 0.9 75.8 0.7 73.9C0.4 72.2 0.5 69.9 1.6 65.8C1.6 63.9 1.4 61.8 1.1 59.8C1 57.8 1 55.3 1 52.5C1.1 49.8 1.2 47.3 0.9 44.5C0.7 41.3 0.8 38.1 1 35.4C0.9 32.7 0.9 29.8 0.8 26.9C0.6 24.1 0.5 21.2 0.6 18.4C0.9 15.8 1 13.6 1 11.5C0.8 9.4 0.6 7.4 0.7 5.6C1.2 2.1 1.6 0.6 2.3 0.5Z"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="ON O"
          transform="translate(1092.56 418.20)"
          d="M2.9 0.7C2.8 0.7 2.4 0.9 1.7 1.3C0.9 1.9 0.8 3.6 0.9 5.1C0.9 6.2 2.2 6.8 3.2 7.3C4.1 7.7 5.3 7.6 6.6 7.4C7.1 7.3 7.4 6.9 7.6 6.4C8.2 5.4 8.3 4.1 8.3 3.1C7.3 2 5.9 1.5 4.4 1.3C4 1.3 3.6 1.2 3.2 1.1"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="ON N 1"
          transform="translate(1103.34 418.94)"
          d="M0.3 0.6C0.3 0.6 0.4 2 0.4 4C0.3 4.8 0.2 5.2 0.2 5.6C0.1 6 0.1 6.4 0 7.9"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="ON N 2"
          transform="translate(1104.10 419.82)"
          d="M-0.1 0.7C0.1 1.3 1.4 2.8 4 6C4.7 6.9 5.3 7.7 5.6 7.9C6 8.1 6.1 7.6 6.1 6.3C6.2 5 6.4 2.9 6.4 0.7"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF O"
          transform="translate(1089.39 483.02)"
          d="M3.4 0.6C3 0.9 1.6 2 1 3.6C0.8 4 0.9 4.6 1 5C1.3 5.9 2.2 6.6 3.1 7.4C3.8 7.9 5 7.9 6.1 7.8C7.2 7.6 7.7 6.5 8.2 5.6C8.8 4.7 8.8 3.6 8.8 2.5C8.7 1.6 7.7 0.9 6.7 0.3C6.2 0.1 5.7 0 5.3 0C4.8 0 4.4 0.1 4.1 0.3"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF F1 top"
          transform="translate(1099.82 483.50)"
          d="M1.5 0L4.5 0.1L7.5 0.1"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF F1 stem"
          transform="translate(1099.59 482.91)"
          d="M1.7 0.1C1.7 0.1 1.6 2.3 1.5 6.1C1.4 7.4 1.3 7.8 1.3 8.3C1.2 8.7 1.2 9.3 1.2 9.5"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF F1 bar"
          transform="translate(1100.77 488.18)"
          d="M1.4 0.1C1.4 0.1 1.9 0.2 2.8 0.3C3.2 0.4 3.5 0.5 3.9 0.6C4.3 0.6 4.7 0.7 5.1 0.7"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF F2 stem"
          transform="translate(1107.88 483.29)"
          d="M2.4 0.2C2.3 1 2.1 2.5 1.9 4.1C1.8 5.8 1.6 7.3 1.4 8.2C1.3 8.7 1.3 9.1 1.2 9.5C1.1 9.9 1.1 10.3 0.9 10.5"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF F2 top"
          transform="translate(1109.28 483.33)"
          d="M1.3 0.2C1.4 0.2 1.8 0.3 2.6 0.4C3.5 0.5 4.9 0.7 6.6 0.8C7.3 0.9 7.7 1 8.4 1.1"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-layer="OFF F2 bar"
          transform="translate(1109.82 488.55)"
          d="M1 0.6L5.9 0.8"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <g id="light-toggle">
          <g>
            <path
              className="pt-toggle"
              fill="none"
              d="M1093.37 478.15C1092.72 477.67 1092.39 477.36 1092.1 477.02 1091.81 476.68 1091.58 476.33 1091.35 475.91 1090.92 475.04 1090.6 467.42 1090.59 455.74 1090.58 448.59 1090.7 445.48 1091.01 444.06 1091.66 441.1 1090.53 438.83 1092.68 433.09 1093.1 431.97 1093.88 431.97 1094.28 431.97 1094.68 431.97 1094.7 431.97 1094.72 431.97L1094.13 432.5C1093.86 433.28 1093.94 434.48 1093.78 435.78 1093.53 437.71 1092.03 440.02 1093.05 456.69 1093.45 463.22 1093.55 472.7 1093.55 477.01Z"
            />
            <path
              className="pt-toggle"
              fill="none"
              d="M1093.55 477.01C1093.55 472.7 1093.45 463.22 1093.05 456.69 1092.03 440.02 1093.53 437.71 1093.78 435.78 1093.94 434.48 1093.86 433.28 1094.13 432.5 1094.7 430.82 1097.75 431.9 1099.79 432.29 1101.78 432.67 1105.78 432.64 1108.64 433.01 1109.08 433.07 1109.35 433.48 1109.56 433.93 1109.97 438.23 1110.08 445.06 1110.23 448.45 1110.26 450.09 1110.26 452.86 1110.26 455.72L1113.6 468.3C1114.69 470.87 1115.19 472.23 1115.58 473.2 1115.8 473.72 1116.07 474.31 1116.73 475.45L1116.17 475.67C1116.17 476.15 1116 477.43 1115.53 478.13 1114.58 479.58 1112.04 478.68 1107.41 478.58 1104.96 478.26 1103.08 477.98 1100.47 477.78 1099.18 477.76 1097.04 477.75 1094.77 477.81Z"
            />
          </g>
          <g className="lt-half" data-half="top" clipPath="url(#lt-top)">
            <g style={{ transformOrigin: '1102.5px 454.8px' }}>
              <TogglePaths flipped={isDark} />
            </g>
          </g>
          <g className="lt-half" data-half="bottom" clipPath="url(#lt-bottom)">
            <g style={{ transformOrigin: '1102.5px 454.8px' }}>
              <TogglePaths flipped={isDark} />
            </g>
          </g>
        </g>
        <clipPath id="lt-top">
          <rect x="1042.5" y="394.8" width="120" height="60" />
        </clipPath>
        <clipPath id="lt-bottom">
          <rect x="1042.5" y="454.8" width="120" height="60" />
        </clipPath>
      </g>
    </g>
  );
}
