import { ProjectTask } from "@/types/project"


export const TASK_STATUS_LABELS: Record<ProjectTask["status"], string> = {
  NOT_STARTED: "Chưa bắt đầu",
  IN_PROGRESS: "Đang thực hiện",
  COMPLETED: "Hoàn thành",
  BLOCKED: "Bị chặn",
}

export const TASK_PRIORITY_LABELS: Record<ProjectTask["priority"], string> = {
  LOW: "Thấp",
  MEDIUM: "Trung bình",
  HIGH: "Cao",
  CRITICAL: "Khẩn cấp",
}

export const translateTaskStatus = (status?: string): string =>
  TASK_STATUS_LABELS[status as ProjectTask["status"]] || "Không xác định"

export const translateTaskPriority = (priority?: string): string =>
  TASK_PRIORITY_LABELS[priority as ProjectTask["priority"]] || "Không xác định"
