import { getPayload } from "payload";
import { sql } from "drizzle-orm";
import config from "@payload-config";
import Link from "next/link";

export default async function DogsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const payload = await getPayload({ config });
  const params = await searchParams;
  const searchQuery = params.q || "";
  const page = parseInt(params.page || "1");
  const limit = 50;
  const offset = (page - 1) * limit;

  // Query PostgreSQL directly using Drizzle sql template
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = await (payload.db.drizzle.execute as any)(
    searchQuery
      ? sql`SELECT id, name, sex, date_of_birth, is_stud_dog, is_female, is_upcoming, activated
            FROM public.dogs
            WHERE name ILIKE ${`%${searchQuery}%`}
            ORDER BY name
            LIMIT ${limit} OFFSET ${offset}`
      : sql`SELECT id, name, sex, date_of_birth, is_stud_dog, is_female, is_upcoming, activated
            FROM public.dogs
            ORDER BY name
            LIMIT ${limit} OFFSET ${offset}`,
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const countResult = await (payload.db.drizzle.execute as any)(
    searchQuery
      ? sql`SELECT COUNT(*) as total FROM public.dogs WHERE name ILIKE ${`%${searchQuery}%`}`
      : sql`SELECT COUNT(*) as total FROM public.dogs`,
  );

  const dogs = result.rows as Record<string, unknown>[];
  const countRows = countResult.rows as { total: number | string }[];
  const total = parseInt(String(countRows[0]?.total || "0"));
  const totalPages = Math.ceil(total / limit);

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: "bold",
            marginBottom: "0.5rem",
          }}
        >
          Dog Management
        </h1>
        <p style={{ color: "#666", marginBottom: "1.5rem" }}>
          Total: {total} dogs
        </p>

        <form method="get" style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Search dogs by name..."
              style={{
                padding: "10px 15px",
                width: "400px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "10px 20px",
                backgroundColor: "#0070f3",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              Search
            </button>
            {searchQuery && (
              <Link
                href="/admin/dogs"
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#f5f5f5",
                  color: "#333",
                  textDecoration: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                }}
              >
                Clear
              </Link>
            )}
          </div>
        </form>

        <div
          style={{
            overflowX: "auto",
            backgroundColor: "white",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr
                style={{
                  backgroundColor: "#f9fafb",
                  borderBottom: "2px solid #e5e7eb",
                }}
              >
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Name
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Sex
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  DOB
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "center",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Stud
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "center",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Female
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "center",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Upcoming
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "center",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Active
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "right",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {dogs.map((dog: Record<string, unknown>) => (
                <tr
                  key={dog.id as number}
                  style={{ borderBottom: "1px solid #e5e7eb" }}
                >
                  <td
                    style={{
                      padding: "12px 16px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    {dog.name as string}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    {dog.sex as string}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    {dog.date_of_birth
                      ? new Date(
                          dog.date_of_birth as string,
                        ).toLocaleDateString("en-GB")
                      : "-"}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "center",
                      fontSize: "16px",
                    }}
                  >
                    {dog.is_stud_dog ? "✓" : ""}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "center",
                      fontSize: "16px",
                    }}
                  >
                    {dog.is_female ? "✓" : ""}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "center",
                      fontSize: "16px",
                    }}
                  >
                    {dog.is_upcoming ? "✓" : ""}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "center",
                      fontSize: "16px",
                    }}
                  >
                    {dog.activated ? "✓" : ""}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    <Link
                      href={`/admin/dogs/${dog.id}`}
                      style={{
                        padding: "6px 12px",
                        backgroundColor: "#0070f3",
                        color: "white",
                        textDecoration: "none",
                        borderRadius: "4px",
                        fontSize: "13px",
                        fontWeight: "500",
                      }}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "15px",
            }}
          >
            {page > 1 && (
              <Link
                href={`?q=${searchQuery}&page=${page - 1}`}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f5f5f5",
                  color: "#333",
                  textDecoration: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                }}
              >
                Previous
              </Link>
            )}
            <span style={{ color: "#666", fontSize: "14px" }}>
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`?q=${searchQuery}&page=${page + 1}`}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f5f5f5",
                  color: "#333",
                  textDecoration: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                }}
              >
                Next
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
