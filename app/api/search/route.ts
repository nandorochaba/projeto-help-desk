import { NextResponse, type NextRequest } from "next/server";
import { runGlobalSearch } from "@/lib/data/queries";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const q = request.nextUrl.searchParams.get("q") ?? "";
  const results = await runGlobalSearch(q);
  return NextResponse.json(results);
}
