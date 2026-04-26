"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="border-hairline text-text-secondary hover:border-rhosyn-red hover:text-rhosyn-red gap-sm inline-flex items-center rounded-md border bg-white px-4 py-2 text-sm font-semibold transition-colors"
    >
      <Printer className="h-4 w-4" /> Print
    </button>
  );
}
