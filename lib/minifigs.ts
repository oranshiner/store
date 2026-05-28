import "server-only";
import { neon } from "@neondatabase/serverless";

export type Minifig = {
  id: string;
  category: string;
  item_id: string;
  owner_email: string;
  owner_name: string | null;
  created_at: string;
};

// Lazily create the SQL client so the app can build without DATABASE_URL set.
let _sql: ReturnType<typeof neon> | null = null;
function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not set. Connect a Neon database first.");
    }
    _sql = neon(url);
  }
  return _sql;
}

// Create the table on first use (idempotent, runs once per server instance).
let tableReady: Promise<void> | null = null;
function ensureTable() {
  if (!tableReady) {
    const sql = getSql();
    tableReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS minifigs (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          category text NOT NULL,
          item_id text NOT NULL,
          owner_email text NOT NULL,
          owner_name text,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  return tableReady;
}

export async function getMinifigs(category: string): Promise<Minifig[]> {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    SELECT id, category, item_id, owner_email, owner_name, created_at
    FROM minifigs
    WHERE category = ${category}
    ORDER BY created_at DESC
  `;
  return rows as unknown as Minifig[];
}

export async function createMinifig(input: {
  category: string;
  itemId: string;
  ownerEmail: string;
  ownerName: string | null;
}): Promise<void> {
  await ensureTable();
  const sql = getSql();
  await sql`
    INSERT INTO minifigs (category, item_id, owner_email, owner_name)
    VALUES (${input.category}, ${input.itemId}, ${input.ownerEmail}, ${input.ownerName})
  `;
}

// Deletes only if the requester owns the post. Returns true if a row was removed.
export async function deleteMinifig(
  id: string,
  ownerEmail: string,
): Promise<boolean> {
  await ensureTable();
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM minifigs
    WHERE id = ${id} AND owner_email = ${ownerEmail}
    RETURNING id
  `) as { id: string }[];
  return rows.length > 0;
}
