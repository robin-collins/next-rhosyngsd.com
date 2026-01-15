/**
 * Content Migration Script
 *
 * Migrates content from MariaDB to PayloadCMS-compatible format:
 * - Articles (dogsBreedArticles)
 * - About pages (about_rhosyn)
 * - News (rhosyn_news)
 * - FAQ (dogsFAQ)
 * - Encyclopedia (dogs_encyclopedia + dogs_encyclopedia_text)
 *
 * NOTE: This creates JSON files for import into PayloadCMS.
 * The actual import happens through PayloadCMS admin or API.
 */

import mysql from "mysql2/promise";
import type { MigrationConfig, MigrationStats } from "./config";
import { createStats, printStats } from "./config";
import {
  sanitizeText,
  cleanHtmlContent,
  convertTimestamp,
  trueFalseToBoolean,
  slugify,
} from "./utils";
import * as fs from "fs/promises";
import * as path from "path";

// Legacy type definitions
interface LegacyArticle {
  pid: number;
  cid: string;
  title: string;
  subtitle: string;
  active: "False" | "True";
  page_header: string;
  text: string;
  page_footer: string;
  signature: string;
  date_added: Date | string;
  last_modified: Date | string;
}

interface LegacyAboutPage {
  id: number;
  order: number;
  name: string;
  content: string;
  created_by: string;
  last_modified_by: string;
  created_time: Date | string;
  last_modified: Date | string;
}

interface LegacyNews {
  ID: number;
  publish_date: Date | string;
  title: string;
  content: string;
  created_by: string;
  last_modified_by: string;
  creation_date: Date | string;
  last_modified_date: Date | string;
}

interface LegacyFAQ {
  id: number;
  id_cat: string;
  question: string;
  answer: string;
}

interface LegacyEncyclopedia {
  eid: number;
  title: string;
  description: string;
  active: "False" | "True";
}

interface LegacyEncyclopediaText {
  tid: number;
  eid: number;
  title: string;
  text: string;
}

/**
 * Migrate articles
 */
async function migrateArticles(
  sourceConn: mysql.Connection,
  outputDir: string,
): Promise<number> {
  console.log("\n📄 Migrating Articles...");

  const [articles] = await sourceConn.query<LegacyArticle[]>(`
    SELECT * FROM dogsBreedArticles ORDER BY pid
  `);

  const transformed = articles.map((article) => ({
    title: sanitizeText(article.title) || "Untitled",
    slug: slugify(article.title || `article-${article.pid}`),
    subtitle: sanitizeText(article.subtitle),
    category: sanitizeText(article.cid) || "default",
    active: trueFalseToBoolean(article.active),
    header: cleanHtmlContent(article.page_header),
    content: cleanHtmlContent(article.text),
    footer: cleanHtmlContent(article.page_footer),
    signature: sanitizeText(article.signature),
    publishedAt: convertTimestamp(article.date_added),
    createdAt: convertTimestamp(article.date_added),
    updatedAt: convertTimestamp(article.last_modified),
    _migrationId: article.pid,
  }));

  const outputPath = path.join(outputDir, "articles.json");
  await fs.writeFile(outputPath, JSON.stringify(transformed, null, 2));

  console.log(`  ✅ Exported ${transformed.length} articles to ${outputPath}`);
  return transformed.length;
}

/**
 * Migrate about pages
 */
async function migrateAboutPages(
  sourceConn: mysql.Connection,
  outputDir: string,
): Promise<number> {
  console.log("\n📄 Migrating About Pages...");

  const [pages] = await sourceConn.query<LegacyAboutPage[]>(`
    SELECT * FROM about_rhosyn ORDER BY \`order\`
  `);

  const transformed = pages.map((page) => ({
    title: sanitizeText(page.name) || "Untitled",
    slug: slugify(page.name || `about-${page.id}`),
    content: cleanHtmlContent(page.content),
    displayOrder: page.order,
    author: sanitizeText(page.created_by),
    lastModifiedBy: sanitizeText(page.last_modified_by),
    publishedAt: convertTimestamp(page.created_time),
    createdAt: convertTimestamp(page.created_time),
    updatedAt: convertTimestamp(page.last_modified),
    _migrationId: page.id,
  }));

  const outputPath = path.join(outputDir, "about-pages.json");
  await fs.writeFile(outputPath, JSON.stringify(transformed, null, 2));

  console.log(
    `  ✅ Exported ${transformed.length} about pages to ${outputPath}`,
  );
  return transformed.length;
}

/**
 * Migrate news
 */
async function migrateNews(
  sourceConn: mysql.Connection,
  outputDir: string,
): Promise<number> {
  console.log("\n📰 Migrating News...");

  const [news] = await sourceConn.query<LegacyNews[]>(`
    SELECT * FROM rhosyn_news ORDER BY publish_date DESC
  `);

  const transformed = news.map((item) => ({
    title: sanitizeText(item.title) || "Untitled",
    slug: slugify(item.title || `news-${item.ID}`),
    content: cleanHtmlContent(item.content),
    author: sanitizeText(item.created_by),
    lastModifiedBy: sanitizeText(item.last_modified_by),
    publishedAt: convertTimestamp(item.publish_date),
    createdAt: convertTimestamp(item.creation_date),
    updatedAt: convertTimestamp(item.last_modified_date),
    _migrationId: item.ID,
  }));

  const outputPath = path.join(outputDir, "news.json");
  await fs.writeFile(outputPath, JSON.stringify(transformed, null, 2));

  console.log(
    `  ✅ Exported ${transformed.length} news items to ${outputPath}`,
  );
  return transformed.length;
}

/**
 * Migrate FAQ
 */
async function migrateFAQ(
  sourceConn: mysql.Connection,
  outputDir: string,
): Promise<number> {
  console.log("\n❓ Migrating FAQ...");

  const [faqs] = await sourceConn.query<LegacyFAQ[]>(`
    SELECT * FROM dogsFAQ ORDER BY id_cat, id
  `);

  // Group by category
  const categories = new Map<string, LegacyFAQ[]>();
  for (const faq of faqs) {
    const cat = faq.id_cat || "default";
    if (!categories.has(cat)) {
      categories.set(cat, []);
    }
    categories.get(cat)!.push(faq);
  }

  // Create category structure
  const categoryData = Array.from(categories.entries()).map(
    ([categoryName, items], index) => ({
      name: categoryName === "default" ? "General" : categoryName,
      slug: slugify(categoryName),
      displayOrder: index,
      entries: items.map((faq) => ({
        question: sanitizeText(faq.question) || "No question",
        answer: cleanHtmlContent(faq.answer) || "",
        _migrationId: faq.id,
      })),
    }),
  );

  const outputPath = path.join(outputDir, "faq.json");
  await fs.writeFile(outputPath, JSON.stringify(categoryData, null, 2));

  console.log(
    `  ✅ Exported ${categories.size} FAQ categories with ${faqs.length} entries to ${outputPath}`,
  );
  return faqs.length;
}

/**
 * Migrate encyclopedia
 */
async function migrateEncyclopedia(
  sourceConn: mysql.Connection,
  outputDir: string,
): Promise<number> {
  console.log("\n📚 Migrating Encyclopedia...");

  const [entries] = await sourceConn.query<LegacyEncyclopedia[]>(`
    SELECT * FROM dogs_encyclopedia ORDER BY title
  `);

  const [texts] = await sourceConn.query<LegacyEncyclopediaText[]>(`
    SELECT * FROM dogs_encyclopedia_text ORDER BY eid, tid
  `);

  // Group texts by entry ID
  const textsByEntry = new Map<number, LegacyEncyclopediaText[]>();
  for (const text of texts) {
    if (!textsByEntry.has(text.eid)) {
      textsByEntry.set(text.eid, []);
    }
    textsByEntry.get(text.eid)!.push(text);
  }

  const transformed = entries
    .filter((entry) => trueFalseToBoolean(entry.active))
    .map((entry) => {
      const entryTexts = textsByEntry.get(entry.eid) || [];
      const sections = entryTexts.map((text) => ({
        title: sanitizeText(text.title),
        content: cleanHtmlContent(text.text),
      }));

      return {
        term: sanitizeText(entry.title) || "Untitled",
        slug: slugify(entry.title || `term-${entry.eid}`),
        description: sanitizeText(entry.description),
        sections,
        active: trueFalseToBoolean(entry.active),
        _migrationId: entry.eid,
      };
    });

  const outputPath = path.join(outputDir, "encyclopedia.json");
  await fs.writeFile(outputPath, JSON.stringify(transformed, null, 2));

  console.log(
    `  ✅ Exported ${transformed.length} encyclopedia entries to ${outputPath}`,
  );
  return transformed.length;
}

/**
 * Main content migration function
 */
export async function migrateContent(
  config: MigrationConfig,
  outputDir: string = "./migration-output",
): Promise<MigrationStats> {
  const stats = createStats();

  console.log("\n📦 Starting Content Migration...\n");
  console.log(`Output directory: ${outputDir}\n`);

  // Ensure output directory exists
  await fs.mkdir(outputDir, { recursive: true });

  // Connect to source database
  const sourceConn = await mysql.createConnection({
    host: config.source.host,
    port: config.source.port,
    user: config.source.user,
    password: config.source.password,
    database: config.source.database,
  });

  try {
    const counts = {
      articles: await migrateArticles(sourceConn, outputDir),
      aboutPages: await migrateAboutPages(sourceConn, outputDir),
      news: await migrateNews(sourceConn, outputDir),
      faq: await migrateFAQ(sourceConn, outputDir),
      encyclopedia: await migrateEncyclopedia(sourceConn, outputDir),
    };

    stats.total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    stats.migrated = stats.total;

    console.log("\n" + "=".repeat(60));
    console.log("Content Migration Summary");
    console.log("=".repeat(60));
    console.log(`Articles:      ${counts.articles}`);
    console.log(`About Pages:   ${counts.aboutPages}`);
    console.log(`News:          ${counts.news}`);
    console.log(`FAQ:           ${counts.faq}`);
    console.log(`Encyclopedia:  ${counts.encyclopedia}`);
    console.log("=".repeat(60));
    console.log(`Total:         ${stats.total}`);
    console.log("=".repeat(60));

    console.log("\n⚠ IMPORTANT: Import these JSON files into PayloadCMS");
    console.log(
      "Use the PayloadCMS admin interface or API to create collections.\n",
    );
  } finally {
    await sourceConn.end();
  }

  return stats;
}
