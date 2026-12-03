import type { ReactNode, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
      {...props}
    >
      {children}
    </svg>
  );
}

export const TableIcon = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M3.5 15h17M9.5 4.5v15" />
  </Svg>
);

export const BracesIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M9 4.5C7.5 4.5 6.5 5.3 6.5 7v2.2c0 1.2-.6 2-2 2.8 1.4.8 2 1.6 2 2.8V17c0 1.7 1 2.5 2.5 2.5" />
    <path d="M15 4.5c1.5 0 2.5.8 2.5 2.5v2.2c0 1.2.6 2 2 2.8-1.4.8-2 1.6-2 2.8V17c0 1.7-1 2.5-2.5 2.5" />
  </Svg>
);

export const DocumentIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5l-5-5Z" />
    <path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h7" />
  </Svg>
);

export const CheckIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

export const AlertIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.5h.01" />
  </Svg>
);

export const SpinnerIcon = ({ className = 'h-4 w-4', ...props }: IconProps) => (
  <Svg {...props} className={`animate-spin ${className}`}>
    <circle cx="12" cy="12" r="9" strokeOpacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" />
  </Svg>
);
