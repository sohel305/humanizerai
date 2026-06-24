const { Client } = require('pg');

async function setupSupabase() {
  const client = new Client({
    connectionString: "postgresql://postgres:%40Sohel984434@db.xdrnhkgklnyrtxwklzse.supabase.co:5432/postgres"
  });

  try {
    await client.connect();
    console.log("Connected to Supabase Postgres.");

    // 1. Create profiles table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.profiles (
        id uuid references auth.users(id) on delete cascade primary key,
        email text,
        is_admin boolean default false,
        unlimited_access boolean default false
      );
    `);
    console.log("Checked/Created profiles table.");

    // 2. Add columns if they were missing on an old table
    try {
      await client.query(`ALTER TABLE public.profiles ADD COLUMN is_admin boolean default false;`);
      console.log("Added is_admin column.");
    } catch (e) {
      if (e.code !== '42701') console.error("Error adding is_admin:", e.message); // 42701 is duplicate column
    }
    
    try {
      await client.query(`ALTER TABLE public.profiles ADD COLUMN unlimited_access boolean default false;`);
      console.log("Added unlimited_access column.");
    } catch (e) {
      if (e.code !== '42701') console.error("Error adding unlimited_access:", e.message);
    }

    try {
      await client.query(`ALTER TABLE public.profiles ADD COLUMN email text;`);
      console.log("Added email column.");
    } catch (e) {
      if (e.code !== '42701') console.error("Error adding email:", e.message);
    }
    
    // 3. Sync existing users to profiles
    const usersRes = await client.query(`SELECT id, email FROM auth.users;`);
    let synced = 0;
    for (const user of usersRes.rows) {
      await client.query(`
        INSERT INTO public.profiles (id, email)
        VALUES ($1, $2)
        ON CONFLICT (id) DO NOTHING;
      `, [user.id, user.email]);
      synced++;
    }
    console.log(`Synced ${synced} users from auth.users to public.profiles.`);

    console.log("Success! The profiles table is fully set up.");
  } catch (error) {
    console.error("Database setup failed:", error);
  } finally {
    await client.end();
  }
}

setupSupabase();
