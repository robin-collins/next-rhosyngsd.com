import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function HipIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 50" aria-hidden="true" {...props}>
      <ellipse
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        cx="15"
        cy="25"
        rx="12"
        ry="15"
      />
      <ellipse
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        cx="45"
        cy="25"
        rx="12"
        ry="15"
      />
      <line
        stroke="currentColor"
        strokeWidth="4"
        x1="27"
        y1="25"
        x2="33"
        y2="25"
      />
      <circle fill="currentColor" cx="15" cy="25" r="5" />
      <circle fill="currentColor" cx="45" cy="25" r="5" />
    </svg>
  );
}

export function DnaIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 60" aria-hidden="true" {...props}>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        d="M10,5 Q30,15 10,25 Q-10,35 10,45 Q30,55 10,55"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        d="M30,5 Q10,15 30,25 Q50,35 30,45 Q10,55 30,55"
      />
      <line
        stroke="currentColor"
        strokeWidth="2"
        x1="12"
        y1="10"
        x2="28"
        y2="10"
      />
      <line
        stroke="currentColor"
        strokeWidth="2"
        x1="10"
        y1="20"
        x2="30"
        y2="20"
      />
      <line
        stroke="currentColor"
        strokeWidth="2"
        x1="10"
        y1="30"
        x2="30"
        y2="30"
      />
      <line
        stroke="currentColor"
        strokeWidth="2"
        x1="10"
        y1="40"
        x2="30"
        y2="40"
      />
      <line
        stroke="currentColor"
        strokeWidth="2"
        x1="12"
        y1="50"
        x2="28"
        y2="50"
      />
    </svg>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 60" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M25,0L0,10L0,30C0,47,25,60,25,60S50,47,50,30L50,10Z"
      />
      <polyline
        fill="none"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="15,30 22,38 35,22"
      />
    </svg>
  );
}

export function HeartPawIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 55" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M30,55L25,50C10,37,0,28,0,17C0,8,7,0,17,0C23,0,28,3,30,7C32,3,37,0,43,0C53,0,60,8,60,17C60,28,50,37,35,50Z"
      />
      <ellipse fill="white" cx="30" cy="28" rx="8" ry="6" opacity="0.5" />
      <circle fill="white" cx="22" cy="18" r="4" opacity="0.5" />
      <circle fill="white" cx="38" cy="18" r="4" opacity="0.5" />
      <circle fill="white" cx="18" cy="26" r="3" opacity="0.5" />
      <circle fill="white" cx="42" cy="26" r="3" opacity="0.5" />
    </svg>
  );
}
