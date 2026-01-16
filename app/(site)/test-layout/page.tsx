import { Header, Footer } from "@/components/layout";

export default function TestLayoutPage() {
  return (
    <>
      <Header />
      <main className="py-3xl min-h-screen">
        <div className="px-lg container mx-auto">
          <div className="max-w-narrow space-y-xl mx-auto">
            <div>
              <h1 className="text-h1 font-display text-text-primary mb-md">
                Header & Footer Test Page
              </h1>
              <p className="text-text-secondary text-lg">
                This page demonstrates the responsive header and footer
                components.
              </p>
            </div>

            <div className="space-y-lg">
              <section>
                <h2 className="text-h2 font-display text-text-primary mb-md">
                  Header Features
                </h2>
                <ul className="text-text-secondary list-inside list-disc space-y-2">
                  <li>Fixed/sticky positioning with scroll detection</li>
                  <li>Rhosyn logo with branding</li>
                  <li>Desktop navigation links</li>
                  <li>Mobile hamburger menu</li>
                  <li>Slide-in mobile navigation panel</li>
                  <li>Shadow effect when scrolled</li>
                </ul>
              </section>

              <section>
                <h2 className="text-h2 font-display text-text-primary mb-md">
                  Footer Features
                </h2>
                <ul className="text-text-secondary list-inside list-disc space-y-2">
                  <li>Dark background with gradient pattern</li>
                  <li>Three-column layout on desktop (stacks on mobile)</li>
                  <li>Brand section with logo and social links</li>
                  <li>Quick links navigation</li>
                  <li>Contact information</li>
                  <li>Newsletter signup form</li>
                  <li>Copyright notice and legal links</li>
                </ul>
              </section>

              <section>
                <h2 className="text-h2 font-display text-text-primary mb-md">
                  Design Elements
                </h2>
                <ul className="text-text-secondary list-inside list-disc space-y-2">
                  <li>Follows STYLE_GUIDE.md color palette</li>
                  <li>Uses Cormorant Garamond for display text</li>
                  <li>Uses Montserrat for body text</li>
                  <li>Gold accents for highlights</li>
                  <li>Rhosyn red for primary actions</li>
                  <li>Responsive breakpoints at 768px and 1024px</li>
                </ul>
              </section>

              {/* Scroll content to test sticky header */}
              <section className="py-3xl">
                <h2 className="text-h2 font-display text-text-primary mb-md">
                  Scroll Test
                </h2>
                <div className="space-y-lg">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-lg bg-cream rounded-md">
                      <h3 className="text-h3 font-display text-text-primary mb-sm">
                        Section {i + 1}
                      </h3>
                      <p className="text-text-secondary">
                        Scroll down to see the header transition with a shadow
                        effect. The header remains fixed at the top of the
                        viewport as you scroll.
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
