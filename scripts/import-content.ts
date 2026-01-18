/**
 * Import migrated content JSON files into PayloadCMS
 *
 * Usage: pnpm tsx scripts/import-content.ts [--dry-run]
 */

import { getPayload, Payload } from "payload";
import config from "../payload.config";
import fs from "fs";
import path from "path";

const MIGRATION_DIR = "./migration-output";

interface Article {
  title: string;
  slug: string;
  subtitle?: string;
  category?: string;
  active: boolean;
  header?: string;
  content: string;
  footer?: string;
  signature?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  _migrationId: number;
}

interface AboutPage {
  title: string;
  slug: string;
  content: string;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: string;
  _migrationId: number;
}

interface FAQEntry {
  question: string;
  answer: string;
  order: number;
}

interface FAQCategory {
  name: string;
  slug: string;
  order: number;
  entries: FAQEntry[];
}

interface EncyclopediaSection {
  title: string;
  content: string;
}

interface EncyclopediaEntry {
  term: string;
  slug: string;
  description?: string;
  definition?: string;
  sections?: EncyclopediaSection[];
  category?: string;
  relatedTerms?: string[];
  _migrationId: number;
}

async function loadJson<T>(filename: string): Promise<T[]> {
  const filepath = path.join(MIGRATION_DIR, filename);
  if (!fs.existsSync(filepath)) {
    console.log(`  ⚠ File not found: ${filepath}`);
    return [];
  }
  const data = fs.readFileSync(filepath, "utf-8");
  return JSON.parse(data);
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .trim();
}

// Convert plain text to Lexical richText format
function textToLexical(text: string): object {
  const plainText = stripHtml(text);
  const paragraphs = plainText.split(/\n\n+/).filter((p) => p.trim());

  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      children: paragraphs.map((para) => ({
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        children: [
          {
            type: "text",
            format: 0,
            style: "",
            mode: "normal",
            text: para.trim(),
            detail: 0,
            version: 1,
          },
        ],
        direction: "ltr",
      })),
      direction: "ltr",
    },
  };
}

// Map legacy category to new schema values
function mapArticleCategory(legacyCategory?: string): string {
  const mapping: Record<string, string> = {
    default: "general",
    health: "health",
    standards: "standards",
    dentition: "dentition",
  };
  return mapping[legacyCategory || "default"] || "general";
}

function mapEncyclopediaCategory(legacyCategory?: string): string {
  const mapping: Record<string, string> = {
    german: "german",
    anatomy: "anatomy",
    breeding: "breeding",
    show: "show",
  };
  return mapping[legacyCategory || ""] || "general";
}

async function getFirstUserId(payload: Payload): Promise<string | null> {
  const users = await payload.find({ collection: "users", limit: 1 });
  return users.docs[0]?.id?.toString() || null;
}

async function importArticles(
  payload: Payload,
  dryRun: boolean,
  authorId: string,
) {
  console.log("\n📄 Importing Articles...");
  const articles = await loadJson<Article>("articles.json");

  let imported = 0;
  let skipped = 0;

  for (const article of articles) {
    try {
      const existing = await payload.find({
        collection: "articles",
        where: { slug: { equals: article.slug } },
        limit: 1,
      });

      if (existing.docs.length > 0) {
        console.log(`  ⏭ Skipping (exists): ${article.title}`);
        skipped++;
        continue;
      }

      if (dryRun) {
        console.log(`  [DRY RUN] Would import: ${article.title}`);
        imported++;
        continue;
      }

      const fullContent = [article.header, article.content, article.footer]
        .filter(Boolean)
        .join("\n\n");

      await payload.create({
        collection: "articles",
        data: {
          title: article.title,
          slug: article.slug,
          excerpt: article.subtitle ? stripHtml(article.subtitle) : undefined,
          content: textToLexical(fullContent),
          category: mapArticleCategory(article.category),
          author: authorId,
          status: article.active ? "published" : "draft",
          publishedAt: article.publishedAt || undefined,
        },
      });

      console.log(`  ✅ Imported: ${article.title}`);
      imported++;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`  ❌ Error "${article.title}": ${message}`);
    }
  }

  console.log(`  Articles: ${imported} imported, ${skipped} skipped`);
}

async function importAboutPages(
  payload: Payload,
  dryRun: boolean,
  authorId: string,
) {
  console.log("\n📑 Importing About Pages...");
  const pages = await loadJson<AboutPage>("about-pages.json");

  let imported = 0;
  let skipped = 0;

  for (const page of pages) {
    try {
      const existing = await payload.find({
        collection: "about-pages",
        where: { slug: { equals: page.slug } },
        limit: 1,
      });

      if (existing.docs.length > 0) {
        console.log(`  ⏭ Skipping (exists): ${page.title}`);
        skipped++;
        continue;
      }

      if (dryRun) {
        console.log(`  [DRY RUN] Would import: ${page.title}`);
        imported++;
        continue;
      }

      await payload.create({
        collection: "about-pages",
        data: {
          title: page.title,
          slug: page.slug,
          content: textToLexical(page.content),
          author: authorId,
          order: imported,
          status: "published",
        },
      });

      console.log(`  ✅ Imported: ${page.title}`);
      imported++;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`  ❌ Error "${page.title}": ${message}`);
    }
  }

  console.log(`  About Pages: ${imported} imported, ${skipped} skipped`);
}

async function importFAQ(payload: Payload, dryRun: boolean) {
  console.log("\n❓ Importing FAQ...");
  const categories = await loadJson<FAQCategory>("faq.json");

  let categoriesImported = 0;
  let entriesImported = 0;

  for (const category of categories) {
    try {
      const existingCategory = await payload.find({
        collection: "faq-categories",
        where: { slug: { equals: category.slug } },
        limit: 1,
      });

      let categoryId: string;

      if (existingCategory.docs.length > 0) {
        categoryId = existingCategory.docs[0].id;
        console.log(`  ⏭ Category exists: ${category.name}`);
      } else {
        if (dryRun) {
          console.log(`  [DRY RUN] Would create category: ${category.name}`);
          categoriesImported++;
          categoryId = "dry-run-id";
        } else {
          const newCategory = await payload.create({
            collection: "faq-categories",
            data: {
              name: category.name,
              slug: category.slug,
              order: category.order,
            },
          });
          categoryId = newCategory.id;
          console.log(`  ✅ Created category: ${category.name}`);
          categoriesImported++;
        }
      }

      for (const entry of category.entries) {
        if (dryRun) {
          console.log(
            `    [DRY RUN] Would import: ${entry.question.substring(0, 40)}...`,
          );
          entriesImported++;
          continue;
        }

        await payload.create({
          collection: "faq-entries",
          data: {
            question: entry.question,
            answer: textToLexical(entry.answer),
            category: categoryId,
            order: entry.order,
          },
        });
        entriesImported++;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`  ❌ Error FAQ "${category.name}": ${message}`);
    }
  }

  console.log(
    `  FAQ: ${categoriesImported} categories, ${entriesImported} entries`,
  );
}

async function importEncyclopedia(payload: Payload, dryRun: boolean) {
  console.log("\n📚 Importing Encyclopedia...");
  const entries = await loadJson<EncyclopediaEntry>("encyclopedia.json");

  let imported = 0;
  let skipped = 0;

  for (const entry of entries) {
    try {
      const existing = await payload.find({
        collection: "encyclopedia",
        where: { term: { equals: entry.term } },
        limit: 1,
      });

      if (existing.docs.length > 0) {
        console.log(`  ⏭ Skipping (exists): ${entry.term}`);
        skipped++;
        continue;
      }

      // Build definition from description + sections
      let fullDefinition = entry.description || entry.definition || "";
      if (entry.sections?.length) {
        const sectionsText = entry.sections
          .map((s) => `${s.title}\n${s.content}`)
          .join("\n\n");
        fullDefinition = fullDefinition + "\n\n" + sectionsText;
      }

      if (!fullDefinition.trim()) {
        console.log(`  ⏭ Skipping (no content): ${entry.term}`);
        skipped++;
        continue;
      }

      if (dryRun) {
        console.log(`  [DRY RUN] Would import: ${entry.term}`);
        imported++;
        continue;
      }

      await payload.create({
        collection: "encyclopedia",
        data: {
          term: entry.term,
          definition: textToLexical(fullDefinition),
          category: mapEncyclopediaCategory(entry.category),
        },
      });

      console.log(`  ✅ Imported: ${entry.term}`);
      imported++;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`  ❌ Error "${entry.term}": ${message}`);
    }
  }

  console.log(`  Encyclopedia: ${imported} imported, ${skipped} skipped`);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");

  console.log("============================================================");
  console.log("Content Import to PayloadCMS");
  console.log("============================================================");
  console.log(`Mode: ${dryRun ? "DRY RUN (no changes)" : "LIVE IMPORT"}`);
  console.log(`Source: ${MIGRATION_DIR}`);
  console.log("============================================================");

  console.log("\nInitializing PayloadCMS...");
  const payload = await getPayload({ config });
  console.log("✅ PayloadCMS initialized");

  // Get first user as author for imported content
  const authorId = await getFirstUserId(payload);
  if (!authorId && !dryRun) {
    console.error(
      "\n❌ No users found! Create a user in PayloadCMS admin first.",
    );
    console.log("   Visit: http://localhost:3000/admin/create-first-user");
    process.exit(1);
  }
  console.log(`✅ Using author ID: ${authorId || "(dry-run)"}`);

  // Import each content type
  await importArticles(payload, dryRun, authorId || "dry-run");
  await importAboutPages(payload, dryRun, authorId || "dry-run");
  await importFAQ(payload, dryRun);
  await importEncyclopedia(payload, dryRun);

  console.log("\n============================================================");
  console.log("✅ Import Complete!");
  console.log("============================================================");

  process.exit(0);
}

main().catch((error) => {
  console.error("Import failed:", error);
  process.exit(1);
});
