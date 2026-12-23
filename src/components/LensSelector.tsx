"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  FileCheck2,
  HardHat,
  Zap,
  TrendingUp,
  ClipboardList,
  Wallet,
  HeartHandshake,
  Scale,
  FileSignature,
  Siren,
  ArrowUpRight,
} from "lucide-react";
import { KbDocument, NpcId, OfficeSize } from "@/types/kb";
import { NPCS } from "@/data/npcs";
import { OFFICE_SIZE_META } from "@/data/sso-personas";

export type LensTab = "category" | "workDomain" | "delegation" | "officeSize";

export interface SelectedLensFilter {
  lensTab: LensTab;
  label: string;
  filterKey: string;
  npcId: Exclude<NpcId, "librarian">;
}

interface LensSelectorProps {
  documents: KbDocument[];
  currentOfficeSize: OfficeSize;
  onSelectLens: (selection: SelectedLensFilter) => void;
}

const TABS: Array<{ id: LensTab; label: string; icon: React.ReactNode }> = [
  { id: "workDomain", label: "ลักษณะงาน", icon: <Briefcase className="w-4 h-4" strokeWidth={1.5} /> },
  { id: "category", label: "หมวดหมู่เอกสาร", icon: <BookOpen className="w-4 h-4" strokeWidth={1.5} /> },
  { id: "delegation", label: "หนังสือมอบอำนาจ", icon: <FileCheck2 className="w-4 h-4" strokeWidth={1.5} /> },
  { id: "officeSize", label: "ขนาดสำนักงาน", icon: <Building2 className="w-4 h-4" strokeWidth={1.5} /> },
];

export function LensSelector({
  documents,
  currentOfficeSize,
  onSelectLens,
}: LensSelectorProps) {
  const [activeTab, setActiveTab] = useState<LensTab>("workDomain");
  const published = documents.filter((d) => d.status === "published");

  const cards: Array<{
    key: string;
    title: string;
    subtitle: string;
    npcId: Exclude<NpcId, "librarian">;
    count: number;
    icon: React.ReactNode;
    highlight?: boolean;
  }> = (() => {
    if (activeTab === "category") {
      return [
        {
          key: "ระเบียบ",
          title: "ระเบียบ กฟภ.",
          subtitle: "ข้อบังคับหลักด้านพัสดุ การเงิน และสวัสดิการ",
          npcId: "finance_hr",
          count: published.filter((d) => d.category === "ระเบียบ").length,
          icon: <BookOpen className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "คำสั่ง",
          title: "คำสั่งองค์กร",
          subtitle: "คำสั่งปฏิบัติงาน ธุรกิจเสริม และงานสารบรรณ",
          npcId: "business_ops",
          count: published.filter((d) => d.category === "คำสั่ง").length,
          icon: <ClipboardList className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "หลักเกณฑ์",
          title: "หลักเกณฑ์และแนวทาง",
          subtitle: "เกณฑ์ขยายเขต ตรวจรับ และแจ้งความดำเนินคดี",
          npcId: "engineering",
          count: published.filter((d) => d.category === "หลักเกณฑ์").length,
          icon: <Scale className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "คู่มือ",
          title: "คู่มือปฏิบัติงาน",
          subtitle: "มาตรฐานความปลอดภัย 22 kV และขั้นตอนหน้างาน",
          npcId: "engineering",
          count: published.filter((d) => d.category === "คู่มือ").length,
          icon: <HardHat className="w-4 h-4" strokeWidth={1.5} />,
        },
      ];
    }

    if (activeTab === "workDomain") {
      return [
        {
          key: "ก่อสร้างและงานโยธา",
          title: "ก่อสร้างและงานโยธา",
          subtitle: "ขยายเขตระบบจำหน่าย มาตรฐานเสา-สาย และตรวจรับงาน",
          npcId: "engineering",
          count: published.filter((d) => d.workDomain === "ก่อสร้างและงานโยธา").length,
          icon: <HardHat className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "บำรุงรักษาระบบไฟฟ้า",
          title: "บำรุงรักษาระบบไฟฟ้า",
          subtitle: "ความปลอดภัย 22 kV/115 kV, PPE และการขอดับไฟ",
          npcId: "engineering",
          count: published.filter((d) => d.workDomain === "บำรุงรักษาระบบไฟฟ้า").length,
          icon: <Zap className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "ธุรกิจเสริม",
          title: "ธุรกิจเสริม กฟภ.",
          subtitle: "PEA Solar Rooftop, PEA VOLTA และบริการเสริม",
          npcId: "business_ops",
          count: published.filter((d) => d.workDomain === "ธุรกิจเสริม").length,
          icon: <TrendingUp className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "สนับสนุนและธุรการ",
          title: "สนับสนุนและธุรการ",
          subtitle: "งานพัสดุ จัดซื้อจัดจ้าง กฎหมาย และงานสารบรรณ",
          npcId: "legal",
          count: published.filter((d) => d.workDomain === "สนับสนุนและธุรการ").length,
          icon: <ClipboardList className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "การเงินและการบัญชี",
          title: "การเงินและการบัญชี",
          subtitle: "เบิกค่าเดินทาง เบี้ยเลี้ยง เอกสารบัญชี ERP",
          npcId: "finance_hr",
          count: published.filter(
            (d) => d.workDomain === "การเงินและการบัญชี" || d.npcId === "finance_hr"
          ).length,
          icon: <Wallet className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "สิทธิ์และสวัสดิการ",
          title: "สิทธิ์และสวัสดิการ",
          subtitle: "ค่ารักษาพยาบาลพนักงาน ครอบครัว และสิทธิ์เบิกจ่าย",
          npcId: "finance_hr",
          count: published.filter((d) => d.workDomain === "สิทธิ์และสวัสดิการ").length,
          icon: <HeartHandshake className="w-4 h-4" strokeWidth={1.5} />,
        },
      ];
    }

    if (activeTab === "delegation") {
      return [
        {
          key: "จัดซื้อจัดจ้าง",
          title: "มอบอำนาจ: จัดซื้อจัดจ้าง",
          subtitle: "วงเงินอนุมัติวิธีเฉพาะเจาะจงและกรณีจำเป็นเร่งด่วน",
          npcId: "legal",
          count: published.filter((d) => d.delegationType === "จัดซื้อจัดจ้าง").length,
          icon: <Scale className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "นิติกรรมสัญญา",
          title: "มอบอำนาจ: นิติกรรมสัญญา",
          subtitle: "อำนาจลงนามสัญญาเช่า จ้าง และสัญญาโครงการ",
          npcId: "legal",
          count: published.filter(
            (d) => d.delegationType === "นิติกรรมสัญญา" || d.id === "DOC-01"
          ).length,
          icon: <FileSignature className="w-4 h-4" strokeWidth={1.5} />,
        },
        {
          key: "แจ้งความร้องทุกข์",
          title: "มอบอำนาจ: แจ้งความร้องทุกข์",
          subtitle: "ดำเนินคดีละเมิดการใช้ไฟฟ้าและทรัพย์สินเสียหาย",
          npcId: "legal",
          count: published.filter((d) => d.delegationType === "แจ้งความร้องทุกข์").length,
          icon: <Siren className="w-4 h-4" strokeWidth={1.5} />,
        },
      ];
    }

    const sizes: OfficeSize[] = ["PEA_HQ", "PEA_REGION", "PEA_PROVINCE", "PEA_BRANCH"];
    return sizes.map((sz) => ({
      key: sz,
      title: OFFICE_SIZE_META[sz].label,
      subtitle: OFFICE_SIZE_META[sz].description,
      npcId: sz === "PEA_BRANCH" || sz === "PEA_PROVINCE" ? "legal" : "business_ops",
      count: published.filter((d) => d.officeSizes.includes(sz)).length,
      icon: <Building2 className="w-4 h-4" strokeWidth={1.5} />,
      highlight: sz === currentOfficeSize,
    }));
  })();

  return (
    <div className="flex flex-col h-full">
      {/* Section Header + Quiet Underline Tabs */}
      <div className="px-6 pt-6 pb-0 border-b border-black/10 bg-white">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#18141A]">
              เลือกมุมมองคลังความรู้
            </h2>
            <p className="text-xs text-[#524B56] mt-0.5">
              เลือกหมวดหมู่เพื่อเข้าห้องสนทนากับผู้เชี่ยวชาญเฉพาะด้านและดูเอกสารในขอบเขตนั้น
            </p>
          </div>
          <span className="font-mono text-xs text-[#7D7582] tabular-nums shrink-0">
            {published.length} เอกสารเผยแพร่
          </span>
        </div>

        <div className="flex items-center gap-6 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-[#74045F] text-[#74045F]"
                    : "border-transparent text-[#524B56] hover:text-[#18141A]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 flex-1 content-start bg-[#F4F2F6]">
        {cards.map((card) => {
          const npc = NPCS[card.npcId];
          return (
            <button
              key={card.key}
              type="button"
              onClick={() =>
                onSelectLens({
                  lensTab: activeTab,
                  label: card.title,
                  filterKey: card.key,
                  npcId: card.npcId,
                })
              }
              className={`group text-left p-5 rounded-xl border shadow-blend-sm transition-[border-color,box-shadow] duration-150 cursor-pointer flex flex-col justify-between bg-white ${
                card.highlight
                  ? "border-[#74045F] ring-1 ring-[#74045F]/20"
                  : "border-black/10 hover:border-[#74045F]/60 hover:shadow-blend-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#F8F7F9] border border-black/8 flex items-center justify-center text-[#524B56] group-hover:text-[#74045F] transition-colors">
                    {card.icon}
                  </div>
                  <div className="flex items-center gap-2">
                    {card.highlight && (
                      <span className="text-[11px] font-medium text-[#74045F] bg-[#FBF2F9] border border-[#EBC2E3] px-2 py-0.5 rounded-md">
                        สังกัดปัจจุบัน
                      </span>
                    )}
                    <ArrowUpRight
                      className="w-4 h-4 text-[#7D7582] group-hover:text-[#74045F] transition-colors"
                      strokeWidth={1.5}
                    />
                  </div>
                </div>

                <h3 className="font-semibold text-[#18141A] mt-4 text-sm">
                  {card.title}
                </h3>
                <p className="text-xs text-[#524B56] mt-1 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-black/8 flex items-center justify-between text-xs">
                <span className="font-mono text-[#7D7582] tabular-nums">
                  {card.count} เอกสาร
                </span>
                <span className="font-medium text-[#74045F]">
                  {npc.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
