/**
 * ProgenyList Component Usage Example
 *
 * This file demonstrates how to use the ProgenyList component
 * to display offspring (progeny) for a dog.
 */

import { ProgenyList } from './ProgenyList';

/**
 * Example 1: Basic usage in a dog profile page
 */
export function DogProfileWithProgeny() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Dog profile content */}
      <div className="mb-12">
        <h1>Rhosyn Maximus</h1>
        {/* Dog details, photos, etc. */}
      </div>

      {/* Progeny section */}
      <ProgenyList
        dogSlug="rhosyn-maximus"
        dogName="Rhosyn Maximus"
      />
    </div>
  );
}

/**
 * Example 2: With custom class names and initial filter
 */
export function DogProfileWithFilteredProgeny() {
  return (
    <div className="container mx-auto px-4 py-8">
      <ProgenyList
        dogSlug="rhosyn-maximus"
        dogName="Rhosyn Maximus"
        className="mt-8"
        initialSexFilter="M"  // Show only males by default
      />
    </div>
  );
}

/**
 * Example 3: In a tabbed interface
 */
export function DogProfileWithTabs() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Tab navigation */}
      <div className="tabs">
        <button>Overview</button>
        <button>Pedigree</button>
        <button>Offspring</button>
        <button>Siblings</button>
      </div>

      {/* Tab content */}
      <div className="tab-content mt-6">
        <ProgenyList
          dogSlug="rhosyn-maximus"
          dogName="Rhosyn Maximus"
        />
      </div>
    </div>
  );
}

/**
 * API Usage Example
 *
 * The ProgenyList component fetches data from:
 * GET /api/dogs/[slug]/progeny
 *
 * Query parameters:
 * - sex: 'M' | 'F' | 'all' (default: 'all')
 * - page: number (default: 1)
 * - limit: number (default: 20, max: 100)
 *
 * Example API calls:
 *
 * // Get all offspring
 * fetch('/api/dogs/rhosyn-maximus/progeny')
 *
 * // Get only male offspring
 * fetch('/api/dogs/rhosyn-maximus/progeny?sex=M')
 *
 * // Get page 2 with 50 results per page
 * fetch('/api/dogs/rhosyn-maximus/progeny?page=2&limit=50')
 *
 * // Get only female offspring, page 1
 * fetch('/api/dogs/rhosyn-maximus/progeny?sex=F&page=1&limit=20')
 */

/**
 * Response Format:
 *
 * {
 *   "progeny": [
 *     {
 *       "id": 123,
 *       "name": "Offspring Name",
 *       "sex": "M",
 *       "date_of_birth": "2020-01-15",
 *       "registration_number": "ABC123",
 *       "sire": "Rhosyn Maximus",
 *       "dam": "Dam Name",
 *       // ... other dog fields
 *     }
 *   ],
 *   "total": 45,
 *   "page": 1,
 *   "limit": 20,
 *   "totalPages": 3,
 *   "cached": false
 * }
 */
