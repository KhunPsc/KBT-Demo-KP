import { INITIAL_DOCUMENTS } from "@/data/documents";
import { NPCS } from "@/data/npcs";
import { ChatCitation, KbDocument, NpcId, OfficeSize, SsoPersona } from "@/types/kb";

export function buildCitations(
  rawCitations: Array<{ docId: string; clauseId: string }> | undefined,
  docs: KbDocument[]
): ChatCitation[] {
  if (!rawCitations || rawCitations.length === 0) return [];
  const resolved: ChatCitation[] = [];
  for (const item of rawCitations) {
    const doc = docs.find((d) => d.id === item.docId);
    if (!doc) continue;
    const clause =
      doc.pdfClauses.find(
        (c) =>
          c.clauseId === item.clauseId ||
          c.clauseId.includes(item.clauseId) ||
          item.clauseId.includes(c.clauseId)
      ) || doc.pdfClauses[0];
    if (!clause) continue;
    if (resolved.some((r) => r.docId === doc.id && r.clauseId === clause.clauseId)) {
      continue;
    }
    resolved.push({
      docId: doc.id,
      docTitle: doc.shortTitle,
      clauseId: clause.clauseId,
      pageNumber: clause.pageNumber,
      snippet: clause.body,
    });
  }
  return resolved;
}

export function smartFallbackReply(
  message: string,
  activeNpcId: NpcId,
  persona: SsoPersona,
  docs: KbDocument[]
) {
  const q = message.toLowerCase();
  const publishedDocs = docs.filter((d) => d.status === "published");

  const isProcurement =
    q.includes("จัดซื้อ") ||
    q.includes("จัดจ้าง") ||
    q.includes("ซ่อมด่วน") ||
    q.includes("150,000") ||
    q.includes("1.5 แสน") ||
    q.includes("วงเงิน") ||
    q.includes("อนุมัติ") ||
    q.includes("เฉพาะเจาะจง");

  const isLegalComplaint =
    q.includes("แจ้งความ") ||
    q.includes("ละเมิด") ||
    q.includes("ร้องทุกข์") ||
    q.includes("ขโมยไฟ") ||
    q.includes("มิเตอร์");

  const isSafetyOrOutage =
    q.includes("ดับไฟ") ||
    q.includes("22 kv") ||
    q.includes("22kv") ||
    q.includes("ความปลอดภัย") ||
    q.includes("ppe") ||
    q.includes("บำรุงรักษา");

  const isConstruction =
    q.includes("ก่อสร้าง") ||
    q.includes("ขยายเขต") ||
    q.includes("ตรวจรับ") ||
    q.includes("โยธา");

  const isFinanceOrWelfare =
    q.includes("เบี้ยเลี้ยง") ||
    q.includes("ที่พัก") ||
    q.includes("เดินทาง") ||
    q.includes("รักษาพยาบาล") ||
    q.includes("สวัสดิการ") ||
    q.includes("เบิก");

  const isBusinessOrAdmin =
    q.includes("โซลาร์") ||
    q.includes("solar") ||
    q.includes("volta") ||
    q.includes("ev") ||
    q.includes("ธุรกิจเสริม") ||
    q.includes("สารบรรณ") ||
    q.includes("หนังสือราชการ");

  let targetNpc: Exclude<NpcId, "librarian"> =
    activeNpcId === "librarian" ? "legal" : activeNpcId;
  let spawnReason = "ผู้เชี่ยวชาญเฉพาะด้านพร้อมตรวจสอบระเบียบและอำนาจอนุมัติให้คุณครับ";
  let answerText = "";
  let authorityTailoring = "";
  let rawCitations: Array<{ docId: string; clauseId: string }> = [];

  if (isLegalComplaint) {
    targetNpc = "legal";
    spawnReason = "คำถามเกี่ยวกับการมอบอำนาจแจ้งความร้องทุกข์กรณีละเมิดการใช้ไฟฟ้า";
    answerText =
      "ตาม **หนังสือมอบอำนาจการแจ้งความร้องทุกข์และดำเนินคดี (กฟภ. มอ. 28/2567)** ข้อ 2.1 กำหนดอำนาจแจ้งความร้องทุกข์กรณีละเมิดการใช้ไฟฟ้าตามมูลค่าความเสียหาย ดังนี้ครับ:\n\n" +
      "- **กฟส.**: ผจก.กฟส. หรือผู้รับมอบอำนาจช่วง แจ้งความได้ในมูลค่าความเสียหายเบื้องต้น **ไม่เกิน 200,000 บาท** (รายงานสำเนาบันทึกประจำวันต่อ กฟจ. ภายใน 3 วันทำการ)\n" +
      "- **กฟจ.**: ผจก.กฟจ. แจ้งความและเจรจาเรียกค่าเสียหายทางแพ่ง **ไม่เกิน 1,000,000 บาท**\n" +
      "- **กฟข.**: ผอ.กฟข. / งานกฎหมายเขต ดำเนินการกรณีความเสียหาย **เกิน 1,000,000 บาท**\n\n" +
      "ทั้งนี้ต้องเตรียมหลักฐานตามข้อ 2.2 ได้แก่ แบบ กฟภ. มต.1 พร้อมพยาน 2 คน ภาพถ่ายจุดละเมิด และตารางคำนวณหน่วยไฟฟ้าครับ";
    rawCitations = [
      { docId: "DOC-02", clauseId: "ข้อ 2.1" },
      { docId: "DOC-02", clauseId: "ข้อ 2.2" },
    ];
    if (persona.officeSize === "PEA_BRANCH") {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ หากมูลค่าความเสียหายไม่เกิน 200,000 บาท ผจก.กฟส. สามารถมอบอำนาจช่วงไปแจ้งความร้องทุกข์ได้ทันทีตามข้อ 2.1 แล้วส่งสำเนาบันทึกประจำวันรายงาน กฟจ. ภายใน 3 วันทำการครับ`;
    } else if (persona.officeSize === "PEA_PROVINCE") {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ ผจก.กฟจ. มีอำนาจแจ้งความร้องทุกข์และเจรจาเรียกค่าเสียหายได้ถึง 1,000,000 บาทตามข้อ 2.1 ครับ`;
    } else {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ สามารถกำกับดูแลและดำเนินคดีกรณีมูลค่าความเสียหายเกิน 1,000,000 บาท หรือประสานฝ่ายกฎหมายได้โดยตรงตามข้อ 2.1 ครับ`;
    }
  } else if (isProcurement) {
    targetNpc = "legal";
    spawnReason = "คำถามเกี่ยวกับวงเงินและหนังสือมอบอำนาจการจัดซื้อจัดจ้างกรณีเร่งด่วน";
    answerText =
      "ตาม **หนังสือมอบอำนาจการสั่งซื้อ สั่งจ้าง กรณีเร่งด่วนและวิธีเฉพาะเจาะจง (กฟภ. มอ. 12/2567)** ข้อ 4.1 และข้อ 4.2 กำหนดเกณฑ์วงเงินอนุมัติแยกตามขนาดสำนักงาน ดังนี้ครับ:\n\n" +
      "- **กฟส. (การไฟฟ้าสาขา)**: ผจก.กฟส. อนุมัติได้ **ไม่เกิน 100,000 บาท**\n" +
      "- **กฟจ. (การไฟฟ้าจังหวัด)**: ผจก.กฟจ. อนุมัติได้ **ไม่เกิน 500,000 บาท**\n" +
      "- **กฟข. (การไฟฟ้าเขต)**: ผอ.กฟข. อนุมัติได้ **ไม่เกิน 2,000,000 บาท**\n" +
      "- **กฟญ. (สำนักงานใหญ่)**: ผอ.ฝ่าย ไม่เกิน 5,000,000 บาท / รองผู้ว่าการขึ้นไปเกิน 5,000,000 บาท\n\n" +
      "หลังดำเนินการเร่งด่วนแล้ว ให้แนบบันทึกชี้แจงเหตุผล ใบเสนอราคา/ใบกำกับภาษี และใบตรวจรับ รายงานขอความเห็นชอบภายใน 5 วันทำการ (ข้อ 4.3)";
    rawCitations = [
      { docId: "DOC-01", clauseId: "ข้อ 4.2" },
      { docId: "DOC-01", clauseId: "ข้อ 4.3" },
    ];
    if (persona.officeSize === "PEA_BRANCH") {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ วงเงินอนุมัติของ ผจก.กฟส. คือไม่เกิน 100,000 บาท (ข้อ 4.2.1) ดังนั้นหากเป็นรายการวงเงิน 150,000 บาท จะเกินอำนาจ กฟส. ต้องเสนอขออนุมัติต่อ ผจก.กฟจ. ต้นสังกัด ตามข้อ 4.2.2 ครับ`;
    } else if (persona.officeSize === "PEA_PROVINCE") {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ วงเงิน 150,000 บาท อยู่ในอำนาจอนุมัติของ ผจก.กฟจ. (ไม่เกิน 500,000 บาท) ตามข้อ 4.2.2 สามารถเสนอ ผจก.กฟจ. อนุมัติได้ทันทีครับ`;
    } else if (persona.officeSize === "PEA_REGION") {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ ผอ.กฟข. มีอำนาจอนุมัติได้สูงสุดถึง 2,000,000 บาท ตามข้อ 4.2.3 วงเงินดังกล่าวอยู่ในอำนาจระดับเขตเรียบร้อยครับ`;
    } else {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ หน่วยงานระดับ กฟญ. มีอำนาจอนุมัติระดับ ผอ.ฝ่าย ไม่เกิน 5,000,000 บาท ตามข้อ 4.2.4 ครับ`;
    }
  } else if (isSafetyOrOutage) {
    targetNpc = "engineering";
    spawnReason = "คำถามเกี่ยวกับคู่มือความปลอดภัยและการขออนุมัติดับไฟระบบจำหน่าย 22 kV";
    answerText =
      "ตาม **คู่มือความปลอดภัยในการปฏิบัติงานระบบจำหน่าย 22 kV (กฟภ. คม. 05/2568)** มีข้อกำหนดสำคัญ 2 ส่วนครับ:\n\n" +
      "1. **การขออนุมัติดับไฟตามแผน (ข้อ 3.1)**:\n" +
      "   - สายจำหน่าย 22 kV (กฟส./กฟจ.): ยื่นผ่านระบบ OMS ล่วงหน้าอย่างน้อย **7 วันทำการ** และแจ้งผู้ใช้ไฟล่วงหน้าอย่างน้อย 3 วัน\n" +
      "   - สายส่ง 115 kV (กฟข.): ขออนุมัติ SCADA เขตล่วงหน้าอย่างน้อย **14 วันทำการ**\n" +
      "2. **มาตรการความปลอดภัย 5 Golden Rules & PPE บังคับ (ข้อ 3.2)**: ปลดวงจร, Lock-out/Tag-out, ทดสอบไม่มีไฟ, ต่อลงดินชั่วคราวทั้งสองด้าน และสวมหมวก Class E + ถุงมือยางฉนวน Class 2/3 + รองเท้าฉนวน + Full-body Harness ครบชุดครับ";
    rawCitations = [
      { docId: "DOC-03", clauseId: "ข้อ 3.1" },
      { docId: "DOC-03", clauseId: "ข้อ 3.2" },
    ];
    if (persona.officeSize === "PEA_REGION") {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ หากเป็นงานระบบส่ง 115 kV หรือสถานีไฟฟ้า ต้องยื่นขออนุมัติผ่านศูนย์ SCADA เขตล่วงหน้าอย่างน้อย 14 วันทำการตามข้อ 3.1 ครับ`;
    } else {
      authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ การดับไฟระบบจำหน่าย 22 kV ตามแผนต้องยื่นผ่าน OMS ล่วงหน้า 7 วันทำการ และรับ Switching Code จากศูนย์สั่งการก่อนปฏิบัติงานทุกครั้งตามข้อ 3.1–3.2 ครับ`;
    }
  } else if (isConstruction) {
    targetNpc = "engineering";
    spawnReason = "คำถามเกี่ยวกับหลักเกณฑ์การขยายเขตและตรวจรับงานก่อสร้างระบบจำหน่าย";
    answerText =
      "ตาม **หลักเกณฑ์การขยายเขตและมาตรฐานการตรวจรับงานก่อสร้าง (กฟภ. ลก. 19/2567)** ข้อ 5.1 คณะกรรมการตรวจรับต้องตรวจความลึกหลุมปักเสา ระยะหย่อนสาย ค่าความต้านทานหลักดินไม่เกิน 5 โอห์ม และแนบผลทดสอบฉนวนทุกครั้ง\n\n" +
      "สำหรับอำนาจอนุมัติแบบและตรวจรับงาน (ข้อ 5.2): กฟส. ไม่เกิน 500,000 บาท • กฟจ. ไม่เกิน 3,000,000 บาท • กฟข. ไม่เกิน 15,000,000 บาท • กฟญ. เกิน 15,000,000 บาทครับ";
    rawCitations = [
      { docId: "DOC-04", clauseId: "ข้อ 5.1" },
      { docId: "DOC-04", clauseId: "ข้อ 5.2" },
    ];
    const limitByOffice: Record<SsoPersona["officeSize"], string> = {
      PEA_BRANCH: "ไม่เกิน 500,000 บาท (หากเกินเสนอ กฟจ.)",
      PEA_PROVINCE: "ไม่เกิน 3,000,000 บาท",
      PEA_REGION: "ไม่เกิน 15,000,000 บาท",
      PEA_HQ: "เกิน 15,000,000 บาท และกำหนดมาตรฐานกลาง",
    };
    authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ ขอบเขตอำนาจอนุมัติแบบและตรวจรับงานก่อสร้างจะอยู่ที่ ${limitByOffice[persona.officeSize]} ตามข้อ 5.2 ครับ`;
  } else if (isFinanceOrWelfare) {
    targetNpc = "finance_hr";
    spawnReason = "คำถามเกี่ยวกับระเบียบการเบิกค่าเดินทางและสิทธิ์สวัสดิการพนักงาน";
    answerText =
      "ตาม **ระเบียบว่าด้วยการเบิกค่าใช้จ่ายเดินทางและสิทธิ์สวัสดิการ (กฟภ. รบ. 09/2568)** ข้อ 6.1 กำหนดอัตราเบิกจ่ายแยกตามระดับพนักงาน ดังนี้ค่ะ:\n\n" +
      "- **ระดับ 3–7**: ค่าเบี้ยเลี้ยง **300 บาท/วัน** • ค่าที่พักจ่ายจริงไม่เกิน **1,600 บาท/คืน** (เหมาจ่าย 900 บาท/คืน)\n" +
      "- **ระดับ 8–9**: ค่าเบี้ยเลี้ยง **350 บาท/วัน** • ค่าที่พักจ่ายจริงไม่เกิน **2,200 บาท/คืน** (เหมาจ่าย 1,100 บาท/คืน)\n" +
      "- **ระดับ 10 ขึ้นไป**: ค่าเบี้ยเลี้ยง **450 บาท/วัน** • ค่าที่พักจ่ายจริงไม่เกิน **3,000 บาท/คืน**\n\n" +
      "ส่วนสิทธิ์ค่ารักษาพยาบาล (ข้อ 6.3) ครอบคลุมพนักงาน คู่สมรส บิดา มารดา และบุตรไม่เกิน 3 คน โดยยื่นเบิกผ่าน ERP ภายใน 15 วันทำการค่ะ";
    rawCitations = [
      { docId: "DOC-05", clauseId: "ข้อ 6.1" },
      { docId: "DOC-05", clauseId: "ข้อ 6.3" },
    ];
    const isLevel10 = persona.level.includes("10");
    const isLevel89 = persona.level.includes("8") || persona.level.includes("9");
    const rateText = isLevel10
      ? "ค่าเบี้ยเลี้ยง 450 บาท/วัน และค่าเช่าที่พักไม่เกิน 3,000 บาท/คืน"
      : isLevel89
      ? "ค่าเบี้ยเลี้ยง 350 บาท/วัน และค่าเช่าที่พักไม่เกิน 2,200 บาท/คืน"
      : "ค่าเบี้ยเลี้ยง 300 บาท/วัน และค่าเช่าที่พักไม่เกิน 1,600 บาท/คืน";
    authorityTailoring = `จากตำแหน่ง ${persona.position} (${persona.level}) สังกัด ${persona.officeLabel} ของคุณ จะได้รับสิทธิ์เบิก ${rateText} ตามข้อ 6.1 โดยขออนุมัติเดินทางจากหัวหน้าหน่วยงานต้นสังกัดค่ะ`;
  } else if (isBusinessOrAdmin) {
    targetNpc = "business_ops";
    spawnReason = "คำถามเกี่ยวกับหลักเกณฑ์ธุรกิจเสริม (PEA Solar / VOLTA) และงานสารบรรณ";
    answerText =
      "ตาม **คำสั่งหลักเกณฑ์การให้บริการธุรกิจเสริมและงานสารบรรณ (กฟภ. คส. 33/2568)** มีแนวทางสำคัญดังนี้ครับ:\n\n" +
      "- **PEA Solar Rooftop (ข้อ 7.1)**: ขนาดไม่เกิน 50 kWp ให้ กฟส./กฟจ. สำรวจและออกใบเสนอราคาผ่าน PEA Smart Energy ได้ทันที ส่วนขนาดเกิน 50 kWp ส่งต่อทีมธุรกิจเสริม กฟข./กฟญ.\n" +
      "- **งานสารบรรณ (ข้อ 7.3)**: หนังสือราชการภายนอกต้องระบุเลขทะเบียนส่ง ชั้นความเร็ว และจัดเก็บคู่ฉบับทั้ง PDF และ Markdown เข้าระบบ Knowledge Base ภายใน 3 วันทำการครับ";
    rawCitations = [
      { docId: "DOC-06", clauseId: "ข้อ 7.1" },
      { docId: "DOC-06", clauseId: "ข้อ 7.3" },
    ];
    authorityTailoring = `จากตำแหน่ง ${persona.position} และสังกัด ${persona.officeLabel} ของคุณ สามารถดำเนินการรับคำขอเบื้องต้นสำหรับงาน Solar ไม่เกิน 50 kWp หรือส่งต่อประสานทีม กฟข. สำหรับโครงการขนาดใหญ่ได้ตามข้อ 7.1 ครับ`;
  } else {
    targetNpc = activeNpcId === "librarian" ? "legal" : activeNpcId;
    spawnReason = "คำถามทั่วไปเกี่ยวกับระเบียบและหลักเกณฑ์ของ กฟภ.";
    const matchedDoc = publishedDocs.find((d) => d.npcId === targetNpc) || publishedDocs[0];
    answerText = `จากคลังเอกสาร กฟภ. ที่เผยแพร่แล้ว เอกสารที่เกี่ยวข้องใกล้เคียงที่สุดคือ **${matchedDoc.title} (${matchedDoc.docNumber})**\n\n${matchedDoc.summary}\n\nคุณสามารถคลิกป้ายอ้างอิงด้านล่างเพื่อเปิดดูไฟล์ PDF เทียบกับ Markdown ฉบับเต็ม หรือระบุรายละเอียดเพิ่มเติม (เช่น วงเงิน ระดับแรงดัน หรือประเภทเอกสาร) เพื่อให้ตรวจสอบรายข้อได้เลยครับ`;
    rawCitations = [{ docId: matchedDoc.id, clauseId: matchedDoc.pdfClauses[0]?.clauseId || "ข้อ 1" }];
    authorityTailoring = `จากตำแหน่ง ${persona.position} (${persona.level}) สังกัด ${persona.officeLabel} ของคุณ (${persona.authoritySummary}) ระบบพร้อมเทียบเงื่อนไขเฉพาะสังกัดให้ทันทีเมื่อระบุกรณีที่ต้องการครับ`;
  }

  const citations = buildCitations(rawCitations, docs);

  if (activeNpcId === "librarian") {
    const specialist = NPCS[targetNpc];
    return {
      reply: `เรื่องนี้แพรวาตรวจสอบให้แล้วค่ะ เป็นขอบเขตความเชี่ยวชาญของ **${specialist.name} (${specialist.title})** เดี๋ยวแพรวาเชิญ${specialist.name} ออกมาช่วยตอบพร้อมเทียบสิทธิ์ตามสังกัด ${persona.officeShort} ให้ทันทีเลยนะคะ!`,
      spawnNpcId: targetNpc,
      spawnReason,
      specialistReply: answerText,
      authorityTailoring,
      citations,
      poweredBy: "fallback" as const,
    };
  }

  return {
    reply: answerText,
    authorityTailoring,
    citations,
    poweredBy: "fallback" as const,
  };
}

export function searchDocumentsLocally(
  params: { q?: string; category?: string; domain?: string; office?: OfficeSize | "" },
  docs: KbDocument[] = INITIAL_DOCUMENTS
) {
  const q = (params.q || "").trim().toLowerCase();
  const category = (params.category || "").trim();
  const domain = (params.domain || "").trim();
  const office = (params.office || "").trim() as OfficeSize | "";

  const published = docs.filter((doc) => doc.status === "published");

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

  return {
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
  };
}

export function getDocumentMarkdownLocally(
  id: string,
  docs: KbDocument[] = INITIAL_DOCUMENTS
) {
  const cleanId = id.replace(/\.md$/i, "").toUpperCase();
  const doc = docs.find((d) => d.id.toUpperCase() === cleanId);
  if (!doc) {
    return {
      status: 404,
      contentType: "application/json; charset=utf-8",
      body: JSON.stringify({ error: `Document '${cleanId}' not found` }, null, 2),
    };
  }
  return {
    status: 200,
    contentType: "text/markdown; charset=utf-8",
    body: doc.markdown,
  };
}
