"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Dog {
  id: number;
  name: string;
  sex: string | null;
  date_of_birth: string | null;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  activated: boolean;
  grade: string | null;
}

interface Filters {
  sex: string;
  grade: string;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  activated: string;
}

interface DogsListViewProps {
  initialDogs?: Dog[];
  initialTotal?: number;
  initialPage?: number;
  initialSearch?: string;
}

/**
 * Custom Dogs List View
 * Server-side pagination for 53k records
 */
export function DogsListView({
  initialDogs = [],
  initialTotal = 0,
  initialPage = 1,
  initialSearch = "",
}: DogsListViewProps) {
  const [dogs, setDogs] = useState<Dog[]>(initialDogs);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [search, setSearch] = useState(initialSearch);
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    sex: "",
    grade: "",
    is_stud_dog: false,
    is_female: false,
    is_upcoming: false,
    activated: "",
  });
  const limit = 50;
  const totalPages = Math.ceil(total / limit);

  const fetchDogs = useCallback(async (pageNum: number, searchQuery: string, currentFilters: Filters) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: limit.toString(),
      });
      if (searchQuery) params.append("q", searchQuery);
      if (currentFilters.sex) params.append("sex", currentFilters.sex);
      if (currentFilters.grade) params.append("grade", currentFilters.grade);
      if (currentFilters.is_stud_dog) params.append("is_stud_dog", "true");
      if (currentFilters.is_female) params.append("is_female", "true");
      if (currentFilters.is_upcoming) params.append("is_upcoming", "true");
      if (currentFilters.activated) params.append("activated", currentFilters.activated);

      const res = await fetch(`/api/admin/dogs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setDogs(data.dogs);
        setTotal(data.total);
      }
    } catch (error) {
      console.error("Failed to fetch dogs:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialDogs.length === 0) {
      fetchDogs(page, search, filters);
    }
  }, [initialDogs.length, fetchDogs, page, search, filters]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchDogs(1, search, filters);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchDogs(newPage, search, filters);
  };

  const handleFilterChange = (key: keyof Filters, value: string | boolean) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setPage(1);
    fetchDogs(1, search, newFilters);
  };

  const clearFilters = () => {
    const emptyFilters: Filters = {
      sex: "",
      grade: "",
      is_stud_dog: false,
      is_female: false,
      is_upcoming: false,
      activated: "",
    };
    setFilters(emptyFilters);
    setSearch("");
    setPage(1);
    fetchDogs(1, "", emptyFilters);
  };

  const hasActiveFilters = filters.sex || filters.grade || filters.is_stud_dog || filters.is_female || filters.is_upcoming || filters.activated;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("en-GB");
    } catch {
      return "-";
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: "bold", margin: 0 }}>Dogs</h1>
            <p style={{ color: "#666", margin: "4px 0 0" }}>{total.toLocaleString()} records</p>
          </div>
          <Link
            href="/admin/collections/dogs/create"
            style={{
              padding: "10px 20px",
              backgroundColor: "#0070f3",
              color: "white",
              textDecoration: "none",
              borderRadius: "4px",
              fontSize: "14px",
            }}
          >
            Create New
          </Link>
        </div>

        <form onSubmit={handleSearch} style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name..."
              style={{ padding: "10px 15px", width: "300px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "14px" }}
            />
            <button type="submit" disabled={isLoading} style={{ padding: "10px 20px", backgroundColor: "#0070f3", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "14px" }}>
              {isLoading ? "..." : "Search"}
            </button>
            <button type="button" onClick={() => setShowFilters(!showFilters)} style={{ padding: "10px 20px", backgroundColor: showFilters ? "#e5e7eb" : "#f5f5f5", color: "#333", border: "1px solid #ddd", borderRadius: "4px", cursor: "pointer", fontSize: "14px" }}>
              Filters {hasActiveFilters && "*"}
            </button>
            {(search || hasActiveFilters) && (
              <button type="button" onClick={clearFilters} style={{ padding: "10px 20px", backgroundColor: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca", borderRadius: "4px", cursor: "pointer", fontSize: "14px" }}>
                Clear All
              </button>
            )}
          </div>

          {showFilters && (
            <div style={{ marginTop: "15px", padding: "15px", backgroundColor: "#f9fafb", borderRadius: "8px", display: "flex", gap: "20px", flexWrap: "wrap" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#6b7280", marginBottom: "4px" }}>Sex</label>
                <select value={filters.sex} onChange={(e) => handleFilterChange("sex", e.target.value)} style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "14px" }}>
                  <option value="">All</option>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#6b7280", marginBottom: "4px" }}>Grade</label>
                <select value={filters.grade} onChange={(e) => handleFilterChange("grade", e.target.value)} style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "14px" }}>
                  <option value="">All</option>
                  <option value="Ex">Excellent</option>
                  <option value="VG">Very Good</option>
                  <option value="G">Good</option>
                  <option value="Suff">Sufficient</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#6b7280", marginBottom: "4px" }}>Status</label>
                <select value={filters.activated} onChange={(e) => handleFilterChange("activated", e.target.value)} style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "14px" }}>
                  <option value="">All</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: "15px", alignItems: "end" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", cursor: "pointer" }}>
                  <input type="checkbox" checked={filters.is_stud_dog} onChange={(e) => handleFilterChange("is_stud_dog", e.target.checked)} />
                  Stud Dogs
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", cursor: "pointer" }}>
                  <input type="checkbox" checked={filters.is_female} onChange={(e) => handleFilterChange("is_female", e.target.checked)} />
                  Breeding Females
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", cursor: "pointer" }}>
                  <input type="checkbox" checked={filters.is_upcoming} onChange={(e) => handleFilterChange("is_upcoming", e.target.checked)} />
                  Upcoming
                </label>
              </div>
            </div>
          )}
        </form>

        <div style={{ backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f9fafb", borderBottom: "2px solid #e5e7eb" }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>Name</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>Sex</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>DOB</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>Stud</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>Female</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>Active</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dogs.map((dog) => (
                <tr key={dog.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500" }}>{dog.name}</td>
                  <td style={{ padding: "12px 16px", fontSize: "14px", color: "#6b7280" }}>{dog.sex || "-"}</td>
                  <td style={{ padding: "12px 16px", fontSize: "14px", color: "#6b7280" }}>{formatDate(dog.date_of_birth)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "center" }}>{dog.is_stud_dog ? "Yes" : ""}</td>
                  <td style={{ padding: "12px 16px", textAlign: "center" }}>{dog.is_female ? "Yes" : ""}</td>
                  <td style={{ padding: "12px 16px", textAlign: "center" }}>{dog.activated ? "Yes" : "No"}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    <Link
                      href={`/admin/collections/dogs/${dog.id}`}
                      style={{
                        padding: "6px 12px",
                        backgroundColor: "#0070f3",
                        color: "white",
                        textDecoration: "none",
                        borderRadius: "4px",
                        fontSize: "13px",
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
          <div style={{ marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center", gap: "15px" }}>
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1 || isLoading}
              style={{
                padding: "8px 16px",
                backgroundColor: page <= 1 ? "#e5e7eb" : "#f5f5f5",
                color: page <= 1 ? "#9ca3af" : "#333",
                border: "none",
                borderRadius: "4px",
                cursor: page <= 1 ? "default" : "pointer",
                fontSize: "14px",
              }}
            >
              Previous
            </button>
            <span style={{ color: "#666", fontSize: "14px" }}>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages || isLoading}
              style={{
                padding: "8px 16px",
                backgroundColor: page >= totalPages ? "#e5e7eb" : "#f5f5f5",
                color: page >= totalPages ? "#9ca3af" : "#333",
                border: "none",
                borderRadius: "4px",
                cursor: page >= totalPages ? "default" : "pointer",
                fontSize: "14px",
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default DogsListView;
