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

function stripThinkAndExtractJson(raw: string): string {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenced = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : withoutThink;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return candidate.slice(firstBrace, lastBrace + 1);
  }
  return candidate;
}

function buildSystemInstruction(
  activeNpcId: NpcId,
  persona: SsoPersona,
  publishedDocs: KbDocument[]
): string {
  const kbContext = publishedDocs
    .map(
      (d) =>
        `[${d.id}] ${d.title} (${d.docNumber}) | NPC: ${d.npcId} | หมวด: ${d.category} | งาน: ${d.workDomain || "-"} | มอบอำนาจ: ${d.delegationType || "-"}\n${d.markdown}`
    )
    .join("\n\n---\n\n");

  const officeInfo = OFFICE_SIZE_META[persona.officeSize];
  const currentNpc = NPCS[activeNpcId];

  return `คุณคือ "${currentNpc.name}" (${currentNpc.title}) ในระบบ PEA Knowledge Base ของการไฟฟ้าส่วนภูมิภาค (กฟภ.)
ข้อมูลผู้ใช้จาก PEA SSO:
- ชื่อ: ${persona.fullName}
- ตำแหน่ง: ${persona.position} (${persona.level})
- แผนก: ${persona.department}
- สังกัดขนาดสำนักงาน: ${officeInfo.label} (${persona.officeSize})

คลังเอกสาร Markdown ที่ผ่านการตรวจสอบแล้ว (ใช้เฉพาะข้อมูลนี้ในการอ้างอิงเท่านั้น):
${kbContext}

กติกาการตอบ (สำคัญมาก):
1. ตอบเป็น JSON object เท่านั้น ห้ามมีข้อความอื่นนอก JSON และต้องมีคีย์: "reply", "authorityTailoring", "spawnNpcId", "spawnReason", "specialistReply", "citations"
2. หากคุณคือ "คุณแพรวา" (librarian):
   - วิเคราะห์ว่าคำถามควรส่งต่อไปให้ NPC ผู้เชี่ยวชาญคนใดใน ["engineering", "legal", "finance_hr", "business_ops"]
   - ใส่ข้อความทักทายและแนะนำการส่งต่ออย่างสุภาพใน "reply"
   - ใส่รหัสผู้เชี่ยวชาญใน "spawnNpcId" และเหตุผลสั้นๆ ใน "spawnReason"
   - ใส่คำตอบเชิงลึกตามระเบียบในฐานะผู้เชี่ยวชาญคนนั้นลงใน "specialistReply"
   - ใส่ประโยคขมวดท้ายปรับตามตำแหน่งและสังกัด SSO ของผู้ใช้ลงใน "authorityTailoring"
3. หากคุณคือ NPC ผู้เชี่ยวชาญเฉพาะด้านอยู่แล้ว:
   - ตอบหลักการตามระเบียบ/หลักเกณฑ์ก่อนใน "reply" (กระชับ ชัดเจน อ่านง่าย ใช้ bullet ได้)
   - ขมวดท้ายปรับตามตำแหน่งและสังกัดของพนักงานใน "authorityTailoring"
   - ตั้งค่า "spawnNpcId": "none"
4. แนบ "citations" เป็น array ของ {"docId": "DOC-01", "clauseId": "ข้อ 4.2"} ให้ตรงกับคลังเอกสาร`;
}

function formatStructuredResponse(
  parsed: StructuredAgentReply & { spawnNpcId?: string | null },
  activeNpcId: NpcId,
  publishedDocs: KbDocument[],
  poweredBy: "gemini" | "fallback"
) {
  const validSpawn =
    activeNpcId === "librarian" &&
    parsed.spawnNpcId &&
    ["engineering", "legal", "finance_hr", "business_ops"].includes(parsed.spawnNpcId)
      ? (parsed.spawnNpcId as Exclude<NpcId, "librarian">)
      : undefined;

  return {
    reply: parsed.reply,
    authorityTailoring: parsed.authorityTailoring,
    spawnNpcId: validSpawn,
    spawnReason: parsed.spawnReason || undefined,
    specialistReply: validSpawn ? parsed.specialistReply || parsed.reply : undefined,
    citations: buildCitations(parsed.citations, publishedDocs),
    poweredBy,
  };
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

    const systemInstruction = buildSystemInstruction(activeNpcId, persona, publishedDocs);

    // 1. Primary: ThaiLLM OpenAI-compatible API
    const thaiLlmKey = process.env.THAILLM_API_KEY?.trim();
    if (thaiLlmKey) {
      const thaiLlmUrl =
        process.env.THAILLM_API_URL?.trim() ||
        "https://thaillm.or.th/api/v1/chat/completions";
      const thaiLlmModel =
        process.env.THAILLM_MODEL?.trim() || "openthaigpt-thaillm-8b-instruct-v7.2";

      try {
        const res = await fetch(thaiLlmUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${thaiLlmKey}`,
          },
          body: JSON.stringify({
            model: thaiLlmModel,
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: message },
            ],
            max_tokens: 2048,
            temperature: 0.3,
          }),
        });

        if (res.ok) {
          const json = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const rawContent = json.choices?.[0]?.message?.content || "";
          const cleaned = stripThinkAndExtractJson(rawContent);
          try {
            const parsed = JSON.parse(cleaned) as StructuredAgentReply & {
              spawnNpcId?: string;
            };
            if (parsed.reply) {
              return NextResponse.json(
                formatStructuredResponse(parsed, activeNpcId, publishedDocs, "gemini")
              );
            }
          } catch {
            // If model returned plain Thai text instead of JSON, still use its reply cleanly
            const plainText = rawContent
              .replace(/<think>[\s\S]*?<\/think>/gi, "")
              .trim();
            if (plainText) {
              const fallback = smartFallbackReply(message, activeNpcId, persona, publishedDocs);
              return NextResponse.json({
                ...fallback,
                reply: activeNpcId === "librarian" ? fallback.reply : plainText,
                specialistReply:
                  activeNpcId === "librarian" ? plainText : undefined,
                poweredBy: "gemini" as const,
              });
            }
          }
        } else {
          console.error("ThaiLLM API non-OK status:", res.status);
        }
      } catch (thaiErr) {
        console.error("ThaiLLM API error, falling back:", thaiErr);
      }
    }

    // 2. Secondary: Gemini API (if configured)
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey) {
      const client = new GoogleGenAI({ apiKey });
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

        return NextResponse.json(
          formatStructuredResponse(parsed, activeNpcId, publishedDocs, "gemini")
        );
      } catch (geminiErr) {
        console.error("Gemini API error, falling back to Smart Demo mode:", geminiErr);
      }
    }

    // 3. Fallback: Smart Demo mode
    const fallback = smartFallbackReply(message, activeNpcId, persona, publishedDocs);
    return NextResponse.json(fallback);
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการประมวลผลคำถาม" }, { status: 500 });
  }
}
