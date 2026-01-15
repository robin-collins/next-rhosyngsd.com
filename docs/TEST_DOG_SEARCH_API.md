# Dog Search API Endpoint Test Guide

## Endpoint

`GET /api/dogs/search?q={query}`

## Requirements Checklist

✅ GET endpoint with `q` query parameter
✅ Returns empty array if query < 2 characters
✅ Uses pg_trgm for fuzzy matching (similarity() and % operator)
✅ Returns only: id, name, sex, date_of_birth
✅ Limits to 20 results
✅ Orders by similarity score DESC
✅ Only searches activated dogs
✅ Returns JSON format: `{ dogs: [...] }`

## SQL Query Details

```sql
SELECT
  id,
  name,
  sex,
  date_of_birth
FROM dogs
WHERE activated = TRUE
  AND (name ILIKE $1 OR name % $2)
ORDER BY similarity(name, $2) DESC, name
LIMIT 20
```

## Example Usage

### Valid Request (returns results)

```bash
curl "http://localhost:3000/api/dogs/search?q=Rhosyn"
```

Expected Response:

```json
{
  "dogs": [
    {
      "id": 123,
      "name": "Rhosyn Example Dog",
      "sex": "M",
      "date_of_birth": "2020-01-15"
    }
  ]
}
```

### Short Query (returns empty array)

```bash
curl "http://localhost:3000/api/dogs/search?q=R"
```

Expected Response:

```json
{
  "dogs": []
}
```

### Missing Query (returns empty array)

```bash
curl "http://localhost:3000/api/dogs/search"
```

Expected Response:

```json
{
  "dogs": []
}
```

### Query Too Long (returns error)

```bash
curl "http://localhost:3000/api/dogs/search?q=$(printf 'a%.0s' {1..201})"
```

Expected Response:

```json
{
  "error": "Search query too long (max 200 characters)"
}
```

## Database Features Used

- **pg_trgm extension**: Enabled via `CREATE EXTENSION IF NOT EXISTS pg_trgm`
- **GIN index**: `idx_dogs_name_trgm ON dogs USING gin (name gin_trgm_ops)`
- **Similarity function**: `similarity(name, query)` returns 0-1 score
- **% operator**: Trigram similarity operator for fuzzy matching
- **ILIKE**: Case-insensitive pattern matching for exact substring matches

## Performance Characteristics

- Leverages GIN trigram index for fast fuzzy searches
- Combines ILIKE (exact substring) with % (fuzzy match)
- Returns top 20 most similar results
- Minimal data transfer (only 4 fields)
- Suitable for real-time typeahead/autocomplete UIs
