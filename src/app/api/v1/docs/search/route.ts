import { NextRequest, NextResponse } from "next/server";
import { INITIAL_DOCUMENTS } from "@/data/documents";
import { OfficeSize } from "@/types/kb";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const category = (searchParams.get("category") || "").trim();
  const domain = (searchParams.get("domain") || "").trim();
  const office = (searchParams.get("office") || "").trim() as OfficeSize | "";

  const published = INITIAL_DOCUMENTS.filter((doc) => doc.status === "published");

  const results = published.filter((doc) => {
    if (category && doc.category !== category) return false;
    if (domain && doc.workDomain !== domain && doc.delegationType !== domain) return false;
    if (office && !doc.officeSizes.includes(office)) return false;
    if (q) {
      const hay = `${doc.id} ${doc.docNumber} ${doc.title} ${doc.summary} ${doc.markdown}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    apiVersion: "v1",
    total: results.length,
    filters: { q: q || null, category: category || null, domain: domain || null, office: office || null },
    items: results.map((doc) => ({
      id: doc.id,
      docNumber: doc.docNumber,
      title: doc.title,
      category: doc.category,
      workDomain: doc.workDomain || null,
      delegationType: doc.delegationType || null,
      officeSizes: doc.officeSizes,
      effectiveDate: doc.effectiveDate,
      verifiedBy: doc.verifiedBy || null,
      npcSpecialist: doc.npcId,
      markdownUrl: `/api/v1/docs/${doc.id}.md`,
      summary: doc.summary,
    })),
  });
}
