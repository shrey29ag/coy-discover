import { NextResponse } from "next/server";
import { DiscoverError, parseSwipeBody, recordSwipe } from "@/lib/discover";
import { deps, errorResponse, noStore } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      throw new DiscoverError(400, "Body must be valid JSON");
    }
    const { profileId, direction } = parseSwipeBody(body);
    const result = await recordSwipe(deps(), profileId, direction);
    return NextResponse.json(result, { headers: noStore });
  } catch (err) {
    return errorResponse(err);
  }
}
