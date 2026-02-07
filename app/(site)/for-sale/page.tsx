import type { Metadata } from "next";

export const dynamic = "force-dynamic";

import { ForSalePageClient } from "./ForSalePageClient";

export const metadata: Metadata = {
  title: "German Shepherd Puppies & Dogs for Sale | Rhosyn German Shepherds",
  description:
    "Find your perfect German Shepherd companion from Rhosyn Kennels. Champion bloodlines, comprehensive health testing, and lifetime breeder support.",
  keywords:
    "German Shepherd puppies for sale, German Shepherd dogs, GSD puppies, champion bloodlines, UK German Shepherds",
  openGraph: {
    title: "German Shepherd Puppies & Dogs for Sale",
    description:
      "Find your perfect German Shepherd companion from Rhosyn Kennels. Champion bloodlines, comprehensive health testing, and lifetime breeder support.",
    type: "website",
  },
};

export default function ForSalePage() {
  return <ForSalePageClient />;
}
