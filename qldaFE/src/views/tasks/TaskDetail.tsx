import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  User,
  Flag,
  FileText,
  Edit,
  Trash2,
  MessageSquare,
  Activity,
  Search,
  FolderKanban, 
  Layers3,
} from "lucide-react";
import { ProjectTask } from "@/types/project";
import { taskStatusConfig } from "@/config/taskStatusConfig";
import { priorityConfig } from "@/config/priorityConfig";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { PERMISSIONS } from "@/config/permissions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TaskDialog } from "./TaskDialog";
import projectTaskService from "@/services/projectTaskService";
import { useComments } from "@/hooks/projectTask/useComments";
import { useActivities } from "@/hooks/projectTask/useActivities";
import FileViewerDialog from "@/components/file-viewer/FileViewerDialog";
import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer";

interface TaskDetailProps {
  task: ProjectTask;
  onSubmit?: (
    taskId: string | null,
    data: Partial<ProjectTask>
  ) => Promise<boolean>;
  onDelete?: (taskId: string) => Promise<boolean>;
}

export function TaskDetail({ task, onSubmit, onDelete }: TaskDetailProps) {
  const [fileViewerOpen, setFileViewerOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    id: string;
    name: string;
    url: string;
    type: string;
  } | null>(null);

  const status = taskStatusConfig[task.taskStatus] ?? {
    label: task.taskStatus,
    className: "bg-muted text-muted-foreground",
  };

  const priority = priorityConfig[task.priority] ?? {
    label: task.priority,
    className: "bg-muted text-muted-foreground",
  };

  const { hasPermission } = useAuth();
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"edit" | "view">("view");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const formatDate = (dateString?: string) =>
    dateString
      ? new Date(dateString).toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "Chưa đặt";

  const isOverdue =
    task.endDate &&
    new Date(task.endDate) < new Date() &&
    task.taskStatus !== "COMPLETED";

  // const activities = [
  //     { user: "Nguyễn Văn A", action: "Cập nhật tiến độ lên 50%", date: "2025-10-02T09:00:00" },
  //     { user: "Trần Thị B", action: "Thêm tài liệu bản vẽ.pdf", date: "2025-10-01T15:30:00" },
  //     { user: "Nguyễn Văn A", action: "Tạo công việc", date: "2025-09-29T11:20:00" },
  // ];

  const {
    activities,
    isLoading: loadingActivities,
    error: activityError,
  } = useActivities(task.id!);

  const handleConfirmDelete = async () => {
    if (onDelete && task.id) {
      const success = await onDelete(task.id);
      if (success) setDeleteDialogOpen(false);
    }
  };

  const { user } = useAuth();

  const { comments, addComment, deleteComment } = useComments(task.id!);
  const [newComment, setNewComment] = useState("");

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    await addComment({
      userId: user.id,
      fullName: user.fullName,
      text: newComment,
    });
    setNewComment("");
  };

  const [searchTerm, setSearchTerm] = useState("");

  // --- Sắp xếp theo thời gian giảm dần ---
  const sortedActivities = useMemo(() => {
    return [...activities].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [activities]);

  const sortedComments = useMemo(() => {
    return [...comments].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [comments]);

  // --- Lọc theo từ khóa ---
  const filteredActivities = useMemo(() => {
    return sortedActivities.filter(
      (act) =>
        act.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.action?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sortedActivities, searchTerm]);

  const filteredComments = useMemo(() => {
    return sortedComments.filter(
      (c) =>
        c.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.text?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sortedComments, searchTerm]);

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{task.name}</h1>
          {/* <p className="text-muted-foreground text-sm max-w-2xl">
            {task.description || "Không có mô tả"}
          </p> */}
          {task.description && (
          <div className="text-muted-foreground text-sm max-w-2xl">
            <SafeHtmlRenderer htmlContent={task.description} />
          </div>
        )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Task Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-wrap gap-2">
            <Badge className={`${status.className} text-sm py-1 px-3`}>
              {status.label}
            </Badge>
            <Badge className={`${priority.className} text-sm py-1 px-3`}>
              <Flag className="w-4 h-4 mr-1" />
              {priority.label}
            </Badge>
            {isOverdue && (
              <Badge variant="destructive" className="text-sm py-1 px-3">
                Quá Hạn
              </Badge>
            )}
          </div>

          <Card className="shadow-sm hover:shadow-md transition-shadow ">
            <CardHeader>
              <CardTitle className="text-lg">Thông Tin Công Việc</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <FolderKanban className="w-5 h-5" />
                  <span>
                    Dự án:{task.projectDTO?.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <Layers3  className="w-5 h-5" />
                  <span>
                    Giai đoạn:{task.projectPhaseDTO?.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="w-5 h-5" />
                  <span>Bắt đầu: {formatDate(task.startDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="w-5 h-5" />
                  <span>Kết thúc: {formatDate(task.endDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Flag className="w-5 h-5" />
                  <span>Trạng thái: {status.label}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Flag className="w-5 h-5" />
                  <span>Ưu tiên: {priority.label}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground sm:col-span-2">
                  <User className="w-5 h-5" />
                  <span>
                    Người thực hiện:{" "}
                    {task.assignUsers?.map((u) => u.fullName).join(", ") ||
                      "Chưa gán"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground sm:col-span-2">
                  <FileText className="w-5 h-5" />
                  <span>
                    Cơ sở pháp lý:{" "}
                    {task.legalBasis && task.legalBasis.trim() !== ""
                      ? task.legalBasis
                      : "Chưa có"}
                  </span>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Tiến Độ
                </p>
                <div className="flex justify-between text-sm mb-2">
                  <span>{task.progress || 0}% Hoàn thành</span>
                </div>
                <Progress
                  value={task.progress || 0}
                  className="h-4 rounded-full"
                />
              </div>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    Tài Liệu Pháp Quy
                  </p>
                  <p className="text-xs font-semibold text-gray-500 uppercase mr-10">
                    Tài Liệu Đính Kèm
                  </p>
                </div>
                {task.documentChecklist && task.documentChecklist.length > 0 ? (
                  <div className="space-y-1 max-h-[340px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-gray-300">
                    {task.documentChecklist.map((doc, idx) => {
                      const linkedFiles =
                        task.documentsTask?.filter((f) =>
                          doc.linkedDocumentIds?.includes(f.id)
                        ) || [];

                      return (
                        <div
                          key={idx}
                          className="flex flex-wrap items-start justify-between py-1 border-b last:border-b-0 border-gray-100"
                        >
                          {/* Checkbox + tên tài liệu */}
                          <div className="flex items-start gap-2 flex-1 min-w-[200px]">
                            <input
                              type="checkbox"
                              checked={doc.isCompleted}
                              readOnly
                              className="w-4 h-4 accent-blue-500 cursor-default mt-0.5"
                            />
                            <span
                              className={`text-sm leading-snug ${
                                doc.isCompleted
                                  ? "line-through text-gray-400"
                                  : "text-gray-700"
                              }`}
                            >
                              {doc.name}
                            </span>
                          </div>

                          {/* Link đính kèm */}
                          {linkedFiles.length > 0 && (
                            <div className="flex flex-col gap-1">
                              {linkedFiles.map((file) => (
                                <button
                                  key={file.id}
                                  onClick={() => {
                                    setSelectedFile({
                                      id: file.id,
                                      name: file.name,
                                      url: file.url,
                                      type: file.type || "docx",
                                    });
                                    setFileViewerOpen(true);
                                  }}
                                  className="text-sm text-[#4c82d3] hover:underline flex items-center gap-1 transition-colors"
                                >
                                  <FileText className="w-4 h-4 text-[#0d6efd]" />
                                  <span className="truncate max-w-[240px]">
                                    {file.name}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Không có tài liệu nào được thêm
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm hover:shadow-md transition-shadow mt-14">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-lg ">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5" /> Hoạt động Gần Đây
                </div>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm kiếm..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 h-8 w-48 text-sm rounded-md"
                  />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredActivities.length > 0 ? (
                <div className="max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-gray-300">
                  <ul className="space-y-3 text-sm">
                    {filteredActivities.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                          <span className="font-medium">{act.fullName}</span>{" "}
                          <span className="text-foreground">{act.action}</span>
                          <br />
                          <span className="text-xs text-muted-foreground">
                            {act.createdAt
                              ? new Date(act.createdAt).toLocaleString(
                                  "vi-VN",
                                  {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  }
                                )
                              : ""}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Không tìm thấy hoạt động nào
                </p>
              )}
            </CardContent>
          </Card>
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="w-5 h-3 " /> Thảo luận
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {comments.length > 0 ? (
                <div className="flex flex-col space-y-3 max-h-80 overflow-y-auto pr-2">
                  {comments.map((c) => {
                    const isMine = c.userId === user.id;
                    const initials = c.fullName
                      ? c.fullName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                      : "?";

                    return (
                      <div
                        key={c.id}
                        className={`flex ${
                          isMine ? "justify-end" : "justify-start"
                        } items-end gap-2`}
                      >
                        {/* Avatar chỉ hiện với người khác */}
                        {!isMine && (
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-semibold">
                            {initials}
                          </div>
                        )}

                        <div
                          className={`max-w-[75%] p-3 rounded-2xl border ${
                            isMine
                              ? "bg-blue-500 text-white rounded-br-none"
                              : "bg-muted/30 text-foreground rounded-bl-none"
                          }`}
                        >
                          {!isMine && (
                            <p className="font-medium text-xs mb-1 text-muted-foreground">
                              {c.fullName}
                            </p>
                          )}
                          <p className="text-sm break-words">{c.text}</p>
                          <p
                            className={`text-[10px] mt-1 ${
                              isMine ? "text-blue-100" : "text-muted-foreground"
                            }`}
                          >
                            {c.createdAt
                              ? new Date(c.createdAt).toLocaleString("vi-VN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  day: "2-digit",
                                  month: "2-digit",
                                })
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Chưa có bình luận nào
                </p>
              )}

              <div className="flex items-center gap-2">
                <Input
                  placeholder="Viết bình luận..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="rounded-lg"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (newComment.trim()) handleAddComment();
                    }
                  }}
                />
                <Button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                  className="disabled:opacity-50 h-10"
                >
                  Gửi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <TaskDialog
        isStandalone={true}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingTask={editingTask}
        onSubmit={(data) => onSubmit?.(task.id, data)}
        onReset={() => setEditingTask(null)}
        mode={dialogMode}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa công việc?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa công việc <strong>"{task.name}"</strong>{" "}
              không? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg">Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-white rounded-lg hover:bg-destructive/80"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <FileViewerDialog
        open={fileViewerOpen}
        onOpenChange={setFileViewerOpen}
        file={selectedFile}
      />
    </div>
  );
}
