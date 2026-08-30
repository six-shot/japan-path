import { NextResponse } from "next/server";
import { watchlist } from "@/lib/content";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    note: "Daily check ready.",
    watch: watchlist.length,
  });
}
