/**
 * Utility functions for processing Payload CMS rich text content
 * Handles Lexical editor format
 */

export interface LexicalNode {
  type: string;
  version?: number;
  children?: LexicalNode[];
  text?: string;
  format?: number;
  mode?: string;
  style?: string;
  tag?: string;
  direction?: string;
  url?: string;
  rel?: string;
  target?: string;
  title?: string;
  listType?: string;
  start?: number;
  value?: number;
}

export interface LexicalContent {
  root: {
    type: string;
    children: LexicalNode[];
    direction?: string;
    format?: string;
    indent?: number;
    version?: number;
  };
}

/**
 * Extract plain text from Lexical rich text content
 */
export function extractPlainText(content: LexicalContent | string): string {
  if (typeof content === "string") {
    return content;
  }

  if (!content?.root?.children) {
    return "";
  }

  const extractFromNode = (node: LexicalNode): string => {
    if (node.text) {
      return node.text;
    }

    if (node.children) {
      return node.children.map(extractFromNode).join("");
    }

    return "";
  };

  return content.root.children.map(extractFromNode).join("\n").trim();
}

/**
 * Convert Lexical rich text to HTML
 * This is a basic implementation - expand as needed
 */
export function lexicalToHtml(content: LexicalContent | string): string {
  if (typeof content === "string") {
    return content;
  }

  if (!content?.root?.children) {
    return "";
  }

  const nodeToHtml = (node: LexicalNode): string => {
    // Text node
    if (node.type === "text" && node.text !== undefined) {
      let text = node.text;

      // Handle formatting flags (Lexical uses bitwise flags)
      // 1 = bold, 2 = italic, 4 = strikethrough, 8 = underline, 16 = code
      if (node.format && node.format > 0) {
        if (node.format & 1) text = `<strong>${text}</strong>`;
        if (node.format & 2) text = `<em>${text}</em>`;
        if (node.format & 4) text = `<del>${text}</del>`;
        if (node.format & 8) text = `<u>${text}</u>`;
        if (node.format & 16) text = `<code>${text}</code>`;
      }

      return text;
    }

    // Paragraph
    if (node.type === "paragraph") {
      const children = node.children?.map(nodeToHtml).join("") || "";
      return `<p>${children}</p>`;
    }

    // Headings
    if (node.type === "heading" && node.tag) {
      const children = node.children?.map(nodeToHtml).join("") || "";
      // Extract plain text for ID generation
      const text =
        node.children?.map((child) => child.text || "").join("") || "";
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      return `<${node.tag} id="${id}">${children}</${node.tag}>`;
    }

    // Link
    if (node.type === "link" && node.url) {
      const children = node.children?.map(nodeToHtml).join("") || "";
      const rel = node.rel ? ` rel="${node.rel}"` : "";
      const target = node.target ? ` target="${node.target}"` : "";
      const title = node.title ? ` title="${node.title}"` : "";
      return `<a href="${node.url}"${rel}${target}${title}>${children}</a>`;
    }

    // List
    if (node.type === "list") {
      const children = node.children?.map(nodeToHtml).join("") || "";
      const tag = node.listType === "number" ? "ol" : "ul";
      const start =
        node.start && node.start !== 1 ? ` start="${node.start}"` : "";
      return `<${tag}${start}>${children}</${tag}>`;
    }

    // List item
    if (node.type === "listitem") {
      const children = node.children?.map(nodeToHtml).join("") || "";
      const value =
        node.value && node.value !== 1 ? ` value="${node.value}"` : "";
      return `<li${value}>${children}</li>`;
    }

    // Quote
    if (node.type === "quote") {
      const children = node.children?.map(nodeToHtml).join("") || "";
      return `<blockquote>${children}</blockquote>`;
    }

    // Code block
    if (node.type === "code") {
      const children = node.children?.map(nodeToHtml).join("") || "";
      return `<pre><code>${children}</code></pre>`;
    }

    // Line break
    if (node.type === "linebreak") {
      return "<br>";
    }

    // Horizontal rule
    if (node.type === "horizontalrule") {
      return "<hr>";
    }

    // Default: process children if they exist
    if (node.children) {
      return node.children.map(nodeToHtml).join("");
    }

    return "";
  };

  return content.root.children.map(nodeToHtml).join("");
}

/**
 * Extract table of contents from Lexical rich text
 * Returns array of headings with their text and level
 */
export function extractTableOfContents(
  content: LexicalContent | string,
): Array<{ id: string; text: string; level: number }> {
  if (typeof content === "string") {
    return [];
  }

  if (!content?.root?.children) {
    return [];
  }

  const headings: Array<{ id: string; text: string; level: number }> = [];

  const extractFromNode = (node: LexicalNode): void => {
    if (node.type === "heading" && node.tag) {
      // Extract heading level (h1 = 1, h2 = 2, etc.)
      const level = parseInt(node.tag.replace("h", ""), 10);

      // Extract text from heading
      const text =
        node.children
          ?.map((child) => child.text || "")
          .join("")
          .trim() || "";

      if (text) {
        // Generate ID from text (lowercase, replace spaces with hyphens)
        const id = text
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-");

        headings.push({ id, text, level });
      }
    }

    // Recursively process children
    if (node.children) {
      node.children.forEach(extractFromNode);
    }
  };

  content.root.children.forEach(extractFromNode);
  return headings;
}
