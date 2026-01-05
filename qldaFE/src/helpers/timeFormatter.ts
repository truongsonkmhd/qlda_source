// src/utils/timeFormatter.ts
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

export function formatActivityTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 60) {
    // dưới 1 giờ → hiển thị "x phút trước"
    return formatDistanceToNow(date, { addSuffix: true, locale: vi });
  }

  if (diffHours < 24) {
    // dưới 24 giờ → hiển thị "x giờ trước"
    return `${diffHours} giờ trước`;
  }

  if (diffDays < 7) {
    // dưới 7 ngày → hiển thị "x ngày trước"
    return `${diffDays} ngày trước`;
  }

  // còn lại → hiển thị ngày giờ cụ thể
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
