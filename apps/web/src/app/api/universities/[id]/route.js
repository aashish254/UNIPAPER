import sql from "@/app/api/utils/sql";

export async function GET(_request, { params }) {
  const id = parseInt(params.id, 10);
  if (!id) return Response.json({ error: "Invalid id" }, { status: 400 });
  const [row] = await sql`SELECT * FROM universities WHERE id = ${id}`;
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ university: row });
}
