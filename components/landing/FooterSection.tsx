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
      <div className="container mx-auto px-lg py-2xl">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-xl mb-xl">
          {/* Brand Column */}
          <div className="footer__brand">
            <div className="flex items-center gap-sm mb-md">
              <RosePawIcon className="w-8 h-8 text-rhosyn-red" />
              <span className="font-display text-lg font-semibold">
                Rhosyn German Shepherds
              </span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              One of Australia&apos;s most successful German Shepherd kennels,
              breeding excellence since 1973. Located in the beautiful hills of
              Willunga, South Australia.
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="footer__links">
            <h4 className="font-display text-base font-semibold mb-md">
              Quick Links
            </h4>
            <ul className="space-y-sm">
              <li>
                <a
                  href="#heritage"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  Our Story
                </a>
              </li>
              <li>
                <a
                  href="#achievements"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  Achievements
                </a>
              </li>
              <li>
                <a
                  href="#dogs"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  Our Dogs
                </a>
              </li>
              <li>
                <a
                  href="#puppies"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  Puppies
                </a>
              </li>
              <li>
                <a
                  href="#health"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  Health Standards
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="footer__contact">
            <h4 className="font-display text-base font-semibold mb-md">
              Contact
            </h4>
            <ul className="space-y-sm">
              <li className="flex items-center gap-sm">
                <PhoneIcon className="w-4 h-4 text-white/50" />
                <a
                  href="tel:+61419212749"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  0419 212 749
                </a>
              </li>
              <li className="flex items-center gap-sm">
                <EmailIcon className="w-4 h-4 text-white/50" />
                <a
                  href="mailto:stephen@rhosyngsd.com"
                  className="text-white/70 text-sm hover:text-rhosyn-light transition-colors"
                >
                  stephen@rhosyngsd.com
                </a>
              </li>
              <li className="flex items-center gap-sm">
                <LocationIcon className="w-4 h-4 text-white/50" />
                <span className="text-white/70 text-sm">Willunga, SA 5172</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Affiliations Bar */}
        <div className="footer__affiliations py-lg border-t border-white/10 mb-lg">
          <h4 className="font-display text-base font-semibold mb-md text-center">
            Proud Members & Affiliations
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
            <div className="flex items-center justify-center gap-xs text-white/50 text-sm">
              <ShieldCheckIcon className="w-5 h-5 text-gold" />
              <span>GSDC of Australia</span>
            </div>
            <div className="flex items-center justify-center gap-xs text-white/50 text-sm">
              <ShieldCheckIcon className="w-5 h-5 text-gold" />
              <span>Dogs SA</span>
            </div>
            <div className="flex items-center justify-center gap-xs text-white/50 text-sm">
              <ShieldCheckIcon className="w-5 h-5 text-gold" />
              <span>ANKC Registered</span>
            </div>
            <div className="flex items-center justify-center gap-xs text-white/50 text-sm">
              <ShieldCheckIcon className="w-5 h-5 text-gold" />
              <span>GSD Club of SA</span>
            </div>
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="footer__bottom pt-lg border-t border-white/10">
          <p className="text-white/40 text-sm text-center">
            &copy; {currentYear} Rhosyn German Shepherds. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
