import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function RoseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M50,10c-5,0-9,4-9,9c0,3,1.5,5.7,3.8,7.4C38.5,28.7,34,35.6,34,43.5c0,0.2,0,0.3,0,0.5C25.6,46.7,20,54.6,20,64c0,13.8,11.2,25,25,25h10c13.8,0,25-11.2,25-25c0-9.4-5.6-17.3-14-20c0-0.2,0-0.3,0-0.5c0-7.9-4.5-14.8-10.8-17.1C57.5,24.7,59,22,59,19C59,14,55,10,50,10z M50,16c1.7,0,3,1.3,3,3s-1.3,3-3,3s-3-1.3-3-3S48.3,16,50,16z M50,28c6.6,0,12,5.4,12,12c0,0.7-0.1,1.4-0.2,2.1C57.8,41.4,54,41,50,41s-7.8,0.4-11.8,1.1C38.1,41.4,38,40.7,38,40C38,33.4,43.4,28,50,28z M50,47c11,0,20,7.2,20,16c0,10.5-8.5,19-19,19H49c-10.5,0-19-8.5-19-19C30,54.2,39,47,50,47z"
      />
      <ellipse
        fill="currentColor"
        cx="50"
        cy="63"
        rx="12"
        ry="10"
        opacity="0.3"
      />
    </svg>
  );
}

export function RosePawIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M50,5c-4,0-7,3-7,7c0,2.4,1.2,4.5,3,5.8C40.2,20.4,36,26.5,36,33.5c0,0.5,0,1,0.1,1.5C28.6,37.5,24,44.4,24,52.5C24,64.4,33.6,74,45.5,74h9c11.9,0,21.5-9.6,21.5-21.5c0-8.1-4.6-15-12.1-17.5c0.1-0.5,0.1-1,0.1-1.5c0-7-4.2-13.1-10-15.7c1.8-1.3,3-3.4,3-5.8C57,8,54,5,50,5z M50,10c1.1,0,2,0.9,2,2s-0.9,2-2,2s-2-0.9-2-2S48.9,10,50,10z M50,22c5.5,0,10,4.5,10,10c0,1-0.2,2-0.5,3C56.2,34.4,53.2,34,50,34s-6.2,0.4-9.5,1c-0.3-1-0.5-2-0.5-3C40,26.5,44.5,22,50,22z"
      />
      <circle fill="currentColor" cx="35" cy="85" r="6" />
      <circle fill="currentColor" cx="65" cy="85" r="6" />
      <circle fill="currentColor" cx="25" cy="78" r="4" />
      <circle fill="currentColor" cx="75" cy="78" r="4" />
      <ellipse fill="currentColor" cx="50" cy="92" rx="10" ry="6" />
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
    <svg viewBox="0 0 50 50" aria-hidden="true" {...props}>
      <ellipse fill="currentColor" cx="25" cy="35" rx="12" ry="10" />
      <circle fill="currentColor" cx="12" cy="20" r="6" />
      <circle fill="currentColor" cx="38" cy="20" r="6" />
      <circle fill="currentColor" cx="6" cy="32" r="5" />
      <circle fill="currentColor" cx="44" cy="32" r="5" />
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
    <svg viewBox="0 0 50 50" aria-hidden="true" {...props}>
      <ellipse cx="25" cy="18" rx="8" ry="10" fill="currentColor" opacity="0.9" />
      <ellipse cx="17" cy="22" rx="7" ry="9" fill="currentColor" opacity="0.85" transform="rotate(-30 17 22)" />
      <ellipse cx="33" cy="22" rx="7" ry="9" fill="currentColor" opacity="0.85" transform="rotate(30 33 22)" />
      <ellipse cx="15" cy="30" rx="6" ry="8" fill="currentColor" opacity="0.8" transform="rotate(-50 15 30)" />
      <ellipse cx="35" cy="30" rx="6" ry="8" fill="currentColor" opacity="0.8" transform="rotate(50 35 30)" />
      <circle cx="25" cy="26" r="5" fill="currentColor" />
      <ellipse cx="25" cy="42" rx="4" ry="3" fill="currentColor" opacity="0.7" />
      <circle cx="18" cy="38" r="2.5" fill="currentColor" opacity="0.6" />
      <circle cx="32" cy="38" r="2.5" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

/** Simple filled circle — used as large background watermark at very low opacity. */
export function RoseWatermarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <circle cx="50" cy="50" r="45" fill="currentColor" />
    </svg>
  );
}
