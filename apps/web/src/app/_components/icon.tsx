import type { SVGProps } from 'react';

type IconName =
  | 'arrow'
  | 'api'
  | 'contract'
  | 'oracle'
  | 'latency'
  | 'aggregator'
  | 'mm'
  | 'lock'
  | 'sig'
  | 'venue'
  | 'settle'
  | 'github'
  | 'x';

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18, ...rest }: IconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...rest,
  };
  switch (name) {
    case 'arrow':
      return (
        <svg {...props}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case 'api':
      return (
        <svg {...props}>
          <path d="M4 7h16M4 12h16M4 17h10" />
          <circle cx="19" cy="17" r="1.5" />
        </svg>
      );
    case 'contract':
      return (
        <svg {...props}>
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M9 12h6M9 16h4" />
        </svg>
      );
    case 'oracle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v16M4 12h16" />
        </svg>
      );
    case 'latency':
      return (
        <svg {...props}>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 13l3-3M9 4h6M12 4v2" />
        </svg>
      );
    case 'aggregator':
      return (
        <svg {...props}>
          <path d="M3 6h6l3 6 3-6h6M3 18h6l3-6 3 6h6" />
        </svg>
      );
    case 'mm':
      return (
        <svg {...props}>
          <path d="M3 17l4-6 4 4 4-8 6 10" />
          <path d="M3 21h18" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="9" />
          <path d="M8 11V8a4 4 0 018 0v3" />
        </svg>
      );
    case 'sig':
      return (
        <svg {...props}>
          <path d="M3 18c4-2 4-12 8-12s4 10 8 12" />
          <path d="M3 21h18" />
        </svg>
      );
    case 'venue':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </svg>
      );
    case 'settle':
      return (
        <svg {...props}>
          <path d="M4 12h12M16 8l4 4-4 4" />
          <circle cx="4" cy="12" r="1.5" />
        </svg>
      );
    case 'github':
      return (
        <svg {...props}>
          <path
            d="M12 2a10 10 0 00-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 015 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0012 2z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );
    case 'x':
      return (
        <svg {...props}>
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      );
  }
}

export function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden>
      <rect x="0.75" y="0.75" width="16.5" height="16.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M0.75 17.25L17.25 0.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="M0.75 0.75L17.25 0.75L0.75 17.25Z" fill="var(--sodium)" />
    </svg>
  );
}
