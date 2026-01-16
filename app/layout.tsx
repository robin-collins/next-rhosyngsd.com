/*
 * Root Layout - Minimal pass-through
 *
 * This root layout intentionally does NOT render <html> or <body> tags.
 * Each route group provides its own complete document structure:
 * - (site)/layout.tsx: Site pages with custom fonts and analytics
 * - (payload)/layout.tsx: PayloadCMS admin panel with its own styling
 *
 * This prevents nested html/body tags that cause hydration errors.
 */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
