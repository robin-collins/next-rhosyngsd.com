import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function PhoneIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 50" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M45,35l-8-5c-2-1-4-1-5,1l-3,3c-1,1-2,1-3,0l-8-8c-1-1-1-2,0-3l3-3c2-1,2-3,1-5L17,7c-1-2-4-3-6-1L5,12c-2,2-3,5-2,8c3,12,13,22,25,25c3,1,6,0,8-2l6-6C44,35,45,33,45,35z"
      />
    </svg>
  );
}

export function EmailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 45" aria-hidden="true" {...props}>
      <rect fill="currentColor" x="0" y="0" width="60" height="45" rx="3" />
      <polyline
        fill="none"
        stroke="white"
        strokeWidth="3"
        points="0,0 30,25 60,0"
        opacity="0.5"
      />
    </svg>
  );
}

export function LocationIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 55" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M20,0C9,0,0,9,0,20C0,35,20,55,20,55S40,35,40,20C40,9,31,0,20,0Z"
      />
      <circle fill="white" cx="20" cy="20" r="8" opacity="0.5" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 50" aria-hidden="true" {...props}>
      <rect fill="currentColor" x="0" y="5" width="50" height="45" rx="3" />
      <rect fill="currentColor" x="5" y="0" width="8" height="10" rx="2" />
      <rect fill="currentColor" x="37" y="0" width="8" height="10" rx="2" />
      <line
        stroke="white"
        strokeWidth="2"
        x1="0"
        y1="18"
        x2="50"
        y2="18"
        opacity="0.3"
      />
      <rect fill="white" x="8" y="25" width="8" height="6" opacity="0.5" />
      <rect fill="white" x="21" y="25" width="8" height="6" opacity="0.5" />
      <rect fill="white" x="34" y="25" width="8" height="6" opacity="0.5" />
      <rect fill="white" x="8" y="36" width="8" height="6" opacity="0.5" />
      <rect fill="white" x="21" y="36" width="8" height="6" opacity="0.5" />
    </svg>
  );
}

export function QuoteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 40" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M0,25L0,40L15,40L15,25L5,25C5,15,10,10,20,10L20,0C5,0,0,10,0,25Z"
      />
      <path
        fill="currentColor"
        d="M25,25L25,40L40,40L40,25L30,25C30,15,35,10,45,10L45,0C30,0,25,10,25,25Z"
      />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 50 50" aria-hidden="true" {...props}>
      <circle fill="currentColor" cx="25" cy="15" r="12" />
      <path fill="currentColor" d="M5,50C5,37,14,27,25,27S45,37,45,50Z" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <line
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        x1="8"
        y1="8"
        x2="32"
        y2="32"
      />
      <line
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        x1="32"
        y1="8"
        x2="8"
        y2="32"
      />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="15,8 27,20 15,32"
      />
    </svg>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...props}>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="25,5 35,5 35,15"
      />
      <line
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        x1="35"
        y1="5"
        x2="18"
        y2="22"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        d="M30,22L30,32C30,34,28,36,26,36L8,36C6,36,4,34,4,32L4,14C4,12,6,10,8,10L18,10"
      />
    </svg>
  );
}
