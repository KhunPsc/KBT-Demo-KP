export type OfficeSize = "PEA_HQ" | "PEA_REGION" | "PEA_PROVINCE" | "PEA_BRANCH";

export interface SsoPersona {
  id: string;
  employeeCode: string;
  fullName: string;
  shortName: string;
  position: string;
  level: string;
  department: string;
  officeSize: OfficeSize;
  officeLabel: string;
  officeShort: string;
  authoritySummary: string;
  avatarEmoji: string;
}

export type DocCategory = "ระเบียบ" | "คำสั่ง" | "หลักเกณฑ์" | "คู่มือ";

export type WorkDomain =
  | "ก่อสร้างและงานโยธา"
  | "บำรุงรักษาระบบไฟฟ้า"
  | "ธุรกิจเสริม"
  | "สนับสนุนและธุรการ"
  | "การเงินและการบัญชี"
  | "สิทธิ์และสวัสดิการ";

export type DelegationType = "จัดซื้อจัดจ้าง" | "นิติกรรมสัญญา" | "แจ้งความร้องทุกข์";

export type DocStatus = "published" | "pending_review" | "draft";

export type NpcId = "librarian" | "engineering" | "legal" | "finance_hr" | "business_ops";

export type NpcAct = "idle" | "thinking" | "talking" | "walking";

export interface PdfClause {
  clauseId: string;
  pageNumber: number;
  heading: string;
  body: string;
}

export interface KbDocument {
  id: string;
  docNumber: string;
  title: string;
  shortTitle: string;
  summary: string;
  category: DocCategory;
  workDomain?: WorkDomain;
  delegationType?: DelegationType;
  officeSizes: OfficeSize[];
  status: DocStatus;
  effectiveDate: string;
  ownerUnit: string;
  verifiedBy?: string;
  updatedAt: string;
  npcId: Exclude<NpcId, "librarian">;
  totalPages: number;
  markdown: string;
  pdfClauses: PdfClause[];
  relatedDocIds?: string[];
}

export interface NpcProfile {
  id: NpcId;
  name: string;
  title: string;
  roleBadge: string;
  description: string;
  greeting: string;
  spritePath: string;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  domains: string[];
  quickPrompts: string[];
}

export interface ChatCitation {
  docId: string;
  docTitle: string;
  clauseId: string;
  pageNumber: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system_handoff";
  npcId?: NpcId;
  content: string;
  authorityTailoring?: string;
  citations?: ChatCitation[];
  spawnedNpcId?: Exclude<NpcId, "librarian">;
  spawnReason?: string;
  timestamp: string;
  poweredBy?: "gemini" | "fallback";
}

export interface ChatThread {
  id: string;
  title: string;
  npcId: Exclude<NpcId, "librarian">;
  roomNpcIds?: NpcId[];
  lensLabel?: string;
  officeShort: string;
  updatedAt: string;
  messages: ChatMessage[];
  wasSpawned?: boolean;
}
