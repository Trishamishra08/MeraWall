/** Jaipur-style skyline, drawn from a few domed towers. */
const TOWERS = [
  [0, 22, 14], [24, 14, 26], [40, 26, 18], [70, 16, 32], [90, 34, 22], [128, 14, 36], [146, 44, 30], [194, 14, 36],
  [212, 34, 22], [250, 16, 30], [270, 28, 16], [302, 14, 28], [320, 36, 20], [360, 14, 30], [378, 22, 14],
];

export function Skyline({ className = '', align = 'xMidYMax' }) {
  return (
    <svg viewBox="0 0 400 64" preserveAspectRatio={`${align} slice`} className={`text-sand-light ${className}`} fill="currentColor" aria-hidden="true">
      {TOWERS.map(([x, w, h]) => {
        const top = 64 - h;
        const mid = x + w / 2;
        const r = w * 0.38;
        return (
          <g key={x}>
            <path fillRule="evenodd" d={`M${x} 64V${top}h${w}V64zM${mid - w * 0.16} 64v-${h * 0.4}a${w * 0.16} ${w * 0.2} 0 0 1 ${w * 0.32} 0V64z`} />
            <rect x={x - 1.5} y={top - 2} width={w + 3} height="2.5" />
            <path d={`M${mid - r} ${top - 2}C${mid - r * 1.15} ${top - 2 - r} ${mid - r * 0.3} ${top - 2 - r} ${mid} ${top - 4 - r * 1.5}C${mid + r * 0.3} ${top - 2 - r} ${mid + r * 1.15} ${top - 2 - r} ${mid + r} ${top - 2}z`} />
          </g>
        );
      })}
    </svg>
  );
}
