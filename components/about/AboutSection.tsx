'use client';

import { useState } from 'react';

/**
 * AboutSection Component
 *
 * Section component for displaying rich text content from PayloadCMS.
 * Features smooth animations, image support, and responsive layout.
 */

interface AboutSectionProps {
  title: string;
  content: any; // Lexical rich text content from PayloadCMS
  order?: number;
  variant?: 'default' | 'dark' | 'highlight';
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: 'left' | 'right';
}

export function AboutSection({
  title,
  content,
  variant = 'default',
  imageUrl,
  imageAlt,
  imagePosition = 'right',
}: AboutSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Parse Lexical content to plain text/HTML
  // This is a simplified version - you may need to enhance it based on your content structure
  const renderContent = (lexicalContent: any) => {
    if (!lexicalContent) {
      return <p className="text-text-secondary">No content available</p>;
    }

    // If content is already a string, render it directly
    if (typeof lexicalContent === 'string') {
      return <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: lexicalContent }} />;
    }

    // If content is Lexical JSON format
    if (lexicalContent.root && lexicalContent.root.children) {
      return (
        <div className="space-y-4">
          {lexicalContent.root.children.map((node: any, index: number) => {
            if (node.type === 'paragraph') {
              return (
                <p key={index} className="text-text-secondary leading-relaxed">
                  {node.children?.map((child: any, childIndex: number) => {
                    if (child.type === 'text') {
                      return child.text;
                    }
                    return null;
                  })}
                </p>
              );
            }
            if (node.type === 'heading') {
              const HeadingTag = `h${node.tag}` as keyof JSX.IntrinsicElements;
              return (
                <HeadingTag key={index} className="font-display font-semibold text-text-primary mt-6 mb-3">
                  {node.children?.map((child: any) => child.text).join('')}
                </HeadingTag>
              );
            }
            return null;
          })}
        </div>
      );
    }

    return <p className="text-text-secondary">Content format not supported</p>;
  };

  // Variant styles
  const variantStyles = {
    default: 'bg-warm-white border-soft-gray',
    dark: 'bg-gsd-charcoal text-text-on-dark border-gsd-black',
    highlight: 'bg-gradient-to-br from-rose-tint to-cream border-rhosyn-light',
  };

  const textColorByVariant = {
    default: 'text-text-primary',
    dark: 'text-white',
    highlight: 'text-text-primary',
  };

  return (
    <section className={`rounded-lg border ${variantStyles[variant]} overflow-hidden transition-all duration-300`}>
      {/* Section Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-8 flex items-center justify-between hover:bg-opacity-90 transition-colors duration-200"
        aria-expanded={isExpanded}
      >
        <h2 className={`font-display text-3xl font-semibold ${textColorByVariant[variant]}`}>
          {title}
        </h2>
        <svg
          className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''} ${
            variant === 'dark' ? 'text-white' : 'text-text-primary'
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Section Content */}
      <div
        className={`transition-all duration-300 ease-elegant overflow-hidden ${
          isExpanded ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-8 pb-8">
          {/* Content with optional image */}
          {imageUrl ? (
            <div
              className={`grid md:grid-cols-2 gap-8 items-start ${
                imagePosition === 'left' ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Image */}
              <div className={`${imagePosition === 'left' ? 'md:order-1' : 'md:order-2'}`}>
                <div className="relative rounded-lg overflow-hidden shadow-md aspect-[4/3]">
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              {/* Content */}
              <div className={`${imagePosition === 'left' ? 'md:order-2' : 'md:order-1'}`}>
                {renderContent(content)}
              </div>
            </div>
          ) : (
            // Content only
            <div className="max-w-4xl">{renderContent(content)}</div>
          )}

          {/* Decorative accent line */}
          <div
            className={`mt-8 w-24 h-1 rounded-full ${
              variant === 'dark'
                ? 'bg-gradient-to-r from-rhosyn-red to-gold'
                : 'bg-gradient-to-r from-rhosyn-red to-rhosyn-rose'
            }`}
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
