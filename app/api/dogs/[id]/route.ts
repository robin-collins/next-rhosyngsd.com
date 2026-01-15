import { NextResponse } from "next/server";
import { db } from "@/lib/db";

interface DogUpdateData {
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

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const dogId = parseInt(params.id);

    if (isNaN(dogId)) {
      return NextResponse.json({ error: "Invalid dog ID" }, { status: 400 });
    }

    const result = await db.query(`SELECT * FROM dogs WHERE id = $1`, [dogId]);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    return NextResponse.json({ dog: result.rows[0] });
  } catch (error) {
    console.error("Error fetching dog:", error);
    return NextResponse.json({ error: "Failed to fetch dog" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const dogId = parseInt(params.id);

    if (isNaN(dogId)) {
      return NextResponse.json({ error: "Invalid dog ID" }, { status: 400 });
    }

    const body: DogUpdateData = await request.json();

    // Validate required fields
    if (!body.name || body.name.trim() === "") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const result = await db.query(
      `UPDATE dogs SET
        name = $1,
        sex = $2,
        date_of_birth = $3,
        registration_number = $4,
        sire = $5,
        dam = $6,
        titles = $7,
        obedience = $8,
        grade = $9,
        classification = $10,
        certifications = $11,
        hip_score = $12,
        elbow_score = $13,
        hneg = $14,
        colour = $15,
        height = $16,
        eye_colour = $17,
        owner = $18,
        breeder = $19,
        imported = $20,
        microchip_tattoo = $21,
        survey_critique = $22,
        surveyor = $23,
        faults_virtues = $24,
        breeding_advice = $25,
        linebreeding = $26,
        show_results = $27,
        is_stud_dog = $28,
        is_female = $29,
        is_upcoming = $30,
        display_order = $31,
        activated = $32,
        updated_at = NOW()
      WHERE id = $33
      RETURNING *`,
      [
        body.name,
        body.sex || null,
        body.date_of_birth || null,
        body.registration_number || null,
        body.sire || null,
        body.dam || null,
        body.titles || null,
        body.obedience || null,
        body.grade || null,
        body.classification || null,
        body.certifications || null,
        body.hip_score || null,
        body.elbow_score || null,
        body.hneg || null,
        body.colour || null,
        body.height || null,
        body.eye_colour || null,
        body.owner || null,
        body.breeder || null,
        body.imported || null,
        body.microchip_tattoo || null,
        body.survey_critique || null,
        body.surveyor || null,
        body.faults_virtues || null,
        body.breeding_advice || null,
        body.linebreeding || null,
        body.show_results || null,
        body.is_stud_dog,
        body.is_female,
        body.is_upcoming,
        body.display_order,
        body.activated,
        dogId,
      ],
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    return NextResponse.json({ dog: result.rows[0] });
  } catch (error) {
    console.error("Error updating dog:", error);
    return NextResponse.json(
      { error: "Failed to update dog" },
      { status: 500 },
    );
  }
}
