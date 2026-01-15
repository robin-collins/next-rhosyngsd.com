"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface DogData {
  id: number;
  name: string;
  sex: string | null;
  date_of_birth: string | null;
  registration_number: string | null;
  sire: string | null;
  dam: string | null;
  titles: string | null;
  obedience: string | null;
  grade: string | null;
  classification: string | null;
  certifications: string | null;
  hip_score: string | null;
  elbow_score: string | null;
  hneg: string | null;
  colour: string | null;
  height: string | null;
  eye_colour: string | null;
  owner: string | null;
  breeder: string | null;
  imported: string | null;
  microchip_tattoo: string | null;
  survey_critique: string | null;
  surveyor: string | null;
  faults_virtues: string | null;
  breeding_advice: string | null;
  linebreeding: string | null;
  show_results: string | null;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  display_order: number;
  activated: boolean;
}

interface DogEditFormProps {
  dog: DogData;
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  border: "1px solid #ddd",
  borderRadius: "4px",
  fontSize: "14px",
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "500" as const,
  fontSize: "14px",
  color: "#333",
};

const sectionStyle = {
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "8px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  marginBottom: "20px",
};

const sectionTitleStyle = {
  fontSize: "16px",
  fontWeight: "600" as const,
  marginBottom: "15px",
  paddingBottom: "10px",
  borderBottom: "1px solid #e5e7eb",
};

export default function DogEditForm({ dog }: DogEditFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<DogData>(dog);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/dogs/${dog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage({ type: "success", text: "Dog saved successfully!" });
        router.refresh();
      } else {
        const error = await response.json();
        setMessage({
          type: "error",
          text: error.message || "Failed to save dog",
        });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred while saving" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {message && (
        <div
          style={{
            padding: "15px",
            marginBottom: "20px",
            borderRadius: "4px",
            backgroundColor: message.type === "success" ? "#d4edda" : "#f8d7da",
            color: message.type === "success" ? "#155724" : "#721c24",
          }}
        >
          {message.text}
        </div>
      )}

      {/* Core Identity */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Core Identity</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Sex</label>
            <select
              name="sex"
              value={formData.sex || ""}
              onChange={handleChange}
              style={inputStyle}
            >
              <option value="">Unknown</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Date of Birth</label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Registration Number</label>
            <input
              type="text"
              name="registration_number"
              value={formData.registration_number || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Lineage */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Lineage</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>Sire</label>
            <input
              type="text"
              name="sire"
              value={formData.sire || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Dam</label>
            <input
              type="text"
              name="dam"
              value={formData.dam || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Titles & Achievements */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Titles & Achievements</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>Titles</label>
            <input
              type="text"
              name="titles"
              value={formData.titles || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Obedience</label>
            <input
              type="text"
              name="obedience"
              value={formData.obedience || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Grade</label>
            <input
              type="text"
              name="grade"
              value={formData.grade || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Classification</label>
            <input
              type="text"
              name="classification"
              value={formData.classification || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Certifications</label>
            <input
              type="text"
              name="certifications"
              value={formData.certifications || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Health */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Health</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>Hip Score</label>
            <input
              type="text"
              name="hip_score"
              value={formData.hip_score || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Elbow Score</label>
            <input
              type="text"
              name="elbow_score"
              value={formData.elbow_score || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>HNEG</label>
            <input
              type="text"
              name="hneg"
              value={formData.hneg || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Physical */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Physical Characteristics</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>Colour</label>
            <input
              type="text"
              name="colour"
              value={formData.colour || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Height</label>
            <input
              type="text"
              name="height"
              value={formData.height || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Eye Colour</label>
            <input
              type="text"
              name="eye_colour"
              value={formData.eye_colour || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Ownership */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Ownership & Origin</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>Owner</label>
            <input
              type="text"
              name="owner"
              value={formData.owner || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Breeder</label>
            <input
              type="text"
              name="breeder"
              value={formData.breeder || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Imported</label>
            <input
              type="text"
              name="imported"
              value={formData.imported || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Microchip/Tattoo</label>
            <input
              type="text"
              name="microchip_tattoo"
              value={formData.microchip_tattoo || ""}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Featured Flags */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Featured Listing</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr 1fr",
            gap: "20px",
            alignItems: "center",
          }}
        >
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              name="is_stud_dog"
              checked={formData.is_stud_dog}
              onChange={handleChange}
            />
            Stud Dog
          </label>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              name="is_female"
              checked={formData.is_female}
              onChange={handleChange}
            />
            Breeding Female
          </label>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              name="is_upcoming"
              checked={formData.is_upcoming}
              onChange={handleChange}
            />
            Upcoming
          </label>
          <div>
            <label style={labelStyle}>Display Order</label>
            <input
              type="number"
              name="display_order"
              value={formData.display_order}
              onChange={handleChange}
              style={{ ...inputStyle, width: "100px" }}
            />
          </div>
        </div>
      </div>

      {/* Status */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Status</h2>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            name="activated"
            checked={formData.activated}
            onChange={handleChange}
          />
          Active (visible on site)
        </label>
      </div>

      {/* Submit */}
      <div style={{ display: "flex", gap: "15px", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={() => router.push("/admin/dogs")}
          style={{
            padding: "12px 24px",
            backgroundColor: "#f5f5f5",
            color: "#333",
            border: "none",
            borderRadius: "4px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          style={{
            padding: "12px 24px",
            backgroundColor: saving ? "#999" : "#0070f3",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: saving ? "not-allowed" : "pointer",
          }}
        >
          {saving ? "Saving..." : "Save Dog"}
        </button>
      </div>
    </form>
  );
}
