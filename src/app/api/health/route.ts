export const dynamic = "force-static";

export function GET() {
  return Response.json({ status: "healthy", service: "Tapal Website" });
}
