export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { status: "healthy", service: "Tapal Website" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
