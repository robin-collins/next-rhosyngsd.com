import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { slugify } from "@/lib/slugify";
import type { EncyclopediaTerm } from "@/components/encyclopedia/TermCard";
import React from "react";

interface EncyclopediaTermPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const CATEGORY_LABELS = {
  german: "German Terminology",
  anatomy: "Canine Anatomy",
  breeding: "Breeding Terms",
  show: "Show & Titles",
  general: "General",
} as const;

const CATEGORY_COLORS = {
  german: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  anatomy: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  breeding:
    "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  show: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  general: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300",
} as const;

// Fetch a single encyclopedia term
async function getEncyclopediaTerm(
  slug: string,
): Promise<EncyclopediaTerm | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/encyclopedia?limit=500`, {
      next: { revalidate: 86400 }, // Revalidate every 24 hours
    });

    if (!response.ok) {
      console.error("Failed to fetch encyclopedia terms:", response.statusText);
      return null;
    }

    const data = await response.json();
    const terms: EncyclopediaTerm[] = data.terms || [];

    // Find the term by matching slug
    const term = terms.find((t) => slugify(t.term) === slug);
    return term || null;
  } catch (error) {
    console.error("Error fetching encyclopedia term:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: EncyclopediaTermPageProps): Promise<Metadata> {
  const { slug } = await params;
  const term = await getEncyclopediaTerm(slug);

  if (!term) {
    return {
      title: "Term Not Found",
    };
  }

  // Extract plain text from Lexical richText for description
  interface LexicalNode {
    type?: string;
    text?: string;
    children?: LexicalNode[];
  }

  interface LexicalContent {
    root?: {
      children?: LexicalNode[];
    };
  }

  const getPlainText = (definition: LexicalContent): string => {
    if (!definition?.root?.children) return "";
    const extractText = (node: LexicalNode): string => {
      if (node.type === "text") return node.text || "";
      if (node.children) return node.children.map(extractText).join("");
      return "";
    };
    return definition.root.children.map(extractText).join(" ").slice(0, 160);
  };

  return {
    title: `${term.term} - Encyclopedia`,
    description: getPlainText(term.definition) || `Learn about ${term.term}`,
    keywords: [
      term.term,
      CATEGORY_LABELS[term.category],
      "German Shepherd",
      "terminology",
    ],
  };
}

// Render Lexical richText content as HTML
interface RenderLexicalNode {
  type?: string;
  text?: string;
  format?: number;
  tag?: string;
  children?: RenderLexicalNode[];
  listType?: string;
  url?: string;
}

interface RenderLexicalContent {
  root?: {
    children?: RenderLexicalNode[];
  };
}

function renderLexicalContent(content: RenderLexicalContent): React.ReactNode {
  if (!content?.root?.children) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        No definition available.
      </p>
    );
  }

  const renderNode = (
    node: RenderLexicalNode,
    index: number,
  ): React.ReactNode => {
    if (node.type === "text") {
      let text: React.ReactNode = node.text || "";

      // Apply text formatting
      if (node.format) {
        if (node.format & 1) text = <strong key={index}>{text}</strong>; // bold
        if (node.format & 2) text = <em key={index}>{text}</em>; // italic
        if (node.format & 4) text = <s key={index}>{text}</s>; // strikethrough
        if (node.format & 8) text = <u key={index}>{text}</u>; // underline
        if (node.format & 16) text = <code key={index}>{text}</code>; // code
      }

      return text;
    }

    if (node.type === "paragraph") {
      return (
        <p key={index} className="mb-4 text-zinc-700 dark:text-zinc-300">
          {node.children?.map(renderNode)}
        </p>
      );
    }

    if (node.type === "heading") {
      const tag = node.tag || "h2";
      const className =
        tag === "h2"
          ? "mb-3 mt-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50"
          : "mb-2 mt-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50";

      return React.createElement(
        `h${tag}`,
        { key: index, className },
        node.children?.map(renderNode),
      );
    }

    if (node.type === "list") {
      const listTag = node.listType === "bullet" ? "ul" : "ol";
      return React.createElement(
        listTag,
        {
          key: index,
          className:
            "mb-4 ml-6 list-disc space-y-2 text-zinc-700 dark:text-zinc-300",
        },
        node.children?.map(renderNode),
      );
    }

    if (node.type === "listitem") {
      return <li key={index}>{node.children?.map(renderNode)}</li>;
    }

    if (node.type === "link") {
      const isExternal = node.url?.startsWith("http") ?? false;
      return (
        <a
          key={index}
          href={node.url}
          className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
        >
          {node.children?.map(renderNode)}
        </a>
      );
    }

    // Default: render children if present
    if (node.children) {
      return <span key={index}>{node.children.map(renderNode)}</span>;
    }

    return null;
  };

  return (
    <div className="prose dark:prose-invert max-w-none">
      {content.root.children.map(renderNode)}
    </div>
  );
}

export default async function EncyclopediaTermPage({
  params,
}: EncyclopediaTermPageProps) {
  const { slug } = await params;
  const term = await getEncyclopediaTerm(slug);

  if (!term) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      {/* Header */}
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <Link
            href="/encyclopedia"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Encyclopedia
          </Link>

          <div className="mb-4 flex items-start justify-between gap-4">
            <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
              {term.term}
            </h1>
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                CATEGORY_COLORS[term.category]
              }`}
            >
              {CATEGORY_LABELS[term.category]}
            </span>
          </div>

          {term.pronunciation && (
            <p className="text-lg text-zinc-600 italic dark:text-zinc-400">
              Pronunciation: {term.pronunciation}
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Definition
          </h2>
          <div className="text-base leading-relaxed">
            {renderLexicalContent(term.definition)}
          </div>
        </div>

        {/* Related Terms */}
        {term.relatedTerms && term.relatedTerms.length > 0 && (
          <div className="mt-8 rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Related Terms
            </h2>
            <div className="flex flex-wrap gap-3">
              {term.relatedTerms.map((related) => (
                <Link
                  key={related.id}
                  href={`/encyclopedia/${slugify(related.term)}`}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {related.term}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
