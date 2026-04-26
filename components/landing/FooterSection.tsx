import Link from "next/link";
import {
  RosePawIcon,
  PhoneIcon,
  EmailIcon,
  LocationIcon,
  ShieldCheckIcon,
} from "@/components/icons";

export default function FooterSection() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gsd-black text-white">
      <div className="px-lg py-2xl container mx-auto">
        {/* Main Footer Grid */}
        <div className="gap-xl mb-xl grid grid-cols-1 md:grid-cols-3">
          {/* Brand Column */}
          <div className="footer__brand">
            <div className="gap-sm mb-md flex items-center">
              <RosePawIcon className="text-rhosyn-light h-8 w-8" />
              <span className="font-display text-lg font-semibold">
                Rhosyn German Shepherds
              </span>
            </div>
            <p className="text-sm leading-relaxed text-white/70">
              Australia&apos;s most successful German Shepherd kennels, breeding
              excellence since 1973. Located in the beautiful hills of Willunga,
              South Australia.
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="footer__links">
            <h4 className="font-display mb-md text-base font-semibold">
              Quick Links
            </h4>
            <ul className="space-y-sm">
              <li>
                <Link
                  href="/#heritage"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/#achievements"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  Achievements
                </Link>
              </li>
              <li>
                <Link
                  href="/#dogs"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  Our Dogs
                </Link>
              </li>
              <li>
                <Link
                  href="/#puppies"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  Puppies
                </Link>
              </li>
              <li>
                <Link
                  href="/#health"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  Health Standards
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="footer__contact">
            <h4 className="font-display mb-md text-base font-semibold">
              Contact
            </h4>
            <ul className="space-y-sm">
              <li className="gap-sm flex items-center">
                <PhoneIcon className="h-4 w-4 text-white/50" />
                <a
                  href="tel:+61419212749"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  0419 212 749
                </a>
              </li>
              <li className="gap-sm flex items-center">
                <EmailIcon className="h-4 w-4 text-white/50" />
                <a
                  href="mailto:stephen@rhosyngsd.com"
                  className="hover:text-rhosyn-light text-sm text-white/70 transition-colors"
                >
                  stephen@rhosyngsd.com
                </a>
              </li>
              <li className="gap-sm flex items-center">
                <LocationIcon className="h-4 w-4 text-white/50" />
                <span className="text-sm text-white/70">Willunga, SA 5172</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Affiliations Bar */}
        <div className="footer__affiliations py-lg mb-lg border-t border-white/10">
          <h4 className="font-display mb-md text-center text-base font-semibold">
            Proud Members & Affiliations
          </h4>
          <div className="gap-md grid grid-cols-2 md:grid-cols-4">
            <div className="gap-xs flex items-center justify-center text-sm text-white/50">
              <ShieldCheckIcon className="text-gold h-5 w-5" />
              <span>GSDC of Australia</span>
            </div>
            <div className="gap-xs flex items-center justify-center text-sm text-white/50">
              <ShieldCheckIcon className="text-gold h-5 w-5" />
              <span>Dogs SA</span>
            </div>
            <div className="gap-xs flex items-center justify-center text-sm text-white/50">
              <ShieldCheckIcon className="text-gold h-5 w-5" />
              <span>ANKC Registered</span>
            </div>
            <div className="gap-xs flex items-center justify-center text-sm text-white/50">
              <ShieldCheckIcon className="text-gold h-5 w-5" />
              <span>GSD Club of SA</span>
            </div>
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="footer__bottom pt-lg border-t border-white/10">
          <p className="text-center text-sm text-white/40">
            &copy; {currentYear} Rhosyn German Shepherds. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
