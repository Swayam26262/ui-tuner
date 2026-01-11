export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    styles: [
      { id: "default", label: "Default" },
      { id: "modern", label: "Modern" },
      { id: "minimal", label: "Minimal" },
      { id: "brand", label: "Brand" },
    ],
  });
}
