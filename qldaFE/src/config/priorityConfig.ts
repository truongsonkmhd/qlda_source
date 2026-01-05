export const priorityConfig = {
  LOW: { 
    label: "Thấp", 
    className: "bg-gray-100 text-gray-700",
    color: "text-gray-500",
  },
  MEDIUM: { 
    label: "Trung Bình", 
    className: "bg-yellow-100 text-yellow-700",
    color: "text-yellow-500",
  },
  HIGH: { 
    label: "Cao", 
    className: "bg-orange-100 text-orange-700",
    color: "text-orange-500",
  },
  CRITICAL: { 
    label: "Khẩn Cấp", 
    className: "bg-red-100 text-red-700",
    color: "text-red-500",
  },
} as const;

export type Priority = keyof typeof priorityConfig;
