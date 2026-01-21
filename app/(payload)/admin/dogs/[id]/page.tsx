import { getPayload } from "payload";
import { sql } from "drizzle-orm";
import config from "@payload-config";
import Link from "next/link";
import { notFound } from "next/navigation";
import DogEditForm from "./DogEditForm";

export default async function DogEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const payload = await getPayload({ config });
  const { id } = await params;
  const dogId = parseInt(id);

  if (isNaN(dogId)) {
    notFound();
  }

  // Fetch the dog from PostgreSQL using Drizzle sql template
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = await (payload.db.drizzle.execute as any)(
    sql`SELECT
      id, name, sex, date_of_birth, registration_number,
      sire, dam, titles, obedience, grade, classification, certifications,
      hip_score, elbow_score, hneg,
      colour, height, eye_colour,
      owner, breeder, imported, microchip_tattoo,
      survey_critique, surveyor, faults_virtues, breeding_advice, linebreeding, show_results,
      is_stud_dog, is_female, is_upcoming, display_order, activated,
      created_at, updated_at
    FROM public.dogs
    WHERE id = ${dogId}`,
  );

  const rows = result.rows as Record<string, unknown>[];
  const dog = rows[0];

  if (!dog) {
    notFound();
  }

  // Format dates for input fields
  const formattedDog = {
    ...dog,
    date_of_birth: dog.date_of_birth
      ? new Date(dog.date_of_birth as string).toISOString().split("T")[0]
      : "",
  } as {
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
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div
          style={{
            marginBottom: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                marginBottom: "0.5rem",
              }}
            >
              Edit Dog: {dog.name as string}
            </h1>
            <p style={{ color: "#666", fontSize: "14px" }}>
              ID: {dog.id as number}
            </p>
          </div>
          <Link
            href="/admin/dogs"
            style={{
              padding: "10px 20px",
              backgroundColor: "#f5f5f5",
              color: "#333",
              textDecoration: "none",
              borderRadius: "4px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            Back to List
          </Link>
        </div>

        <DogEditForm dog={formattedDog} />
      </div>
    </div>
  );
}
