export function archiveMonthsUrl(member: string, type: string): string {
  const filter = type ? `&type=${encodeURIComponent(type)}` : "";
  return `/api/archive/months?member=${encodeURIComponent(member)}${filter}`;
}
