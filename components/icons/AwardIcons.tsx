import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function RosetteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-rosette.svg#icon-rosette" />
    </svg>
  );
}

export function MedalIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-medal.svg#icon-medal" />
    </svg>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-trophy.svg#icon-trophy" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-star.svg#icon-star" />
    </svg>
  );
}

export function CertificateIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-certificate.svg#icon-certificate" />
    </svg>
  );
}
