import { NextRequest, NextResponse } from "next/server";
import { INITIAL_DOCUMENTS } from "@/data/documents";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cleanId = id.replace(/\.md$/i, "").toUpperCase();
  const doc = INITIAL_DOCUMENTS.find((d) => d.id.toUpperCase() === cleanId);

  if (!doc) {
    return NextResponse.json(
      { error: `Document '${cleanId}' not found` },
      { status: 404 }
    );
  }

  return new NextResponse(doc.markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-PEA-Doc-Id": doc.id,
      "X-PEA-Doc-Number": encodeURIComponent(doc.docNumber),
      "X-PEA-Doc-Status": doc.status,
    },
  });
}
