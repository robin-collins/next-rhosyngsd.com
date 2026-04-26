import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function RoseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-rose.svg#icon-rose" />
    </svg>
  );
}

export function RosePawIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-rose-paw.svg#icon-rose-paw" />
    </svg>
  );
}

export function GsdSilhouetteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M95,35c-2-3-5-5-8-5l-5,0l-4-8c-1-2-3-4-5-5l-8-4c-2-1-4-2-6-2l-10,0c-3,0-6,1-8,3l-8,6c-2,2-4,4-5,7l-3,8l-10,5c-4,2-7,6-8,10l-2,10c0,2,1,4,3,5l8,3c2,1,4,0,5-1l5-5l2,0l0,8c0,2,1,4,3,5l5,2c2,1,4,0,5-2l3-8l20,0l3,8c1,2,3,3,5,2l5-2c2-1,3-3,3-5l0-8l5-5c2-2,3-4,3-7l0-5l3-3c2-2,3-5,2-8z M20,55c-2,0-4-2-4-4s2-4,4-4s4,2,4,4S22,55,20,55z"
      />
    </svg>
  );
}

export function GsdHeadIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M65,20L55,5c-1-1-3-2-5-1L40,8L30,4c-2-1-4,0-5,1L15,20c-2,2-3,5-2,8l3,12l-5,10c-1,3,0,6,2,8l10,12c2,2,4,3,7,3l5,0l5,5c1,1,3,2,5,2s4-1,5-2l5-5l5,0c3,0,5-1,7-3l10-12c2-2,3-5,2-8l-5-10l3-12C68,25,67,22,65,20z M30,35c-3,0-5-2-5-5s2-5,5-5s5,2,5,5S33,35,30,35z M50,35c-3,0-5-2-5-5s2-5,5-5s5,2,5,5S53,35,50,35z M45,55l-5,5l-5-5l3-8l4,0l4,0L45,55z"
      />
    </svg>
  );
}

export function PawIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-paw.svg#icon-paw" />
    </svg>
  );
}

/** Softer rounded GSD head silhouette — used in heritage section as decorative placeholder. */
export function GsdHeadSoftIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M30 5 C20 5 12 15 12 25 C12 30 15 35 15 40 L15 50 C15 52 17 55 20 55 L40 55 C43 55 45 52 45 50 L45 40 C45 35 48 30 48 25 C48 15 40 5 30 5 M22 20 C24 20 25 22 25 24 C25 26 24 28 22 28 C20 28 19 26 19 24 C19 22 20 20 22 20 M38 20 C40 20 41 22 41 24 C41 26 40 28 38 28 C36 28 35 26 35 24 C35 22 36 20 38 20 M30 32 C26 32 23 35 23 38 L37 38 C37 35 34 32 30 32"
        opacity="0.4"
      />
    </svg>
  );
}

/** Ellipse-petaled rose with paw hint — used as animated header logo. */
export function RosePawLogoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-rose-paw.svg#icon-rose-paw" />
    </svg>
  );
}

/** Simple filled circle — used as large background watermark at very low opacity. */
export function RoseWatermarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <use href="/icons/icon-rose.svg#icon-rose" />
    </svg>
  );
}
