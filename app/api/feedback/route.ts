import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { feedback, timestamp } = await req.json();
    if (!feedback || feedback.trim().length === 0) {
      return Response.json({ error: "Empty feedback" }, { status: 400 });
    }
    const { error } = await supabase.from("feedback").insert({
      text: feedback.trim().substring(0, 1000), // max 1000 chars
      created_at: timestamp || new Date().toISOString(),
    });
    if (error) console.error("Feedback insert error:", error);
    return Response.json({ success: true });
  } catch (e) {
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
