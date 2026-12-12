import { requireCcSession } from "@/lib/command-center/guard";
import { NextResponse } from "next/server";
import { getContacts, contactsToCsv } from "@/lib/command-center/contacts";

// Behind the Command Center login (proxy.ts covers /api/command-center/*).
export const dynamic = "force-dynamic";

export async function GET() {
  const __denied = await requireCcSession();
  if (__denied) return __denied;
  const contacts = await getContacts();
  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse(contactsToCsv(contacts), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gleam-contacts-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
