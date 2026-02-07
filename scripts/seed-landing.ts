#!/usr/bin/env tsx
/**
 * Seed landing page collections (heritage-timeline, achievement-stats, testimonials)
 *
 * Usage:
 *   pnpm seed:landing
 *   tsx scripts/seed-landing.ts
 */

import { getPayload } from "payload";
import config from "../payload.config";

const timelineItems = [
  {
    year: "1973",
    title: "Rhosyn is founded in Willunga, SA",
    description:
      'Stephen & Christine name the kennel <strong>"Rhosyn"</strong> (Welsh for <em>rose</em>), honouring heritage and inspiring the deep <strong>Rhosyn Red</strong> pigmentation.',
    sortOrder: 1,
  },
  {
    year: "1980s\u201390s",
    title: "Champions & Surveys",
    description:
      "Rhosyn produces <strong>multiple Australian Champions</strong>, with <strong>dozens of animals Breed Surveyed</strong> for outstanding temperament and construction.",
    sortOrder: 2,
  },
  {
    year: "2000s",
    title: "National Recognition",
    description:
      "The kennel secures <strong>National & Main Breed Show class wins</strong>, group victories and the <strong>National Breeders Group</strong> title.",
    sortOrder: 3,
  },
  {
    year: "Today",
    title: "Health-Tested, Family-Focused",
    description:
      "With <strong>90+ Excellent graded</strong> dogs and <strong>120+ GSDC certified</strong>, Rhosyn continues breeding <strong>sound, confident companions</strong>.",
    sortOrder: 4,
  },
];

const achievementStats = [
  { icon: "calendar", number: 50, suffix: "+", label: "Years of Excellence", sortOrder: 1 },
  { icon: "rosette", number: 90, suffix: "+", label: "Excellent Graded Dogs", sortOrder: 2 },
  { icon: "trophy", number: 7, suffix: null, label: "National Class Winners", sortOrder: 3 },
  { icon: "medal", number: 20, suffix: "+", label: "Australian Champions", sortOrder: 4 },
  { icon: "certificate", number: 120, suffix: "+", label: "GSDC Certified", sortOrder: 5 },
];

const testimonials = [
  {
    quote:
      "Our Rhosyn German Shepherd has the most wonderful temperament. Stephen's knowledge and dedication to the breed is evident in every puppy he produces. The ongoing support we've received has been invaluable.",
    authorName: "The Mitchell Family",
    location: "Adelaide, South Australia",
    type: "companion" as const,
    featured: true,
    sortOrder: 1,
  },
  {
    quote:
      "Consistently producing dogs of excellent type and soundness. The commitment to health testing and breed survey gives us complete confidence. Our Rhosyn dog has been a consistent winner in the show ring.",
    authorName: "Sarah K.",
    location: "Melbourne, Victoria",
    type: "show" as const,
    featured: true,
    sortOrder: 2,
  },
  {
    quote:
      "We've had German Shepherds for 20 years, and our Rhosyn boy is simply the best we've ever owned. His temperament, structure, and that beautiful 'Rhosyn Red' pigmentation \u2014 he turns heads everywhere we go.",
    authorName: "James & Helen P.",
    location: "Perth, Western Australia",
    type: "companion" as const,
    featured: true,
    sortOrder: 3,
  },
];

async function main() {
  console.log("Seeding landing page collections...\n");

  const payload = await getPayload({ config });

  // Seed Heritage Timeline
  const existingTimeline = await payload.count({ collection: "heritage-timeline" });
  if (existingTimeline.totalDocs > 0) {
    console.log(`Heritage Timeline: ${existingTimeline.totalDocs} items already exist (skipping)`);
  } else {
    for (const item of timelineItems) {
      await payload.create({ collection: "heritage-timeline", data: item });
    }
    console.log(`Heritage Timeline: seeded ${timelineItems.length} items`);
  }

  // Seed Achievement Stats
  const existingStats = await payload.count({ collection: "achievement-stats" });
  if (existingStats.totalDocs > 0) {
    console.log(`Achievement Stats: ${existingStats.totalDocs} items already exist (skipping)`);
  } else {
    for (const item of achievementStats) {
      await payload.create({ collection: "achievement-stats", data: item });
    }
    console.log(`Achievement Stats: seeded ${achievementStats.length} items`);
  }

  // Seed Testimonials
  const existingTestimonials = await payload.count({ collection: "testimonials" });
  if (existingTestimonials.totalDocs > 0) {
    console.log(`Testimonials: ${existingTestimonials.totalDocs} items already exist (skipping)`);
  } else {
    for (const item of testimonials) {
      await payload.create({ collection: "testimonials", data: item });
    }
    console.log(`Testimonials: seeded ${testimonials.length} items`);
  }

  console.log("\nDone!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
