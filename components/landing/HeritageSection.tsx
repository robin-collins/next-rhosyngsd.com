"use client";

import Image from "next/image";

// Default timeline items - can be replaced with PayloadCMS data
const defaultTimelineItems = [
  {
    year: "1973",
    title: "Rhosyn is founded in Willunga, SA",
    description:
      'Stephen & Christine name the kennel <strong>"Rhosyn"</strong> (Welsh for <em>rose</em>), honouring heritage and inspiring the deep <strong>Rhosyn Red</strong> pigmentation.',
  },
  {
    year: "1980s–90s",
    title: "Champions & Surveys",
    description:
      "Rhosyn produces <strong>multiple Australian Champions</strong>, with <strong>dozens of animals Breed Surveyed</strong> for outstanding temperament and construction.",
  },
  {
    year: "2000s",
    title: "National Recognition",
    description:
      "The kennel secures <strong>National & Main Breed Show class wins</strong>, group victories and the <strong>National Breeders Group</strong> title.",
  },
  {
    year: "Today",
    title: "Health-Tested, Family-Focused",
    description:
      "With <strong>90+ Excellent graded</strong> dogs and <strong>120+ GSDC certified</strong>, Rhosyn continues breeding <strong>sound, confident companions</strong>.",
  },
];

interface TimelineItem {
  year: string;
  title: string;
  description: string;
}

interface HeritageSectionProps {
  timelineItems?: TimelineItem[];
  yearsOfExcellence?: number;
}

// Timeline Icon SVG
function TimelineIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 21h14M6 18 7 5.5A3.5 3.5 0 0 1 10.5 2h3A3.5 3.5 0 0 1 17 5.5L18 18"
      />
    </svg>
  );
}

// GSD Head placeholder icon
function GSDHeadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 60" aria-hidden="true">
      {/* Simplified GSD head silhouette */}
      <path
        fill="currentColor"
        d="M30 5 C20 5 12 15 12 25 C12 30 15 35 15 40 L15 50 C15 52 17 55 20 55 L40 55 C43 55 45 52 45 50 L45 40 C45 35 48 30 48 25 C48 15 40 5 30 5 M22 20 C24 20 25 22 25 24 C25 26 24 28 22 28 C20 28 19 26 19 24 C19 22 20 20 22 20 M38 20 C40 20 41 22 41 24 C41 26 40 28 38 28 C36 28 35 26 35 24 C35 22 36 20 38 20 M30 32 C26 32 23 35 23 38 L37 38 C37 35 34 32 30 32"
        opacity="0.4"
      />
    </svg>
  );
}

export default function HeritageSection({
  timelineItems = defaultTimelineItems,
  yearsOfExcellence = 50,
}: HeritageSectionProps) {
  return (
    <section className="heritage py-3xl bg-cream relative overflow-hidden" id="heritage">
      {/* Background Rose Watermark */}
      <div
        className="heritage__bg-rose absolute -right-[100px] top-1/2 -translate-y-1/2 w-[400px] h-[400px] opacity-[0.03]"
        aria-hidden="true"
      >
        {/* Rose SVG placeholder */}
        <svg viewBox="0 0 100 100" className="w-full h-full text-rhosyn-red">
          <circle cx="50" cy="50" r="45" fill="currentColor" />
        </svg>
      </div>

      <div className="container mx-auto px-lg">
        <div className="heritage__grid grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[1fr_1.2fr_0.8fr] gap-2xl items-center">
          {/* Image Column */}
          <div className="heritage__image-wrapper relative">
            <div className="relative">
              <Image
                src="https://images.unsplash.com/photo-1568572933382-74d440642117?w=800&q=80"
                alt="German Shepherd in natural Australian landscape"
                width={800}
                height={600}
                className="heritage__image w-full h-[500px] object-cover rounded shadow-xl"
                loading="lazy"
              />
              {/* Red Accent Box */}
              <div
                className="heritage__image-accent absolute -bottom-5 -right-5 w-[200px] h-[200px] rounded -z-10"
                style={{
                  background: "linear-gradient(135deg, var(--rhosyn-red), var(--rhosyn-crimson))",
                }}
              />
              {/* Years Badge */}
              <div className="heritage__years-badge absolute top-lg right-lg w-[100px] h-[100px] bg-gold rounded-full flex flex-col items-center justify-center shadow-gold">
                <span className="font-display text-[2.5rem] font-bold text-gsd-black leading-none">
                  {yearsOfExcellence}+
                </span>
                <span className="text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-gsd-black">
                  Years
                </span>
              </div>
            </div>
          </div>

          {/* Content Column */}
          <div className="heritage__content">
            <span className="section-label">Our Heritage</span>
            <h2 className="mb-lg">A Legacy of Excellence Since 1973</h2>

            <p className="text-text-secondary mb-md">
              Rhosyn Kennels was founded by Stephen & Christine Collins in the
              picturesque hills of Willunga, South Australia. The name
              &ldquo;Rhosyn&rdquo; — Welsh for &ldquo;rose&rdquo; — reflects our
              heritage and has become synonymous with the richly pigmented black
              and tan German Shepherds we&apos;re renowned for producing.
            </p>

            <p className="text-text-secondary mb-md">
              Our journey began with a valuable lesson: our first German Shepherd
              was nervous in temperament. From that experience,{" "}
              <strong>soundness of character</strong> became our paramount
              breeding principle — a philosophy that has guided us through five
              decades of breeding excellence.
            </p>

            <p className="text-text-secondary mb-xl">
              Today, Rhosyn stands as one of Australia&apos;s most successful
              kennels, with an unmatched record of achievements including 90+
              Excellent graded animals, 7 National Class Winners, and 20+
              Australian Champions.
            </p>

            {/* Founder Info */}
            <div className="heritage__founder flex items-center gap-md pt-lg border-t border-black/10">
              <div className="w-[60px] h-[60px] rounded-full bg-soft-gray border-3 border-gold flex items-center justify-center overflow-hidden">
                <GSDHeadIcon className="w-full h-full text-gsd-tan" />
              </div>
              <div className="heritage__founder-info flex-1">
                <p className="font-display text-[1.1rem] font-semibold text-text-primary">
                  Stephen & Christine Collins
                </p>
                <p className="text-[0.8rem] text-text-muted">
                  Founders, Rhosyn German Shepherds
                </p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <aside
            className="timeline rounded-2xl p-6 relative overflow-hidden h-fit"
            style={{
              background: "rgba(26, 26, 26, 0.95)",
              boxShadow: "0 22px 55px rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(212, 175, 55, 0.4)",
            }}
            aria-label="Rhosyn Kennels timeline"
          >
            {/* Background R */}
            <span
              className="absolute right-2 -bottom-8 font-display text-[8rem] font-bold pointer-events-none"
              style={{ color: "rgba(255, 255, 255, 0.02)" }}
              aria-hidden="true"
            >
              R
            </span>

            {/* Header */}
            <div className="timeline__header flex items-center justify-between gap-4 mb-5">
              <div>
                <div className="text-[0.7rem] tracking-[0.2em] uppercase text-cream/70">
                  Legacy Timeline
                </div>
                <div className="font-display text-[1.1rem] font-semibold text-white mt-1">
                  From Welsh Rose to Rhosyn Red
                </div>
              </div>
              <TimelineIcon className="w-7 h-7 text-gold" />
            </div>

            {/* Timeline Items */}
            <div
              className="timeline__items relative pl-3 ml-2"
              style={{ borderLeft: "1px solid rgba(212, 175, 55, 0.35)" }}
            >
              {timelineItems.map((item, index) => (
                <article
                  key={item.year}
                  className={`timeline__item relative pl-4 ${
                    index < timelineItems.length - 1 ? "mb-4" : ""
                  }`}
                >
                  {/* Marker dot */}
                  <div
                    className="timeline__item-marker absolute -left-[0.85rem] top-[0.2rem] w-3 h-3 rounded-full bg-gold"
                    style={{ boxShadow: "0 0 0 4px rgba(212, 175, 55, 0.2)" }}
                    aria-hidden="true"
                  />
                  <div className="text-[0.65rem] uppercase tracking-[0.18em] text-cream/65 mb-[0.15rem]">
                    {item.year}
                  </div>
                  <div className="text-[0.95rem] font-semibold text-white mb-1">
                    {item.title}
                  </div>
                  <div
                    className="text-[0.8rem] text-[rgba(250,240,230,0.85)] leading-[1.5] timeline-body"
                    dangerouslySetInnerHTML={{ __html: item.description }}
                  />
                </article>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
