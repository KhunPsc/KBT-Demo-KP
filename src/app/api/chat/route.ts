import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { INITIAL_DOCUMENTS } from "@/data/documents";
import { NPCS } from "@/data/npcs";
import { OFFICE_SIZE_META } from "@/data/sso-personas";
import { KbDocument, NpcId, SsoPersona } from "@/types/kb";
import { buildCitations, smartFallbackReply } from "@/lib/smart-fallback";

interface ChatRequestBody {
  message: string;
  activeNpcId: NpcId;
  persona: SsoPersona;
  documents?: KbDocument[];
}

interface StructuredAgentReply {
  reply: string;
  authorityTailoring?: string;
  spawnNpcId?: Exclude<NpcId, "librarian"> | null;
  spawnReason?: string | null;
  specialistReply?: string | null;
  citations?: Array<{
    docId: string;
    clauseId: string;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const { message, activeNpcId, persona } = body;
    const docs =
      body.documents && body.documents.length > 0 ? body.documents : INITIAL_DOCUMENTS;
    const publishedDocs = docs.filter((d) => d.status === "published");

    if (!message || !message.trim()) {
      return NextResponse.json({ error: "กรุณาระบุคำถาม" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      const fallback = smartFallbackReply(message, activeNpcId, persona, publishedDocs);
      return NextResponse.json(fallback);
    }

    const client = new GoogleGenAI({ apiKey });
    const kbContext = publishedDocs
      .map(
        (d) =>
          `[${d.id}] ${d.title} (${d.docNumber}) | NPC: ${d.npcId} | หมวด: ${d.category} | งาน: ${d.workDomain || "-"} | มอบอำนาจ: ${d.delegationType || "-"}\n${d.markdown}`
      )
      .join("\n\n---\n\n");

    const officeInfo = OFFICE_SIZE_META[persona.officeSize];
    const currentNpc = NPCS[activeNpcId];

    const systemInstruction = `คุณคือ "${currentNpc.name}" (${currentNpc.title}) ในระบบ PEA Knowledge Base ของการไฟฟ้าส่วนภูมิภาค (กฟภ.)
ข้อมูลผู้ใช้จาก PEA SSO:
- ชื่อ: ${persona.fullName}
- ตำแหน่ง: ${persona.position} (${persona.level})
- แผนก: ${persona.department}
- สังกัดขนาดสำนักงาน: ${officeInfo.label} (${persona.officeSize})

คลังเอกสาร Markdown ที่ผ่านการตรวจสอบแล้ว (ใช้เฉพาะข้อมูลนี้ในการอ้างอิงเท่านั้น):
${kbContext}

กติกาการตอบ (สำคัญมาก):
1. ตอบเป็น JSON ตาม Schema ที่กำหนดเท่านั้น
2. หากคุณคือ "คุณแพรวา" (librarian):
   - ให้วิเคราะห์ว่าคำถามควรส่งต่อไปให้ NPC ผู้เชี่ยวชาญคนใดใน ["engineering", "legal", "finance_hr", "business_ops"]
   - ใส่ข้อความทักทายและแนะนำการส่งต่ออย่างสุภาพใน "reply"
   - ใส่รหัสผู้เชี่ยวชาญใน "spawnNpcId" และเหตุผลสั้นๆ ใน "spawnReason"
   - ใส่คำตอบเชิงลึกตามระเบียบในฐานะผู้เชี่ยวชาญคนนั้นลงใน "specialistReply"
   - ใส่ประโยคขมวดท้ายปรับตามตำแหน่งและสังกัด SSO ของผู้ใช้ลงใน "authorityTailoring" เช่น "จากตำแหน่งและสังกัด กฟส. ของคุณ วงเงินและอำนาจอนุมัติจะเป็นไปตามข้อ..."
3. หากคุณคือ NPC ผู้เชี่ยวชาญเฉพาะด้านอยู่แล้ว:
   - ตอบหลักการตามระเบียบ/หลักเกณฑ์ก่อนใน "reply" (กระชับ ชัดเจน อ่านง่าย ใช้ bullet ได้)
   - ขมวดท้ายปรับตามตำแหน่งและสังกัดของพนักงานใน "authorityTailoring"
   - ตั้งค่า "spawnNpcId": null
4. แนบ "citations" ที่อ้างอิง docId (เช่น "DOC-01") และ clauseId (เช่น "ข้อ 4.2") ให้ตรงกับคลังเอกสาร`;

    const responseSchema = {
      type: "object",
      properties: {
        reply: { type: "string" },
        authorityTailoring: { type: "string" },
        spawnNpcId: {
          type: "string",
          enum: ["engineering", "legal", "finance_hr", "business_ops", "none"],
        },
        spawnReason: { type: "string" },
        specialistReply: { type: "string" },
        citations: {
          type: "array",
          items: {
            type: "object",
            properties: {
              docId: { type: "string" },
              clauseId: { type: "string" },
            },
            required: ["docId", "clauseId"],
          },
        },
      },
      required: ["reply", "authorityTailoring", "citations"],
    };

    try {
      const interaction = await client.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: systemInstruction,
        input: message,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema,
        } as never,
      });

      const rawText = interaction.output_text || "";
      const parsed = JSON.parse(rawText) as StructuredAgentReply & {
        spawnNpcId?: string;
      };

      const validSpawn =
        activeNpcId === "librarian" &&
        parsed.spawnNpcId &&
        ["engineering", "legal", "finance_hr", "business_ops"].includes(parsed.spawnNpcId)
          ? (parsed.spawnNpcId as Exclude<NpcId, "librarian">)
          : undefined;

      return NextResponse.json({
        reply: parsed.reply,
        authorityTailoring: parsed.authorityTailoring,
        spawnNpcId: validSpawn,
        spawnReason: parsed.spawnReason || undefined,
        specialistReply: validSpawn ? parsed.specialistReply || parsed.reply : undefined,
        citations: buildCitations(parsed.citations, publishedDocs),
        poweredBy: "gemini" as const,
      });
    } catch (geminiErr) {
      console.error("Gemini API error, falling back to Smart Demo mode:", geminiErr);
      const fallback = smartFallbackReply(message, activeNpcId, persona, publishedDocs);
      return NextResponse.json(fallback);
    }
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการประมวลผลคำถาม" }, { status: 500 });
  }
}
