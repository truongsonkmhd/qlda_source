import { Clock, Play, CheckCircle, AlertTriangle } from "lucide-react";

export const taskStatusConfig = {
  NOT_STARTED: { 
    label: "Chưa Bắt Đầu", 
    className: "bg-gray-100 text-gray-700",
    icon: Clock,
  },
  IN_PROGRESS: { 
    label: "Đang Thực Hiện", 
    className: "bg-blue-100 text-blue-700",
    icon: Play,
  },
  COMPLETED: { 
    label: "Hoàn Thành", 
    className: "bg-green-100 text-green-700",
    icon: CheckCircle,
  },
} as const;

export type TaskStatus = keyof typeof taskStatusConfig;
