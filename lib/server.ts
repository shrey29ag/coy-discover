import "server-only";
import { NextResponse } from "next/server";
import { PROFILES } from "@/data/profiles";
import { INBOUND_LIKES } from "@/data/inbound-likes";
import { DiscoverError, type DiscoverDeps } from "./discover";
import { getStore } from "./store";

export function deps(): DiscoverDeps {
  return { store: getStore(), profiles: PROFILES, inboundLikes: INBOUND_LIKES };
}

export function errorResponse(err: unknown) {
  if (err instanceof DiscoverError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error(err);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

export const noStore = { "Cache-Control": "no-store" };
