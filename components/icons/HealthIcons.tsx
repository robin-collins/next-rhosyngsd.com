import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function HipIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-hip.svg#icon-hip" />
    </svg>
  );
}

export function DnaIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-dna.svg#icon-dna" />
    </svg>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-shield-check.svg#icon-shield-check" />
    </svg>
  );
}

export function HeartPawIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <use href="/icons/icon-heart-paw.svg#icon-heart-paw" />
    </svg>
  );
}
