// Hàm trả về ISO string theo local time (vd: VN +7)
export function toLocalISOString(date: Date = new Date()): string {
  const tzOffset = date.getTimezoneOffset() * 60000; // ms
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, -1);
}
