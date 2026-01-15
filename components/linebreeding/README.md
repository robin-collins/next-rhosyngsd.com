# Linebreeding Analysis Components

Complete linebreeding analysis feature for the Rhosyn German Shepherds website.

## Overview

This feature calculates and displays the Coefficient of Inbreeding (COI) for dogs in the database by analyzing their 5-generation pedigrees. It identifies common ancestors and provides visual representations of linebreeding patterns.

## Components

### LinebreedingReport

Main component that displays the complete linebreeding analysis.

```tsx
import { LinebreedingReport } from "@/components/linebreeding";

<LinebreedingReport dogName="Rhosyn Dopey Hopey" />;
```

**Features:**

- COI gauge with risk level
- Common ancestors list
- Generation path analysis
- Educational information
- Risk assessment and intent analysis

### COIGauge

Visual circular gauge showing the COI percentage with color-coded risk levels.

```tsx
import { COIGauge } from "@/components/linebreeding";

<COIGauge
  coiPercentage={8.5}
  classification="Moderate inbreeding (6.25-12.5%)"
  size="large"
/>;
```

**Risk Levels:**

- Green (<6.25%): Low risk
- Gold (6.25-12.5%): Moderate
- Orange (12.5-25%): High risk
- Red (>25%): Very high risk

### CommonAncestorCard

Card component displaying information about a dog appearing multiple times in a pedigree.

```tsx
import { CommonAncestorCard } from "@/components/linebreeding";

<CommonAncestorCard
  ancestor={{
    name: "Dog Name",
    name_normalized: "dog-name",
    occurrence_count: 3,
    generations: "2-3-4",
    first_gen: 2,
    paths: ["SS", "DS", "DSD"],
    coi_contribution: 0.0234,
  }}
  rank={1}
/>;
```

**Displays:**

- Dog name with link to profile
- Occurrence count badge
- Generation appearances
- Lineage paths (S/D notation)
- COI contribution percentage

### PathLegend

Helper component explaining the S/D path notation.

```tsx
import { PathLegend } from "@/components/linebreeding";

<PathLegend />;
```

## Utility Functions

Located in `/lib/linebreeding.ts`:

### COI Classification

```typescript
import { classifyCOI, getCOIRiskLevel, getCOIColor } from "@/lib/linebreeding";

const classification = classifyCOI(8.5);
// "Moderate inbreeding (6.25-12.5%)"

const riskLevel = getCOIRiskLevel(8.5);
// "moderate"

const colors = getCOIColor(8.5);
// { bg: "var(--gold)", text: "var(--gsd-black)", border: "var(--gold-dark)" }
```

### Path Formatting

```typescript
import { formatPath, getGenerationLabel } from "@/lib/linebreeding";

const readable = formatPath("SSD");
// "Sire's Sire's Dam"

const genLabel = getGenerationLabel(3);
// "Great-Grandparents"
```

### Analysis Functions

```typescript
import {
  calculateCOI,
  sortCommonAncestors,
  analyzeLinebreedingIntent,
} from "@/lib/linebreeding";

const coi = calculateCOI(commonAncestors);
const sorted = sortCommonAncestors(commonAncestors);
const intent = analyzeLinebreedingIntent(analysis);
// "intentional" | "close" | "mixed" | "none"
```

## API Endpoint

### GET /api/linebreeding/[slug]

Returns linebreeding analysis for a dog.

**Request:**

```bash
GET /api/linebreeding/rhosyn-dopey-hopey
```

**Response:**

```json
{
  "coi_percentage": 8.52,
  "coi_classification": "Moderate inbreeding (6.25-12.5%)",
  "common_ancestors": [
    {
      "name": "Ancestor Dog Name",
      "name_normalized": "ancestor-dog-name",
      "occurrence_count": 3,
      "generations": "2-3-4",
      "first_gen": 2,
      "paths": ["SS", "DS", "DSD"],
      "coi_contribution": 0.0234
    }
  ],
  "summary": "COI: 8.52%. Common ancestors: Dog Name (appears 3x)."
}
```

**Caching:**

- Cache duration: 24 hours
- Cache key: `dog:pedigree:linebreeding:{slug}`
- Rationale: Linebreeding calculation is computationally expensive

## Database Query

The analysis uses a recursive CTE from `/reference/pedigree-with-lb.sql`:

1. Traverses 5 generations of pedigree
2. Identifies dogs appearing multiple times
3. Calculates COI using Wright's coefficient formula: `(1/2)^(generation + 1)`
4. Aggregates common ancestors with paths

## Integration

The linebreeding report is integrated into the pedigree viewer page:

**File:** `/app/pedigree/[slug]/page.tsx`

```tsx
import { LinebreedingReport } from "@/components/linebreeding";

export default function PedigreePage({ params }) {
  const { slug } = params;
  const dogName = slug.replace(/-/g, " ");

  return (
    <>
      <PedigreeViewer slug={slug} />
      <LinebreedingReport dogName={dogName} />
    </>
  );
}
```

## Design Tokens

The components use design tokens from `/app/globals.css`:

- Colors: `--rhosyn-red`, `--gold`, `--green-health`, `--gsd-black`
- Spacing: `--space-*` variables
- Shadows: `--shadow-*` variables
- Typography: `--font-cormorant`, `--font-montserrat`

## Educational Information

The component includes educational sections explaining:

- What linebreeding is
- How COI is calculated
- Risk levels and their implications
- Intentional vs. close inbreeding
- Best practices for breed health

## Path Notation

Pedigree paths use S/D notation:

- **S** = Sire (father)
- **D** = Dam (mother)
- **SS** = Sire's Sire (paternal grandfather)
- **DSD** = Dam's Sire's Dam
- etc.

Generation structure:

- Gen 0: Target dog
- Gen 1: Parents (S, D)
- Gen 2: Grandparents (SS, SD, DS, DD)
- Gen 3: Great-grandparents (SSS, SSD, SDS, SDD, DSS, DSD, DDS, DDD)
- Generations 4-5 follow the same pattern

## Testing

To test the components locally:

1. Start the development server:

   ```bash
   pnpm dev
   ```

2. Navigate to a pedigree page:

   ```
   http://localhost:3000/pedigree/rhosyn-dopey-hopey
   ```

3. The linebreeding report will display below the pedigree chart

## Error Handling

The components handle various error states:

- Loading state with spinner
- No pedigree data available
- API fetch failures
- Missing or incomplete data
- Empty common ancestor lists

All errors are gracefully displayed with user-friendly messages.

## Performance

- Database query typically runs in <50ms
- Results cached for 24 hours in ValKey/Redis
- Components use React hooks for efficient re-rendering
- Lazy loading for heavy calculations

## Future Enhancements

Potential improvements:

1. Visual heat map showing linebreeding intensity by generation
2. Export linebreeding report as PDF
3. Comparison between multiple dogs
4. Historical COI tracking across litters
5. Breeding recommendations based on COI
6. Advanced Wright's coefficient calculation with path tracking
