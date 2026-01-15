import { NextResponse } from "next/server";

/**
 * Health check endpoint for Docker container health monitoring
 * Used by Docker HEALTHCHECK to verify the application is running
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "rhosyngsd.com",
    },
    { status: 200 },
  );
}
