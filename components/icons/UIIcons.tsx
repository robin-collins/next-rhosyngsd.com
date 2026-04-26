import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function PhoneIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-phone.svg#icon-phone" />
    </svg>
  );
}

export function EmailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-email.svg#icon-email" />
    </svg>
  );
}

export function LocationIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-location.svg#icon-location" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-calendar.svg#icon-calendar" />
    </svg>
  );
}

export function QuoteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-quote.svg#icon-quote" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-user.svg#icon-user" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-close.svg#icon-close" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-arrow-right.svg#icon-arrow-right" />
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
