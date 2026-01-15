import Link from "next/link";
import { slugify } from "@/lib/slugify";

interface LexicalNode {
  type: string;
  text?: string;
  children?: LexicalNode[];
}

interface LexicalDefinition {
  root?: {
    children?: LexicalNode[];
  };
}

export interface EncyclopediaTerm {
  id: number;
  term: string;
  definition: LexicalDefinition; // Lexical richText format
  category: "german" | "anatomy" | "breeding" | "show" | "general";
  pronunciation?: string;
  relatedTerms?: Array<{
    id: number;
    term: string;
  }>;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TermCardProps {
  term: EncyclopediaTerm;
  showCategory?: boolean;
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

export function TermCard({ term, showCategory = true }: TermCardProps) {
  const slug = slugify(term.term);

  // Extract plain text from Lexical richText format
  const getPlainTextDefinition = (definition: LexicalDefinition): string => {
    if (!definition?.root?.children) return "";

    const extractText = (node: LexicalNode): string => {
      if (node.type === "text") return node.text ?? "";
      if (node.children) {
        return node.children.map(extractText).join("");
      }
      return "";
    };

    const text = definition.root.children.map(extractText).join(" ");
    return text.length > 200 ? `${text.slice(0, 200)}...` : text;
  };

  const plainTextDef = getPlainTextDefinition(term.definition);

  return (
    <Link
      href={`/encyclopedia/${slug}`}
      className="block rounded-lg border border-zinc-200 bg-white p-6 transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
    >
      <div className="mb-2 flex items-start justify-between gap-4">
        <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {term.term}
        </h3>
        {showCategory && (
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
              CATEGORY_COLORS[term.category]
            }`}
          >
            {CATEGORY_LABELS[term.category]}
          </span>
        )}
      </div>

      {term.pronunciation && (
        <p className="mb-2 text-sm text-zinc-600 italic dark:text-zinc-400">
          {term.pronunciation}
        </p>
      )}

      <p className="text-sm text-zinc-600 dark:text-zinc-400">{plainTextDef}</p>

      {term.relatedTerms && term.relatedTerms.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {term.relatedTerms.slice(0, 3).map((related) => (
            <span
              key={related.id}
              className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {related.term}
            </span>
          ))}
          {term.relatedTerms.length > 3 && (
            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              +{term.relatedTerms.length - 3} more
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
