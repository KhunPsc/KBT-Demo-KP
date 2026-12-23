"use client";

import React, { useState } from "react";
import {
  FileUp,
  CheckCircle2,
  Clock,
  FileEdit,
  FileText,
  FileCode2,
  Save,
} from "lucide-react";
import { DocCategory, DocStatus, KbDocument, NpcId } from "@/types/kb";

interface AdminStudioProps {
  documents: KbDocument[];
  onUpdateDocument: (doc: KbDocument) => void;
  onAddDocument: (doc: KbDocument) => void;
}

const STATUS_META: Record<
  DocStatus,
  { label: string; dot: string; text: string }
> = {
  published: {
    label: "เผยแพร่แล้ว",
    dot: "bg-emerald-600",
    text: "text-emerald-800",
  },
  pending_review: {
    label: "รอตรวจสอบ",
    dot: "bg-[#C7911B]",
    text: "text-[#855C10]",
  },
  draft: {
    label: "ฉบับร่าง",
    dot: "bg-slate-400",
    text: "text-slate-600",
  },
};

export function AdminStudio({
  documents,
  onUpdateDocument,
  onAddDocument,
}: AdminStudioProps) {
  const [filterStatus, setFilterStatus] = useState<DocStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    documents.find((d) => d.status === "pending_review")?.id || documents[0]?.id
  );
  const [toast, setToast] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDocNumber, setNewDocNumber] = useState("กฟภ. ลก. 52/2568");
  const [newCategory, setNewCategory] = useState<DocCategory>("หลักเกณฑ์");
  const [newNpcId, setNewNpcId] = useState<Exclude<NpcId, "librarian">>("engineering");

  const filteredDocs = documents.filter((d) =>
    filterStatus === "all" ? true : d.status === filterStatus
  );

  const activeDoc =
    documents.find((d) => d.id === selectedId) || filteredDocs[0] || documents[0];

  const [draftMarkdown, setDraftMarkdown] = useState<string>(activeDoc?.markdown || "");

  const handleSelectDoc = (doc: KbDocument) => {
    setSelectedId(doc.id);
    setDraftMarkdown(doc.markdown);
  };

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleSaveDraft = () => {
    if (!activeDoc) return;
    onUpdateDocument({
      ...activeDoc,
      markdown: draftMarkdown,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    triggerToast(`บันทึก Markdown ของ ${activeDoc.id} เรียบร้อยแล้ว`);
  };

  const handleApproveAndPublish = () => {
    if (!activeDoc) return;
    onUpdateDocument({
      ...activeDoc,
      markdown: draftMarkdown,
      status: "published",
      verifiedBy: "เจ้าหน้าที่ตรวจสอบเอกสาร (Admin Demo)",
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    triggerToast(
      `อนุมัติและเผยแพร่ ${activeDoc.id} เรียบร้อยแล้ว NPC และ API สามารถอ้างอิงได้ทันที`
    );
  };

  const handleSimulateUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nextNum = documents.length + 1;
    const newId = `DOC-0${nextNum}`;
    const generatedMd = `---
id: ${newId}
docNumber: ${newDocNumber}
category: ${newCategory}
status: pending_review
---

# ${newTitle.trim()} (${newDocNumber})

## ข้อ 1. วัตถุประสงค์และขอบเขต (แปลงอัตโนมัติจาก PDF)
เอกสารฉบับนี้ถูกแปลงจากไฟล์ PDF ต้นฉบับเป็นโครงสร้าง Markdown อัตโนมัติ เพื่อให้เจ้าหน้าที่ตรวจสอบความถูกต้องของถ้อยคำและตัวเลขก่อนเผยแพร่เข้าสู่ระบบ AI Agent

## ข้อ 2. แนวทางปฏิบัติตามระดับสำนักงาน
- กฟส. / กฟจ.: ปฏิบัติตามขั้นตอนหลักและรายงานผลผ่านระบบกลาง
- กฟข. / กฟญ.: กำกับดูแลและพิจารณาอนุมัติกรณีเกินขอบเขตระดับจังหวัด`;

    const newDoc: KbDocument = {
      id: newId,
      docNumber: newDocNumber,
      title: newTitle.trim(),
      shortTitle: newTitle.trim().slice(0, 32),
      summary: "แปลงจากไฟล์ PDF เป็น Markdown อัตโนมัติ รอเจ้าหน้าที่ตรวจสอบก่อนเผยแพร่",
      category: newCategory,
      workDomain: "สนับสนุนและธุรการ",
      officeSizes: ["PEA_HQ", "PEA_REGION", "PEA_PROVINCE", "PEA_BRANCH"],
      status: "pending_review",
      effectiveDate: "21 ธ.ค. 2568",
      ownerUnit: "หน่วยงานอัปโหลด (Admin Demo)",
      updatedAt: new Date().toISOString().slice(0, 10),
      npcId: newNpcId,
      totalPages: 5,
      markdown: generatedMd,
      pdfClauses: [
        {
          clauseId: "ข้อ 1",
          pageNumber: 1,
          heading: "ข้อ 1. วัตถุประสงค์และขอบเขต",
          body: "ข้อความต้นฉบับจากไฟล์ PDF ที่อัปโหลดเข้าสู่ระบบ เพื่อตรวจสอบความตรงกันกับ Markdown",
        },
      ],
    };

    onAddDocument(newDoc);
    setSelectedId(newDoc.id);
    setDraftMarkdown(newDoc.markdown);
    setNewTitle("");
    setShowUploadModal(false);
    triggerToast(`อัปโหลด PDF และสร้าง Markdown สำหรับ ${newDoc.id} สำเร็จ`);
  };

  return (
    <div className="flex-1 w-full bg-[#EFECEF]">
      <div className="max-w-[1600px] mx-auto w-full flex flex-col min-h-[calc(100vh-56px)] bg-white border-x border-black/8">
      {/* Top Toolbar */}
      <div className="px-6 py-4 border-b border-black/10 bg-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#18141A]">
            จัดการและตรวจสอบเอกสาร (PDF และ Markdown)
          </h2>
          <p className="text-xs text-[#524B56] mt-0.5">
            ตรวจสอบความถูกต้องของ Markdown เทียบกับ PDF ต้นฉบับก่อนอนุมัติเผยแพร่ให้ NPC และ API ใช้งาน
          </p>
        </div>

        <div className="flex items-center gap-3">
          {toast && (
            <span className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#74045F] hover:bg-[#5E034D] text-white font-medium px-4 py-2 text-xs transition-colors cursor-pointer"
          >
            <FileUp className="w-4 h-4" strokeWidth={1.5} />
            <span>อัปโหลด PDF ใหม่</span>
          </button>
        </div>
      </div>

      {/* Full-Height 3-Pane Workbench */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-132px)]">
        {/* Left Document Queue */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-black/10 bg-[#F8F7F9] flex flex-col">
          <div className="px-4 py-3 border-b border-black/10 bg-white flex items-center gap-1.5">
            {(["all", "pending_review", "published"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`text-xs font-medium px-2.5 py-1.5 rounded-md cursor-pointer transition-colors ${
                  filterStatus === st
                    ? "bg-[#74045F] text-white"
                    : "text-[#524B56] hover:bg-[#F8F7F9]"
                }`}
              >
                {st === "all"
                  ? `ทั้งหมด (${documents.length})`
                  : st === "pending_review"
                  ? `รอตรวจ (${documents.filter((d) => d.status === "pending_review").length})`
                  : `เผยแพร่ (${documents.filter((d) => d.status === "published").length})`}
              </button>
            ))}
          </div>

          <div className="divide-y divide-black/8 overflow-y-auto flex-1">
            {filteredDocs.map((doc) => {
              const isActive = activeDoc?.id === doc.id;
              const stMeta = STATUS_META[doc.status];
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => handleSelectDoc(doc)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#FBF2F9] border-l-2 border-l-[#74045F]"
                      : "bg-white hover:bg-[#F8F7F9]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-xs font-medium text-[#74045F]">
                      {doc.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${stMeta.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${stMeta.dot}`} />
                      {stMeta.label}
                    </span>
                  </div>
                  <div className="font-medium text-xs text-[#18141A] line-clamp-2">
                    {doc.title}
                  </div>
                  <div className="font-mono text-[11px] text-[#7D7582] mt-1">
                    {doc.docNumber} · {doc.updatedAt}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Side-by-Side PDF + Markdown Editor */}
        {activeDoc && (
          <section className="lg:col-span-9 flex flex-col bg-white">
            {/* Document Action Header */}
            <div className="px-5 py-3 border-b border-black/10 bg-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-medium text-[#74045F]">
                  {activeDoc.id}
                </span>
                <span className="text-xs text-[#524B56] truncate">
                  {activeDoc.docNumber} · {activeDoc.category} · {activeDoc.officeSizes.join(", ")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/15 bg-white hover:bg-[#F8F7F9] text-[#18141A] text-xs font-medium cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5 text-[#524B56]" strokeWidth={1.5} />
                  <span>บันทึก Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={handleApproveAndPublish}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#74045F] hover:bg-[#5E034D] text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>อนุมัติและเผยแพร่</span>
                </button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 overflow-hidden">
              {/* PDF Preview Pane */}
              <div className="p-5 bg-[#F3F1F5] border-r border-black/10 overflow-y-auto">
                <div className="text-xs font-medium text-[#524B56] mb-3 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" strokeWidth={1.5} />
                  <span>ต้นฉบับ PDF ({activeDoc.totalPages} หน้า)</span>
                </div>
                <div className="bg-white rounded-xl border border-black/10 p-5 space-y-4">
                  <div className="text-center border-b border-black/10 pb-3">
                    <div className="text-[11px] font-medium text-[#74045F]">
                      การไฟฟ้าส่วนภูมิภาค
                    </div>
                    <div className="text-sm font-semibold text-[#18141A] mt-1">
                      {activeDoc.title}
                    </div>
                  </div>
                  {activeDoc.pdfClauses.map((c) => (
                    <div
                      key={c.clauseId}
                      className="p-3.5 rounded-lg bg-[#F8F7F9] border border-black/8"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#18141A]">
                        <span>{c.heading}</span>
                        <span className="font-mono text-[11px] font-normal text-[#7D7582]">
                          หน้า {c.pageNumber}
                        </span>
                      </div>
                      <p className="text-xs text-[#524B56] mt-1.5 leading-relaxed">
                        {c.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Editable Markdown Pane */}
              <div className="p-5 bg-[#18141A] flex flex-col">
                <div className="text-xs font-medium text-white/80 mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <FileCode2 className="w-4 h-4 text-[#C7911B]" strokeWidth={1.5} />
                    <span>{activeDoc.id}.md</span>
                  </span>
                  <span className="font-mono text-[11px] text-white/50">
                    แก้ไขได้โดยตรง
                  </span>
                </div>
                <textarea
                  value={draftMarkdown}
                  onChange={(e) => setDraftMarkdown(e.target.value)}
                  className="flex-1 min-h-[420px] w-full rounded-xl bg-[#110E13] border border-white/10 p-4 text-xs font-mono text-white/90 leading-relaxed focus:outline-none focus:border-[#C7911B]"
                />
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Upload Simulator Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-[#18141A]/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSimulateUpload}
            className="w-full max-w-lg bg-white rounded-xl border border-black/15 p-6 space-y-4"
          >
            <h3 className="text-base font-semibold text-[#18141A] flex items-center gap-2">
              <FileUp className="w-4 h-4 text-[#74045F]" strokeWidth={1.5} />
              <span>จำลองการอัปโหลด PDF และแปลงเป็น Markdown</span>
            </h3>
            <p className="text-xs text-[#524B56]">
              กรอกชื่อเอกสารเพื่อสร้างรายการใหม่ในสถานะรอตรวจสอบ
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#18141A] mb-1">
                  ชื่อระเบียบ คำสั่ง หรือหลักเกณฑ์
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น หลักเกณฑ์การขอใช้ไฟฟ้าชั่วคราวสำหรับงานก่อสร้าง 2568"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm focus:outline-none focus:border-[#74045F]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#18141A] mb-1">
                    เลขที่เอกสาร
                  </label>
                  <input
                    type="text"
                    value={newDocNumber}
                    onChange={(e) => setNewDocNumber(e.target.value)}
                    className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18141A] mb-1">
                    หมวดหมู่
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as DocCategory)}
                    className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm bg-white"
                  >
                    <option value="ระเบียบ">ระเบียบ</option>
                    <option value="คำสั่ง">คำสั่ง</option>
                    <option value="หลักเกณฑ์">หลักเกณฑ์</option>
                    <option value="คู่มือ">คู่มือ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18141A] mb-1">
                  ผู้เชี่ยวชาญหลักที่รับผิดชอบ
                </label>
                <select
                  value={newNpcId}
                  onChange={(e) =>
                    setNewNpcId(e.target.value as Exclude<NpcId, "librarian">)
                  }
                  className="w-full rounded-lg border border-black/15 px-3 py-2 text-sm bg-white"
                >
                  <option value="engineering">ช่างก้อง (ก่อสร้างและบำรุงรักษา)</option>
                  <option value="legal">พี่นิติ (มอบอำนาจและจัดซื้อจัดจ้าง)</option>
                  <option value="finance_hr">คุณออมสิน (การเงินและสวัสดิการ)</option>
                  <option value="business_ops">คุณภูมิ (ธุรกิจเสริมและสารบรรณ)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-black/10">
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-[#524B56] hover:bg-[#F8F7F9] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#74045F] hover:bg-[#5E034D] text-white text-xs font-medium cursor-pointer"
              >
                อัปโหลดและสร้าง Markdown
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
}
