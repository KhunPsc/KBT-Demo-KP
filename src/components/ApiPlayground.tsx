"use client";

import React, { useState } from "react";
import { Play, Copy, Check, Terminal } from "lucide-react";
import { KbDocument, OfficeSize } from "@/types/kb";
import {
  getDocumentMarkdownLocally,
  searchDocumentsLocally,
} from "@/lib/smart-fallback";

interface ApiPlaygroundProps {
  documents: KbDocument[];
}

export function ApiPlayground({ documents }: ApiPlaygroundProps) {
  const published = documents.filter((d) => d.status === "published");
  const [endpointMode, setEndpointMode] = useState<"markdown" | "search">("markdown");
  const [selectedDocId, setSelectedDocId] = useState<string>(published[0]?.id || "DOC-01");
  const [searchQuery, setSearchQuery] = useState<string>("จัดซื้อ");
  const [officeFilter, setOfficeFilter] = useState<string>("PEA_BRANCH");
  const [loading, setLoading] = useState(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseContentType, setResponseContentType] = useState<string>("");
  const [responseBody, setResponseBody] = useState<string>(
    "// กดปุ่ม 'ทดสอบยิง API' เพื่อดูผลลัพธ์จริงจากเซิร์ฟเวอร์"
  );
  const [copied, setCopied] = useState(false);

  const activeUrl =
    endpointMode === "markdown"
      ? `/api/v1/docs/${selectedDocId}.md`
      : `/api/v1/docs/search?q=${encodeURIComponent(searchQuery)}&office=${officeFilter}`;

  const curlSnippet = `curl -X GET "http://localhost:3000${activeUrl}" \\
  -H "x-api-key: pea_kb_demo_key"`;

  const handleTestApi = async () => {
    setLoading(true);
    const runLocalFallback = () => {
      if (endpointMode === "markdown") {
        const result = getDocumentMarkdownLocally(selectedDocId, documents);
        setResponseStatus(result.status);
        setResponseContentType(result.contentType);
        setResponseBody(result.body);
      } else {
        const result = searchDocumentsLocally(
          { q: searchQuery, office: officeFilter as OfficeSize | "" },
          documents
        );
        setResponseStatus(200);
        setResponseContentType("application/json; charset=utf-8");
        setResponseBody(JSON.stringify(result, null, 2));
      }
    };

    if (process.env.NEXT_PUBLIC_STATIC_DEMO === "true") {
      runLocalFallback();
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(activeUrl);
      if (!res.ok) {
        runLocalFallback();
        return;
      }
      setResponseStatus(res.status);
      setResponseContentType(res.headers.get("content-type") || "text/plain");
      const text = await res.text();
      if (res.headers.get("content-type")?.includes("application/json")) {
        setResponseBody(JSON.stringify(JSON.parse(text), null, 2));
      } else {
        setResponseBody(text);
      }
    } catch {
      runLocalFallback();
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex-1 w-full bg-[#EFECEF]">
      <div className="max-w-[1600px] mx-auto w-full flex flex-col min-h-[calc(100vh-56px)] bg-white border-x border-black/8">
      {/* Top Toolbar */}
      <div className="px-6 py-4 border-b border-black/10 bg-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#18141A]">
            Developer API สำหรับเชื่อมต่อ Chatbot และ AI Agent
          </h2>
          <p className="text-xs text-[#524B56] mt-0.5">
            เรียกค้นหาเอกสารและดึงข้อมูลรูปแบบ Verified Markdown ไปใช้งานผ่าน REST Endpoint ได้โดยตรง
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-[#F8F7F9] border border-black/10 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setEndpointMode("markdown")}
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors font-mono ${
              endpointMode === "markdown"
                ? "bg-[#74045F] text-white"
                : "text-[#524B56] hover:text-[#18141A]"
            }`}
          >
            GET /api/v1/docs/&#123;id&#125;.md
          </button>
          <button
            type="button"
            onClick={() => setEndpointMode("search")}
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors font-mono ${
              endpointMode === "search"
                ? "bg-[#74045F] text-white"
                : "text-[#524B56] hover:text-[#18141A]"
            }`}
          >
            GET /api/v1/docs/search
          </button>
        </div>
      </div>

      {/* Full-Height 2-Column Workbench */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Request Configuration & cURL */}
        <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-black/10 bg-[#F8F7F9] space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[#18141A]">
              พารามิเตอร์คำขอ
            </div>

            {endpointMode === "markdown" ? (
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#18141A] focus:outline-none focus:border-[#74045F]"
              >
                {published.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.id}.md — {doc.title}
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="คำค้นหา เช่น จัดซื้อ, 22 kV, เบี้ยเลี้ยง"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#18141A] focus:outline-none focus:border-[#74045F]"
                />
                <select
                  value={officeFilter}
                  onChange={(e) => setOfficeFilter(e.target.value)}
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#18141A]"
                >
                  <option value="">ทุกขนาดสำนักงาน</option>
                  <option value="PEA_BRANCH">กฟส. (PEA_BRANCH)</option>
                  <option value="PEA_PROVINCE">กฟจ. (PEA_PROVINCE)</option>
                  <option value="PEA_REGION">กฟข. (PEA_REGION)</option>
                  <option value="PEA_HQ">กฟญ. (PEA_HQ)</option>
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={handleTestApi}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#74045F] hover:bg-[#5E034D] text-white font-medium px-4 py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4" strokeWidth={1.75} />
              <span>{loading ? "กำลังเรียก API..." : "ทดสอบยิง API"}</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#524B56] inline-flex items-center gap-1.5">
                <Terminal className="w-4 h-4" strokeWidth={1.5} />
                ตัวอย่างคำสั่ง cURL
              </span>
              <button
                type="button"
                onClick={handleCopyCurl}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#74045F] hover:text-[#5E034D] cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" strokeWidth={1.75} />
                ) : (
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
                <span>{copied ? "คัดลอกแล้ว" : "คัดลอก"}</span>
              </button>
            </div>
            <pre className="rounded-xl bg-[#18141A] text-[#F0D99B] p-4 text-xs font-mono whitespace-pre-wrap overflow-x-auto">
              {curlSnippet}
            </pre>
          </div>

          <div className="border-l-2 border-[#C7911B] bg-white px-4 py-3 rounded-r-lg border border-black/8 text-xs text-[#524B56] leading-relaxed">
            ทุกเอกสารที่ผ่านการอนุมัติในหน้าจัดการเอกสารจะส่งออกเป็น Markdown พร้อม YAML Frontmatter ทำให้ Chatbot หรือ AI Agent ภายนอกดึงไปใช้งานได้ทันทีโดยไม่ต้องเขียนตัวแปลง PDF เอง
          </div>
        </div>

        {/* Right: Full-Height Response Viewer */}
        <div className="lg:col-span-7 p-6 bg-[#18141A] text-white flex flex-col">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-mono text-white/75">Response · {activeUrl}</span>
            {responseStatus !== null && (
              <div className="flex items-center gap-2 font-mono">
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    responseStatus === 200
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-700"
                      : "bg-rose-950 text-rose-300 border border-rose-700"
                  }`}
                >
                  HTTP {responseStatus}
                </span>
                <span className="text-white/50 text-[11px]">{responseContentType}</span>
              </div>
            )}
          </div>
          <pre className="flex-1 min-h-[420px] overflow-auto rounded-xl bg-[#110E13] border border-white/10 p-5 text-xs font-mono text-white/90 whitespace-pre-wrap leading-relaxed">
            {responseBody}
          </pre>
        </div>
      </div>
      </div>
    </div>
  );
}
