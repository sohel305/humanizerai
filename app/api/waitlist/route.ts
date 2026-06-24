import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !email.includes("@")) {
      return Response.json({ error: "Valid email is required" }, { status: 400 });
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error } = await supabaseAdmin
      .from("waitlist")
      .insert({ email, created_at: new Date().toISOString() });

    if (error) {
      console.error("Waitlist insert error:", error);
      // Fail gracefully if table doesn't exist yet, we'll prompt the user to create it
      if (error.code === '42P01') { // undefined_table
        return Response.json({ error: "Table 'waitlist' does not exist in DB yet." }, { status: 500 });
      }
      return Response.json({ error: "Failed to join waitlist" }, { status: 500 });
    }

    return Response.json({ success: true });
  } catch (err) {
    console.error("Waitlist route crashed:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
