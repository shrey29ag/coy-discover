import { NextResponse } from "next/server";
import { getMatches } from "@/lib/discover";
import { deps, errorResponse, noStore } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const matches = await getMatches(deps());
    return NextResponse.json({ matches }, { headers: noStore });
  } catch (err) {
    return errorResponse(err);
  }
}
