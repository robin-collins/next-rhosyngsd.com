import type { Metadata } from 'next';
import { Timeline, AboutSection } from '@/components/about';
import type { TimelineEvent } from '@/components/about';

/**
 * About Rhosyn German Shepherds Page
 *
 * Displays kennel history, philosophy, achievements, and milestones.
 * Content is managed through PayloadCMS AboutPages collection.
 */

export const metadata: Metadata = {
  title: 'About Rhosyn German Shepherds - Our Story',
  description:
    'Learn about Rhosyn German Shepherds kennel - our history since 1973, breeding philosophy, achievements, and commitment to excellence in German Shepherd breeding.',
  openGraph: {
    title: 'About Rhosyn German Shepherds - Our Story',
    description:
      'Discover the history and philosophy behind Rhosyn German Shepherds, a premier breeding kennel established in 1973.',
  },
};

interface AboutPage {
  id: string;
  title: string;
  slug: string;
  content: any;
  author: {
    id: string;
    name: string;
  };
  seo: {
    title?: string;
    description?: string;
  };
  order: number;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

/**
 * Fetch about pages from PayloadCMS via API
 */
async function getAboutPages(): Promise<AboutPage[]> {
  try {
    const apiUrl = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/about`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Revalidate every 24 hours (static content)
      next: {
        revalidate: 86400, // 24 hours
      },
    });

    if (!response.ok) {
      console.error('[About Page] Failed to fetch about pages:', response.status);
      return [];
    }

    const data = await response.json();
    return data.docs || [];
  } catch (error) {
    console.error('[About Page] Error fetching about pages:', error);
    return [];
  }
}

/**
 * Sample timeline data
 * In a real implementation, this could also come from PayloadCMS or be extracted from content
 */
const timelineEvents: TimelineEvent[] = [
  {
    year: '1973',
    title: 'Kennel Founded',
    description:
      'Rhosyn German Shepherds was established with a vision to breed exceptional German Shepherd Dogs that exemplify the breed standard.',
    category: 'founding',
  },
  {
    year: '1985',
    title: 'First Champion',
    description:
      'Our first champion dog achieved recognition at national level, marking a significant milestone in our breeding program.',
    category: 'achievement',
  },
  {
    year: '1995',
    title: 'International Recognition',
    description:
      'Rhosyn dogs began competing and winning at international shows, establishing our reputation globally.',
    category: 'achievement',
  },
  {
    year: '2005',
    title: 'Facility Expansion',
    description:
      'Expanded our facilities to provide even better care and training environments for our dogs.',
    category: 'expansion',
  },
  {
    year: '2015',
    title: 'Digital Database Launch',
    description:
      'Launched comprehensive pedigree database with over 50,000 records spanning multiple generations.',
    category: 'milestone',
  },
  {
    year: '2026',
    title: 'New Website',
    description:
      'Launched new modern website with enhanced pedigree tools and linebreeding analysis capabilities.',
    category: 'milestone',
  },
];

export default async function AboutPage() {
  const pages = await getAboutPages();

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="container">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="section-label justify-center mb-6">About Us</div>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-text-primary mb-6">
            About Rhosyn German Shepherds
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-rhosyn-red to-rhosyn-rose mx-auto mb-6" />
          <p className="text-xl text-text-secondary leading-relaxed">
            A legacy of excellence in German Shepherd breeding since 1973. Discover our story,
            philosophy, and commitment to preserving and enhancing this magnificent breed.
          </p>
        </div>

        {/* Kennel Logo/Photo Hero */}
        <div className="max-w-5xl mx-auto mb-16">
          <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[21/9]">
            <div className="absolute inset-0 bg-gradient-to-r from-gsd-charcoal via-gsd-black to-gsd-charcoal opacity-90" />
            <div className="relative h-full flex items-center justify-center p-12">
              <div className="text-center">
                <div className="font-display text-6xl md:text-8xl font-bold text-white mb-4 gold-shimmer">
                  Rhosyn
                </div>
                <p className="font-display text-2xl md:text-3xl text-text-on-dark italic">
                  German Shepherds
                </p>
                <div className="mt-8 flex items-center justify-center gap-4 text-gold-light">
                  <div className="h-px w-16 bg-gold" />
                  <span className="text-sm tracking-widest uppercase">Est. 1973</span>
                  <div className="h-px w-16 bg-gold" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* About Content Sections */}
        {pages.length > 0 ? (
          <div className="max-w-6xl mx-auto space-y-8 mb-16">
            {pages.map((page, index) => (
              <AboutSection
                key={page.id}
                title={page.title}
                content={page.content}
                order={page.order}
                variant={index % 3 === 1 ? 'highlight' : index % 3 === 2 ? 'dark' : 'default'}
              />
            ))}
          </div>
        ) : (
          // Fallback content if no pages are published
          <div className="max-w-6xl mx-auto space-y-8 mb-16">
            <AboutSection
              title="Our History"
              content={{
                root: {
                  children: [
                    {
                      type: 'paragraph',
                      children: [
                        {
                          type: 'text',
                          text: 'Since 1973, Rhosyn German Shepherds has been dedicated to breeding exceptional German Shepherd Dogs. Our kennel was founded on the principles of preserving breed type, temperament, and working ability while maintaining the highest health standards.',
                        },
                      ],
                    },
                    {
                      type: 'paragraph',
                      children: [
                        {
                          type: 'text',
                          text: 'Over the decades, we have produced numerous champions and working dogs that have excelled in conformation, obedience, and service work. Our breeding program focuses on genetic health, sound temperament, and classic German Shepherd beauty.',
                        },
                      ],
                    },
                  ],
                },
              }}
              variant="default"
            />

            <AboutSection
              title="Breeding Philosophy"
              content={{
                root: {
                  children: [
                    {
                      type: 'paragraph',
                      children: [
                        {
                          type: 'text',
                          text: 'Our breeding philosophy is built on three pillars: health, temperament, and conformation. We believe that a great German Shepherd must excel in all three areas to truly represent the breed.',
                        },
                      ],
                    },
                    {
                      type: 'paragraph',
                      children: [
                        {
                          type: 'text',
                          text: 'Every breeding decision is made with careful consideration of pedigree, health testing results, and temperament evaluation. We utilize linebreeding techniques responsibly to concentrate desirable traits while maintaining genetic diversity.',
                        },
                      ],
                    },
                  ],
                },
              }}
              variant="highlight"
            />

            <AboutSection
              title="Our Commitment"
              content={{
                root: {
                  children: [
                    {
                      type: 'paragraph',
                      children: [
                        {
                          type: 'text',
                          text: 'We are committed to the betterment of the German Shepherd breed. This means conducting comprehensive health testing, providing proper socialization and training, and ensuring every puppy goes to a suitable home.',
                        },
                      ],
                    },
                    {
                      type: 'paragraph',
                      children: [
                        {
                          type: 'text',
                          text: 'Our relationship with puppy buyers extends far beyond the sale. We provide lifetime support and guidance, and we maintain detailed records of every dog in our pedigree database.',
                        },
                      ],
                    },
                  ],
                },
              }}
              variant="dark"
            />
          </div>
        )}

        {/* Timeline Section */}
        <div className="max-w-7xl mx-auto mb-16">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl font-bold text-text-primary mb-4">
              Our Journey
            </h2>
            <p className="text-xl text-text-secondary">
              Key milestones in the history of Rhosyn German Shepherds
            </p>
          </div>

          <Timeline events={timelineEvents} />
        </div>

        {/* Team/Contact Info */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-rhosyn-red via-rhosyn-crimson to-gsd-charcoal rounded-2xl p-12 text-center shadow-xl">
            <h2 className="font-display text-4xl font-bold text-white mb-6">
              Get in Touch
            </h2>
            <p className="text-rose-tint text-lg mb-8 leading-relaxed">
              Whether you're interested in a puppy, have questions about our breeding program,
              or want to learn more about the German Shepherd breed, we'd love to hear from you.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/contact"
                className="btn btn-primary bg-white text-rhosyn-red hover:bg-cream"
              >
                Contact Us
              </a>
              <a
                href="/dogs"
                className="btn btn-ghost"
              >
                View Our Dogs
              </a>
            </div>

            {/* Contact Details */}
            <div className="mt-12 pt-8 border-t border-white/20">
              <div className="flex flex-wrap justify-center gap-8 text-text-on-dark">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span className="font-semibold">Call Us</span>
                </div>
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="font-semibold">Email Us</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
