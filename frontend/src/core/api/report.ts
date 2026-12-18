import { apiRequest } from "@/core/api/client";

export type ReportPeriod = "year" | "month" | "week";
export type ReportWordSource = "msg" | "blog" | "all";

export interface ReportCounts {
  messages: number;
  text: number;
  picture: number;
  video: number;
  voice: number;
  blogs: number;
  blog_images: number;
}

export interface ReportMember extends ReportCounts {
  key: string;
  name: string;
  display: string;
  group: string;
  avatar: string;
  has_messages: boolean;
  has_blogs: boolean;
  total: number;
}

export interface ReportGroupRow extends ReportCounts {
  key: string;
  name: string;
  color: string;
  active_members: number;
  total: number;
}

export interface ReportBucket extends ReportCounts {
  key: string;
  label: string;
}

export interface ReportResponse {
  ok: boolean;
  period: ReportPeriod;
  anchor: string;
  range: {
    start: string;
    end: string;
    label: string;
    prev_anchor: string;
    next_anchor: string;
  };
  group: string;
  member: ReportMember | null;
  q: string;
  summary: ReportCounts & { total: number; active_members: number; member_count: number };
  timeline: ReportBucket[];
  groups: ReportGroupRow[];
  available_groups: Array<{ key: string; name: string }>;
  members: ReportMember[];
  top_words: Array<{ word: string; count: number }>;
  word_source: ReportWordSource;
  word_doc_count: number;
}

export interface ReportQuery {
  period: ReportPeriod;
  anchor: string;
  group: string;
  member: string;
  q: string;
  wordSource: ReportWordSource;
  words?: number;
}

export function buildReportUrl(query: ReportQuery): string {
  const params = new URLSearchParams();
  params.set("period", query.period);
  if (query.anchor) params.set("anchor", query.anchor);
  if (query.group && query.group !== "all") params.set("group", query.group);
  if (query.member) params.set("member", query.member);
  if (query.q.trim()) params.set("q", query.q.trim());
  if (query.wordSource !== "msg") params.set("word_source", query.wordSource);
  params.set("words", String(query.words ?? 40));
  return `/api/archive/report?${params.toString()}`;
}

export function fetchReport(query: ReportQuery, signal?: AbortSignal): Promise<ReportResponse> {
  return apiRequest<ReportResponse>(buildReportUrl(query), { signal });
}

export type ReportCategory = "total" | "messages" | "text" | "picture" | "video" | "voice" | "blogs";

export interface ReportDetails {
  category: ReportCategory;
  total: number;
  page: number;
  total_pages: number;
  items: Array<{
    id: string;
    type: "blog" | "text" | "picture" | "voice" | "video";
    member: string;
    display: string;
    date: string;
    title: string;
    text: string;
    media_url: string | null;
  }>;
}

export async function fetchDetails(report: ReportResponse, category: ReportCategory, page: number, signal: AbortSignal) {
  const url = buildReportUrl({
    period: report.period, anchor: report.anchor, group: report.group,
    member: report.member?.key ?? "", q: "", wordSource: "msg", words: 0,
  });
  const result = await apiRequest<ReportDetails>(`${url}&category=${category}&page=${page}`, { signal });
  if (!Array.isArray(result.items)) throw new Error("当前服务尚未加载分类明细功能，请重启服务后重试。");
  return result;
}

export interface WordMentions {
  word: string;
  total: number;
  occurrences: number;
  page: number;
  has_more: boolean;
  items: Array<{
    id: string;
    type: "blog" | "text" | "picture" | "voice" | "video";
    member: string;
    display: string;
    date: string;
    title: string;
    count: number;
    parts: string[];
  }>;
}

export async function fetchMentions(report: ReportResponse, word: string, page: number, signal: AbortSignal) {
  const url = buildReportUrl({
    period: report.period, anchor: report.anchor, group: report.group,
    member: report.member?.key ?? "", q: "", wordSource: report.word_source, words: 0,
  });
  const result = await apiRequest<WordMentions>(
    `${url}&word=${encodeURIComponent(word)}&page=${page}`, { signal },
  );
  if (!Array.isArray(result.items)) throw new Error("当前服务尚未加载词语来源功能，请重启服务后重试。");
  return result;
}

/** Today's date in JST as YYYY-MM-DD (report windows are JST natural days). */
export function todayIso(now: Date = new Date()): string {
  return new Date(now.getTime() + 540 * 60_000).toISOString().slice(0, 10);
}

export function filterReportMembers<T extends Pick<ReportMember, "key" | "name" | "display">>(
  members: T[], query: string,
): T[] {
  const normalize = (s: string) => s.replace(/[\s_]/g, "").toLowerCase();
  const keyword = normalize(query);
  if (!keyword) return members;
  return members.filter((m) =>
    [m.key, m.name, m.display].some((value) => normalize(value).includes(keyword)),
  );
}
