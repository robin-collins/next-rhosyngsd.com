"use client";

import Image from "next/image";
import {
  CertificateIcon,
  HeartPawIcon,
  ShieldCheckIcon,
} from "@/components/icons";

interface PuppiesSectionProps {
  priceRange?: string;
}

export default function PuppiesSection({
  priceRange = "$3,000 - $3,500",
}: PuppiesSectionProps) {
  return (
    <section className="py-3xl relative overflow-hidden" id="puppies">
      {/* Rose-to-cream gradient background */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(135deg, var(--rose-tint) 0%, var(--cream-light) 50%, var(--cream) 100%)",
        }}
      />

      <div className="px-lg container mx-auto">
        <div className="gap-3xl grid grid-cols-1 items-center lg:grid-cols-2">
          {/* Content Column */}
          <div>
            <span className="section-label text-rhosyn-red">
              Available Puppies
            </span>
            <h2 className="mb-lg">Your Journey to a Rhosyn Companion</h2>
            <p className="text-text-secondary mb-xl">
              Each Rhosyn puppy is bred with over 50 years of expertise,
              health-tested parents, and our unwavering commitment to
              temperament and type. We take immense pride in matching the right
              puppy to each family.
            </p>

            {/* Info Cards */}
            <div className="space-y-md mb-xl">
              {/* Registration Options */}
              <div className="gap-md p-md flex items-start rounded border border-black/5 bg-white/60 shadow-sm">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center">
                  <CertificateIcon className="text-rhosyn-red h-10 w-10" />
                </div>
                <div className="flex-1">
                  <h4 className="text-text-primary mb-1 font-semibold">
                    Registration Options
                  </h4>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    <strong>Main Register (Blue Pedigree):</strong> Show,
                    breeding, and trials.
                    <br />
                    <strong>Limited Register (Orange):</strong> Companion and
                    trials only.
                  </p>
                </div>
              </div>

              {/* What's Included */}
              <div className="gap-md p-md flex items-start rounded border border-black/5 bg-white/60 shadow-sm">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center">
                  <HeartPawIcon className="text-rhosyn-red h-10 w-10" />
                </div>
                <div className="flex-1">
                  <h4 className="text-text-primary mb-1 font-semibold">
                    What&apos;s Included
                  </h4>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    ANKC Pedigree papers, microchipping, first vaccinations,
                    extensive puppy pack, and ongoing breeder support for life.
                  </p>
                </div>
              </div>

              {/* Health Guarantees */}
              <div className="gap-md p-md flex items-start rounded border border-black/5 bg-white/60 shadow-sm">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center">
                  <ShieldCheckIcon className="text-rhosyn-red h-10 w-10" />
                </div>
                <div className="flex-1">
                  <h4 className="text-text-primary mb-1 font-semibold">
                    Health Guarantees
                  </h4>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    Both parents Breed Surveyed, HD &apos;A&apos; rated, Elbow
                    &apos;Z&apos; cleared, and DM (Degenerative Myelopathy) DNA
                    tested.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div>
              <a
                href="mailto:stephen@rhosyngsd.com?subject=Puppy%20Waiting%20List%20-%20Rhosyn%20German%20Shepherds&body=Hello%20Stephen%2C%0A%0AI%20would%20like%20to%20join%20the%20waiting%20list%20for%20a%20Rhosyn%20puppy.%0A%0AMy%20details%3A%0AName%3A%20%0APhone%3A%20%0ALocation%3A%20%0A%0APreference%3A%0A%5B%20%5D%20Male%0A%5B%20%5D%20Female%0A%5B%20%5D%20Either%0A%0APurpose%3A%0A%5B%20%5D%20Companion%0A%5B%20%5D%20Show%20%26%20Breeding%0A%5B%20%5D%20Working%2FTrials%0A%0AThank%20you."
                className="btn btn-primary"
              >
                Join Waiting List
              </a>
            </div>
          </div>

          {/* Image Column */}
          <div className="relative">
            <div className="relative">
              <Image
                src="/images/photo-1612536057832-2ff7ead58194?w=800&q=80"
                alt="German Shepherd puppy with mother"
                width={800}
                height={600}
                className="h-[500px] w-full rounded object-cover shadow-xl lg:h-[600px]"
                loading="lazy"
              />

              {/* Price Badge Overlay */}
              <div className="bottom-lg left-lg border-rhosyn-red/20 absolute rounded-lg border bg-white/95 px-6 py-4 shadow-xl backdrop-blur-sm">
                <p className="text-text-muted mb-1 text-xs font-semibold tracking-wider uppercase">
                  Starting From
                </p>
                <p className="font-display text-rhosyn-red text-2xl font-bold">
                  {priceRange}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
