"use client";

import {
  HipIcon,
  ShieldCheckIcon,
  DnaIcon,
  CertificateIcon,
  MedalIcon,
  TrophyIcon,
  RosetteIcon,
} from "@/components/icons";

interface HealthBadge {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}

interface Certification {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

interface HealthSectionProps {
  badges?: HealthBadge[];
  certifications?: Certification[];
}

const defaultBadges: HealthBadge[] = [
  {
    icon: HipIcon,
    title: "Hip Dysplasia",
    subtitle: "'A' Rating Required",
  },
  {
    icon: ShieldCheckIcon,
    title: "Elbow Dysplasia",
    subtitle: "'Z' Rating Cleared",
  },
  {
    icon: DnaIcon,
    title: "DM Testing",
    subtitle: "DNA Verified Clear",
  },
  {
    icon: CertificateIcon,
    title: "Breed Survey",
    subtitle: "90+ Dogs Surveyed",
  },
];

const defaultCertifications: Certification[] = [
  { icon: MedalIcon, label: "GSDC of Australia Member" },
  { icon: TrophyIcon, label: "HD Scheme Gold Medal" },
  { icon: RosetteIcon, label: "Service Medal Recipient" },
  { icon: ShieldCheckIcon, label: "DogsSA Registered" },
];

export default function HealthSection({
  badges = defaultBadges,
  certifications = defaultCertifications,
}: HealthSectionProps) {
  return (
    <section className="health py-3xl bg-white" id="health">
      <div className="px-lg container mx-auto">
        {/* Header */}
        <div className="health__header mb-2xl text-center">
          <span className="section-label justify-center">
            Health &amp; Standards
          </span>
          <h2 className="mb-md">Our Commitment to Health Excellence</h2>
          <p className="text-text-secondary mx-auto max-w-[700px]">
            Every breeding dog at Rhosyn undergoes comprehensive health testing.
            We are proud recipients of the GSDC of Australia Gold Medal for our
            participation in the X-ray scheme, and all our dogs are Breed
            Surveyed.
          </p>
        </div>

        {/* Health Badges Grid */}
        <div className="health__grid gap-lg grid grid-cols-2 lg:grid-cols-4">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.title}
                className="health-badge p-xl bg-soft-gray hover:bg-cream rounded text-center transition-all duration-300 hover:-translate-y-[5px] hover:shadow-md"
              >
                <div className="health-badge__icon mb-md mx-auto flex h-[60px] w-[60px] items-center justify-center rounded-full bg-white shadow-sm">
                  <Icon className="text-green-health h-[30px] w-[30px]" />
                </div>
                <h4 className="health-badge__title font-display text-text-primary mb-xs text-[1.1rem] font-semibold">
                  {badge.title}
                </h4>
                <p className="health-badge__subtitle text-text-muted text-[0.8rem]">
                  {badge.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* Certifications Bar */}
        <div className="health__certifications mt-2xl gap-lg flex flex-wrap justify-center">
          {certifications.map((cert) => {
            const Icon = cert.icon;
            return (
              <div
                key={cert.label}
                className="health__certification gap-sm px-lg py-sm bg-soft-gray text-text-secondary flex items-center rounded-full text-[0.85rem] font-medium"
              >
                <Icon className="text-gold h-5 w-5" />
                {cert.label}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
