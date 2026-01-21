import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function RosetteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 80" aria-hidden="true" {...props}>
      <polygon
        fill="currentColor"
        points="20,45 10,80 25,65 30,80 35,65 40,80 50,45"
        opacity="0.8"
      />
      <circle fill="currentColor" cx="30" cy="25" r="23" />
      <circle
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        cx="30"
        cy="25"
        r="18"
      />
      <text
        x="30"
        y="30"
        textAnchor="middle"
        fill="currentColor"
        fontSize="12"
        fontWeight="bold"
      >
        1
      </text>
    </svg>
  );
}

export function MedalIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 70" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M35,0L25,20L15,0L10,0L22,25L10,25L10,30L22,30L22,35C12,37,5,46,5,55C5,66,14,75,25,75S45,66,45,55C45,46,38,37,28,35L28,30L40,30L40,25L28,25L40,0Z"
      />
      <circle fill="currentColor" cx="25" cy="55" r="15" opacity="0.7" />
    </svg>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 70" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M50,5L45,5L45,0L15,0L15,5L10,5C5,5,0,10,0,15L0,25C0,32,5,38,12,40C14,48,20,55,28,57L28,62L20,62L20,70L40,70L40,62L32,62L32,57C40,55,46,48,48,40C55,38,60,32,60,25L60,15C60,10,55,5,50,5ZM10,25L10,15L15,15L15,35C12,33,10,29,10,25ZM50,25C50,29,48,33,45,35L45,15L50,15Z"
      />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 50" aria-hidden="true" {...props}>
      <polygon
        fill="currentColor"
        points="25,2 32,18 50,20 37,33 40,50 25,42 10,50 13,33 0,20 18,18"
      />
    </svg>
  );
}

export function CertificateIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 50" aria-hidden="true" {...props}>
      <rect fill="currentColor" x="0" y="0" width="60" height="40" rx="2" />
      <rect
        fill="currentColor"
        x="5"
        y="5"
        width="50"
        height="30"
        rx="1"
        opacity="0.3"
      />
      <circle fill="currentColor" cx="50" cy="40" r="10" />
      <path
        fill="currentColor"
        d="M46,40L48,44L52,44L49,47L50,51L46,48L42,51L43,47L40,44L44,44Z"
        opacity="0.7"
      />
    </svg>
  );
}
