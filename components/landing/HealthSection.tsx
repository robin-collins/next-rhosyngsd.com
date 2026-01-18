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
      <div className="container mx-auto px-lg">
        {/* Header */}
        <div className="health__header text-center mb-2xl fade-in">
          <span className="section-label justify-center">
            Health &amp; Standards
          </span>
          <h2 className="mb-md">Our Commitment to Health Excellence</h2>
          <p className="text-text-secondary max-w-[700px] mx-auto">
            Every breeding dog at Rhosyn undergoes comprehensive health testing.
            We are proud recipients of the GSDC of Australia Gold Medal for our
            participation in the X-ray scheme, and all our dogs are Breed
            Surveyed.
          </p>
        </div>

        {/* Health Badges Grid */}
        <div className="health__grid grid grid-cols-2 lg:grid-cols-4 gap-lg">
          {badges.map((badge, index) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.title}
                className="health-badge text-center p-xl bg-soft-gray rounded transition-all duration-300 hover:bg-cream hover:-translate-y-[5px] hover:shadow-md fade-in"
                style={{ animationDelay: `${(index + 1) * 0.1}s` }}
              >
                <div className="health-badge__icon w-[60px] h-[60px] mx-auto mb-md bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Icon className="w-[30px] h-[30px] text-green-health" />
                </div>
                <h4 className="health-badge__title font-display text-[1.1rem] font-semibold text-text-primary mb-xs">
                  {badge.title}
                </h4>
                <p className="health-badge__subtitle text-[0.8rem] text-text-muted">
                  {badge.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* Certifications Bar */}
        <div className="health__certifications mt-2xl flex flex-wrap justify-center gap-lg fade-in">
          {certifications.map((cert) => {
            const Icon = cert.icon;
            return (
              <div
                key={cert.label}
                className="health__certification flex items-center gap-sm px-lg py-sm bg-soft-gray rounded-full text-[0.85rem] font-medium text-text-secondary"
              >
                <Icon className="w-5 h-5 text-gold" />
                {cert.label}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
