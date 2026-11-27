import { NextResponse } from "next/server";
import { getFeed } from "@/lib/discover";
import { deps, errorResponse, noStore } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profiles = await getFeed(deps());
    return NextResponse.json({ profiles }, { headers: noStore });
  } catch (err) {
    return errorResponse(err);
  }
}
