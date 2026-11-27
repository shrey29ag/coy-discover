import { NextResponse } from "next/server";
import { resetDemo } from "@/lib/discover";
import { deps, errorResponse } from "@/lib/server";

export const dynamic = "force-dynamic";

/** Demo helper: clears all swipes and matches so the feed starts fresh. */
export async function POST() {
  try {
    await resetDemo(deps());
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
