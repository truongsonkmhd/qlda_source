import { Clock, Play, CheckCircle, AlertTriangle } from "lucide-react";

export const phaseStatusConfig = {
  NOT_STARTED: { 
    label: "Chưa Bắt Đầu", 
    className: "bg-gray-500 text-white",
    icon: Clock,
  },
  IN_PROGRESS: { 
    label: "Đang Thực Hiện", 
    className: "bg-blue-500 text-white",
    icon: Play,
  },
  COMPLETED: { 
    label: "Hoàn Thành", 
    className: "bg-green-500 text-white",
    icon: CheckCircle,
  },
  BLOCKED: { 
    label: "Bị Chặn", 
    className: "bg-red-500 text-white",
    icon: AlertTriangle,
  },
} as const;

export type PhaseStatus = keyof typeof phaseStatusConfig;
