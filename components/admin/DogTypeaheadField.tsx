"use client";

import { useField } from "@payloadcms/ui";
import { useState, useMemo, useEffect, useRef } from "react";
import type { TextFieldClientComponent, StaticLabel, StaticDescription } from "payload";

// Helper to extract string from i18n label/description
function getLabelText(label: StaticLabel | undefined, fallback: string): string {
  if (!label) return fallback;
  if (typeof label === "string") return label;
  return label.en || Object.values(label)[0] || fallback;
}

function getDescriptionText(desc: StaticDescription | undefined): string | null {
  if (!desc) return null;
  if (typeof desc === "string") return desc;
  return desc.en || Object.values(desc)[0] || null;
}

interface DogSuggestion {
  id: number;
  name: string;
  sex: "M" | "F" | null;
  date_of_birth: string | null;
}

// Custom debounce function (no lodash dependency)
function debounce<T extends (...args: string[]) => void | Promise<void>>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export const DogTypeaheadField: TextFieldClientComponent = ({
  path,
  field,
}) => {
  const { value, setValue } = useField<string>({ path });
  const [suggestions, setSuggestions] = useState<DogSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Initialize input value from field value on mount
  useEffect(() => {
    if (!initialized && value !== undefined) {
      setInputValue(value || "");
      setInitialized(true);
    }
  }, [value, initialized]);

  // Update input value when field value changes externally (after init)
  useEffect(() => {
    if (initialized && value !== undefined && value !== inputValue) {
      setInputValue(value || "");
    }
  }, [value, initialized, inputValue]);

  // Debounced search function - using useMemo to create the debounced function once
  const searchDogs = useMemo(
    () =>
      debounce(async (query: string) => {
        if (query.length < 2) {
          setSuggestions([]);
          setIsLoading(false);
          return;
        }

        try {
          setIsLoading(true);
          const res = await fetch(
            `/api/dogs/search?q=${encodeURIComponent(query)}`,
          );

          if (!res.ok) {
            throw new Error("Search request failed");
          }

          const data = (await res.json()) as { dogs: DogSuggestion[] };
          setSuggestions(data.dogs || []);
          setIsOpen(true);
        } catch (error) {
          console.error("Dog search error:", error);
          setSuggestions([]);
        } finally {
          setIsLoading(false);
        }
      }, 300),
    [setSuggestions, setIsLoading, setIsOpen],
  );

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setValue(newValue); // Always update field value as user types

    if (newValue.length >= 2) {
      setIsLoading(true);
      searchDogs(newValue);
    } else {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
    }
  };

  // Handle selection
  const handleSelect = (dog: DogSuggestion) => {
    setInputValue(dog.name);
    setValue(dog.name);
    setIsOpen(false);
    setSuggestions([]);
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Format date of birth
  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  // Format sex display
  const formatSex = (sex: "M" | "F" | null) => {
    if (sex === "M") return "Male";
    if (sex === "F") return "Female";
    return "Unknown";
  };

  const labelText = getLabelText(field.label, "Dog Name");
  const descriptionText = getDescriptionText(field.admin?.description);

  return (
    <div className="field-type text" ref={dropdownRef}>
      <label className="field-label">
        {labelText}
        {field.required && <span className="required">*</span>}
      </label>

      {descriptionText && (
        <div className="field-description">{descriptionText}</div>
      )}

      <div style={{ position: "relative" }}>
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            if (inputValue.length >= 2 && suggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder="Start typing dog name..."
          className="field-type__input"
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid var(--theme-elevation-150)",
            borderRadius: "4px",
            fontSize: "14px",
            backgroundColor: "var(--theme-elevation-0)",
            color: "var(--theme-elevation-1000)",
          }}
        />

        {isLoading && (
          <div
            style={{
              position: "absolute",
              right: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: "12px",
              color: "var(--theme-elevation-500)",
            }}
          >
            Loading...
          </div>
        )}

        {isOpen && suggestions.length > 0 && (
          <ul
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "var(--theme-elevation-0)",
              border: "1px solid var(--theme-elevation-150)",
              borderTop: "none",
              borderRadius: "0 0 4px 4px",
              maxHeight: "300px",
              overflowY: "auto",
              listStyle: "none",
              margin: 0,
              padding: 0,
              zIndex: 100,
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            {suggestions.map((dog) => (
              <li
                key={dog.id}
                onClick={() => handleSelect(dog)}
                style={{
                  padding: "12px",
                  cursor: "pointer",
                  borderBottom: "1px solid var(--theme-elevation-100)",
                  transition: "background-color 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    "var(--theme-elevation-50)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "14px",
                    marginBottom: "4px",
                    color: "var(--theme-elevation-1000)",
                  }}
                >
                  {dog.name}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--theme-elevation-600)",
                  }}
                >
                  {formatSex(dog.sex)}
                  {dog.date_of_birth &&
                    ` | Born: ${formatDate(dog.date_of_birth)}`}
                </div>
              </li>
            ))}
          </ul>
        )}

        {isOpen &&
          !isLoading &&
          suggestions.length === 0 &&
          inputValue.length >= 2 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "var(--theme-elevation-0)",
                border: "1px solid var(--theme-elevation-150)",
                borderTop: "none",
                borderRadius: "0 0 4px 4px",
                padding: "12px",
                fontSize: "12px",
                color: "var(--theme-elevation-600)",
                zIndex: 100,
              }}
            >
              No dogs found matching &quot;{inputValue}&quot;
            </div>
          )}
      </div>
    </div>
  );
};

export default DogTypeaheadField;
