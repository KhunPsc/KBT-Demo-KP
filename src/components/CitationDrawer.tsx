"use client";

import React, { useState } from "react";
import {
  X,
  FileText,
  FileCode2,
  Columns2,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";
import { KbDocument } from "@/types/kb";

interface CitationDrawerProps {
  document: KbDocument | null;
  highlightClauseId?: string;
  onClose: () => void;
}

export function CitationDrawer({
  document,
  highlightClauseId,
  onClose,
}: CitationDrawerProps) {
  const [viewMode, setViewMode] = useState<"split" | "pdf" | "markdown">("split");
  const [copied, setCopied] = useState(false);

  if (!document) return null;

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(document.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#18141A]/35">
      <div className="w-full max-w-6xl bg-white h-full border-l border-black/10 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white border-b border-black/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-medium bg-[#FBF2F9] text-[#74045F] border border-[#EBC2E3] px-2 py-0.5 rounded-md">
                {document.id}
              </span>
              <span className="font-mono text-xs text-[#7D7582]">
                {document.docNumber} · มีผลบังคับใช้ {document.effectiveDate}
              </span>
            </div>
            <h3 className="font-semibold text-[#18141A] text-sm md:text-base mt-1 truncate">
              {document.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="inline-flex rounded-lg bg-[#F8F7F9] border border-black/10 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                  viewMode === "split"
                    ? "bg-[#74045F] text-white"
                    : "text-[#524B56] hover:text-[#18141A]"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>เทียบซ้าย-ขวา</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pdf")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                  viewMode === "pdf"
                    ? "bg-[#74045F] text-white"
                    : "text-[#524B56] hover:text-[#18141A]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("markdown")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                  viewMode === "markdown"
                    ? "bg-[#74045F] text-white"
                    : "text-[#524B56] hover:text-[#18141A]"
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Markdown</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/12 bg-white hover:bg-[#F8F7F9] text-[#18141A] text-xs font-medium cursor-pointer transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-700" strokeWidth={1.75} />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#524B56]" strokeWidth={1.5} />
              )}
              <span>{copied ? "คัดลอกแล้ว" : "คัดลอก MD"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#F8F7F9] text-[#524B56] hover:text-[#18141A] cursor-pointer transition-colors"
              aria-label="ปิดหน้าต่างอ้างอิง"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Verification Strip */}
        <div className="bg-[#F8F7F9] border-b border-black/10 px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#524B56]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#74045F]" strokeWidth={1.5} />
            <span>
              ตรวจสอบความถูกต้องแล้วโดย {document.verifiedBy || "ฝ่ายจัดการความรู้ กฟภ."}
            </span>
          </div>
          {highlightClauseId && (
            <div className="font-mono text-xs font-medium text-[#543A0C] bg-[#FCF8EC] border border-[#E6BF5E] px-2.5 py-0.5 rounded-md">
              จุดอ้างอิง: {highlightClauseId}
            </div>
          )}
        </div>

        {/* Content Panes */}
        <div
          className={`flex-1 overflow-hidden grid ${
            viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {/* Left: Official PDF Document */}
          {(viewMode === "split" || viewMode === "pdf") && (
            <div className="overflow-y-auto p-6 border-r border-black/10 bg-[#F3F1F5]">
              <div className="flex items-center justify-between mb-3 text-xs font-medium text-[#524B56]">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#524B56]" strokeWidth={1.5} />
                  เอกสาร PDF ฉบับทางการ ({document.totalPages} หน้า)
                </span>
                <span>{document.ownerUnit}</span>
              </div>

              <div className="bg-white rounded-xl border border-black/10 p-6 md:p-8 space-y-5">
                <div className="text-center border-b border-black/10 pb-5">
                  <div className="text-xs font-medium text-[#74045F]">
                    การไฟฟ้าส่วนภูมิภาค · Provincial Electricity Authority
                  </div>
                  <h4 className="text-base font-semibold text-[#18141A] mt-1.5">
                    {document.title}
                  </h4>
                  <div className="font-mono text-xs text-[#7D7582] mt-1">
                    {document.docNumber} · {document.ownerUnit}
                  </div>
                </div>

                <div className="space-y-3">
                  {document.pdfClauses.map((clause) => {
                    const isHighlighted =
                      highlightClauseId &&
                      (clause.clauseId === highlightClauseId ||
                        clause.clauseId.includes(highlightClauseId) ||
                        highlightClauseId.includes(clause.clauseId));
                    return (
                      <div
                        key={clause.clauseId}
                        className={`p-4 rounded-lg border transition-colors ${
                          isHighlighted
                            ? "bg-[#FCF8EC] border-[#C7911B] border-l-4"
                            : "bg-white border-black/8"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-sm text-[#18141A]">
                            {clause.heading}
                          </span>
                          <span className="font-mono text-[11px] text-[#7D7582] tabular-nums shrink-0">
                            หน้า {clause.pageNumber}
                          </span>
                        </div>
                        <p className="text-xs md:text-sm text-[#524B56] leading-relaxed">
                          {clause.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Right: AI-Ready Markdown */}
          {(viewMode === "split" || viewMode === "markdown") && (
            <div className="overflow-y-auto p-6 bg-[#18141A] text-white">
              <div className="flex items-center justify-between mb-3 text-xs text-white/70">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <FileCode2 className="w-4 h-4 text-[#C7911B]" strokeWidth={1.5} />
                  /api/v1/docs/{document.id}.md
                </span>
                <span className="font-mono text-[11px] text-[#F0D99B]">
                  text/markdown · utf-8
                </span>
              </div>

              <pre className="text-xs md:text-[13px] leading-relaxed font-mono whitespace-pre-wrap bg-[#110E13] border border-white/10 rounded-xl p-5 text-white/90 overflow-x-auto">
                {document.markdown}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
