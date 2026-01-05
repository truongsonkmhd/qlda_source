import { CalendarDays, CheckCircle, AlertTriangle, Hammer } from "lucide-react";

export const projectStatusConfig = {
  PLANNING: {
    label: "Lập Kế Hoạch",
    className: "bg-status-planning text-white",
    icon: CalendarDays,
  },
  ACTIVE: {
    label: "Đang Hoạt Động",
    className: "bg-status-active text-white",
    icon: CheckCircle,
  },
  ON_HOLD: {
    label: "Tạm Dừng",
    className: "bg-status-delayed text-white",
    icon: AlertTriangle,
  },
  IN_PROGRESS: {
    label: "Đang Thi Công",
    className: "bg-yellow-500 text-white",
    icon: Hammer,
  },
  COMPLETED: {
    label: "Hoàn Thành",
    className: "bg-status-completed text-white",
    icon: CheckCircle,
  },
  CANCELLED: {
    label: "Đã Hủy",
    className: "bg-status-blocked text-white",
    icon: AlertTriangle,
  },
} as const;

export type ProjectStatus = keyof typeof projectStatusConfig;
