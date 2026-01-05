import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ArrowLeft, FileText, LinkIcon, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProjectPhaseDocument, ProjectTask, type ProjectPhaseCategory } from "@/types/project";
import projectPhaseCategoryService from "@/services/projectPhaseCategoryService";
import { useProjectPhasesCategory } from "@/hooks/project/useProjectPhasesCategory";
import { TaskDialog } from "../tasks/TaskDialog";
import { Badge } from "@/components/ui/badge";
import { taskStatusConfig } from "@/config/taskStatusConfig";
import { Checkbox } from "@/components/ui/checkbox";
import FileViewerDialog from "@/components/file-viewer/FileViewerDialog";
import pocketbaseService from "@/services/PocketBaseService";
import { getDownloadUrl } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectPhaseCard } from "../projects/ProjectPhaseCard";
import { toLocalISOString } from "@/utils/dateUtils";
import { detectFileExt } from "@/utils/fileUtils";
import PageLoader from "./PageLoader";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer";

// Hàm tạo UID duy nhất phía client-side
const uid = (p = "") =>
  globalThis.crypto?.randomUUID?.() ??
  `${p}${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function ProjectPhaseTemplatesPage() {
  const { projectPhasesCategory, loading, refetch } = useProjectPhasesCategory();

  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<{
    id: string | number;
    url: string;
    name: string;
    type: string;
  } | null>(null);

  // State chính để điều khiển giao diện (list hoặc form)
  const [mode, setMode] = useState<"list" | "form">("list");

  // State cho dữ liệu form khi ở mode 'form'
  const [formState, setFormState] = useState<Partial<ProjectPhaseCategory> | null>(null);

  // State để biết đang chỉnh sửa giai đoạn nào (null là tạo mới)
  const [editingPhase, setEditingPhase] = useState<ProjectPhaseCategory | null>(null);

  // State cho dialog xác nhận xóa
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  // Lưu trữ task đang được chỉnh sửa, null nghĩa là tạo task mới
  const [editingTask, setEditingTask] = useState<Partial<ProjectTask> | null>(null);

  // State để quản lỹ dialog xác nhận xóa công việc
  const [taskToDelete, setTaskToDelete] = useState<{ id: string; name: string } | null>(null);

  // --- HÀM CHUYỂN ĐỔI GIAO DIỆN ---

  const openAddForm = () => {
    setEditingPhase(null);
    setFormState({
      id: uid("phase-"),
      name: "",
      description: "",
      order: projectPhasesCategory.length + 1,
      status: "NOT_STARTED",
      tasks: [],
      documentProjectPhase: [],
    });
    setMode("form");
  };

  const openEditForm = (phase: ProjectPhaseCategory) => {
    setEditingPhase(phase);
    // normalize luôn tasks khi edit
    setFormState({
      ...phase,
      tasks: normalizeTasks(phase.tasks || []),
    }); // Tạo bản sao để chỉnh sửa
    setMode("form");
  };

  const closeForm = () => {
    setFormState(null);
    setEditingPhase(null);
    setMode("list");
  };

  // --- HÀM XỬ LÝ TRÊN FORM ---

  const savePhase = async () => {
    if (!formState) return;
    const name = (formState.name ?? "").trim();
    if (!name) {
      toast.error("Tên giai đoạn không được để trống");
      return;
    }

    const finalTasks = formState.tasks?.map(task => {
      const { id, ...rest } = task;
      if (id.startsWith('task-')) {
        return rest;
      }
      return task;
    }) ?? [];

    const basePayload = {
      name,
      description: formState.description ?? "",
      order: Number(formState.order ?? projectPhasesCategory.length + 1),
      status: formState.status ?? "NOT_STARTED",
      startDate: formState.startDate,
      endDate: formState.endDate,
      legalBasis: formState.legalBasis,
      tasks: finalTasks,
      documentProjectPhase: formState.documentProjectPhase ?? [],
    };

    const payload = editingPhase
      ? {
        ...basePayload,
        updatedAt: toLocalISOString(), // Chỉ thêm updatedAt khi cập nhật
      }
      : {
        ...basePayload,
        createdAt: toLocalISOString(), // Chỉ thêm createdAt khi tạo mới
      };


    const action = editingPhase
      ? projectPhaseCategoryService.update(editingPhase.id, payload)
      : projectPhaseCategoryService.create(payload);

    toast.promise(
      action.then(() => {
        refetch();
        closeForm();
      }),
      {
        loading: editingPhase ? "Đang cập nhật giai đoạn..." : "Đang tạo giai đoạn...",
        success: editingPhase
          ? "Cập nhật giai đoạn thành công"
          : "Tạo mới giai đoạn thành công",
        error: "Lỗi khi lưu giai đoạn",
      }
    );
  };

  // --- HÀM XỬ LÝ TRÊN DANH SÁCH (LIST VIEW) ---

  const openConfirmDeleteDialog = (id: string, name: string) => {
    setConfirmDelete({ id, name });
  };

  const closeConfirmDeleteDialog = () => {
    setConfirmDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;

    toast.promise(
      projectPhaseCategoryService.delete(confirmDelete.id).then(() => {
        refetch();
        closeConfirmDeleteDialog();
      }),
      {
        loading: "Đang xóa giai đoạn...",
        success: "Xóa giai đoạn thành công",
        error: "Lỗi khi xóa giai đoạn",
      }
    );
  };

  const handleAddTaskToExistingPhase = async (phaseId: string, taskData: Partial<ProjectTask>) => {
    const targetPhase = projectPhasesCategory.find(p => p.id === phaseId);
    if (!targetPhase) {
      toast.error("Không tìm thấy giai đoạn để thêm công việc.");
      return;
    }

    const newTask: ProjectTask = {
      ...taskData,
      id: uid("task-"), // id tạm,
      name: taskData.name || "Công việc không tên",
      taskStatus: taskData.taskStatus || "NOT_STARTED",
      priority: taskData.priority || "MEDIUM",
      progress: taskData.progress || 0,
      description: taskData.description ?? "",
    };

    const updatedPhase = {
      ...targetPhase,
      tasks: [...(targetPhase.tasks || []), newTask],
    };

    toast.promise(
      projectPhaseCategoryService.update(phaseId, updatedPhase).then(savedPhase => {
        refetch();
        return savedPhase;
      }),
      {
        loading: "Đang thêm công việc...",
        success: `Thêm công việc "${newTask.name}" vào giai đoạn "${targetPhase.name}" thành công!`,
        error: "Không thể lưu công việc mới.",
      }
    );
  };


  // --- HÀM XỬ LÝ CHO TASK DIALOG ---
  const handleOpenTaskDialog = (task?: ProjectTask) => {
    if (task) {
      setEditingTask(task);
    } else {
      setEditingTask(null);
    }
    setIsTaskDialogOpen(true);
  };

  const handleResetTaskDialog = () => {
    setEditingTask(null);
    setIsTaskDialogOpen(false);
  }

  const handleTaskSubmit = (submittedTask: Partial<ProjectTask>) => {
    if (!formState) return;

    if (editingTask) {
      setFormState(prev => ({
        ...prev,
        tasks: prev?.tasks?.map(t =>
          t.id === editingTask.id ? { ...t, ...submittedTask } : t
        ) ?? [],
      }));
      toast.success(`Đã cập nhật công việc "${submittedTask.name}"`);
    } else {
      const existingTemplateIds = new Set(formState.tasks?.map(t => t.templateId));
      const baseCode = generateCodeFromName(submittedTask.name);
      let finalCode = baseCode;
      let counter = 2;
      while (existingTemplateIds.has(finalCode)) {
        finalCode = `${baseCode}_${counter}`;
        counter++;
      }

      const newTask: ProjectTask = {
        id: uid("task-"),
        ...submittedTask,
        templateId: finalCode, // Gán templateId duy nhất
        taskStatus: submittedTask.taskStatus || "NOT_STARTED",
        priority: submittedTask.priority || "MEDIUM",
        progress: submittedTask.progress || 0,
        name: submittedTask.name || "Công việc không tên",
      };
      setFormState(prev => ({
        ...prev,
        tasks: [...(prev?.tasks ?? []), newTask],
      }));
      toast.success(`Đã thêm công việc "${newTask.name}"`);
    }
    handleResetTaskDialog();
  };

  // Hàm này để xóa task khỏi form
  const handleRemoveTaskFrom = (taskId: string) => {
    if (!formState) return;
    const taskName = formState.tasks?.find(t => t.id === taskId)?.name || "đã chọn";
    setFormState(prev => ({
      ...prev,
      tasks: prev?.tasks?.filter(task => task.id !== taskId) ?? [],
    }));
    toast.info(`Đã xóa công việc "${taskName}" khỏi danh sách.`);
  };

  // hàm xác nhận xóa công việc**
  const handleConfirmRemoveTask = () => {
    if (!taskToDelete) return;
    handleRemoveTaskFrom(taskToDelete.id);
    setTaskToDelete(null);
  };
  // --- KẾT THÚC HÀM XỬ LÝ TASK DIALOG ---
  const handlePhaseFileUpload = async (files: File[]) => {
    if (!formState) return;

    const uploadPromise = Promise.all(
      files.map(async (file) => {
        const attachmentFile = await pocketbaseService.uploadFile(
          file,
          file.name
        );

        const newDoc: ProjectPhaseDocument = {
          id: attachmentFile.id,
          name: file.name,
          url: pocketbaseService.getFileUrl(attachmentFile),
          type: detectFileExt(file),
          uploadedAt: toLocalISOString(),
          uploadedBy: "Current User",
        };
        return newDoc;
      })
    );

    toast.promise(uploadPromise, {
      loading: `Đang tải lên ${files.length} tài liệu...`,
      success: (newDocs) => {
        // Cập nhật state sau khi tất cả file đã được tải lên thành công
        setFormState(prev => ({
          ...prev,
          documentProjectPhase: [...(prev?.documentProjectPhase ?? []), ...newDocs],
        }));
        return "Tải lên tài liệu thành công!";
      },
      error: (err) => {
        console.error("Lỗi khi tải file:", err);
        return "Đã xảy ra lỗi khi tải tài liệu.";
      },
    });
  };

  const handleDeleteFile = (docId: string) => {
    if (!formState) return;

    const docName = formState.documentProjectPhase?.find(d => d.id === docId)?.name || "tài liệu";

    setFormState(prev => ({
      ...prev,
      documentProjectPhase: prev?.documentProjectPhase?.filter(doc => doc.id !== docId) ?? [],
    }));

    toast.info(`Đã xóa "${docName}" khỏi danh sách.`);
    // Lưu ý: Đoạn code này chỉ xóa file khỏi form state phía client.
    // Cần gọi thêm một service để xóa file trên server (PocketBase) nếu muốn.
  };

  // Hàm normalize tasks từ BE (gán id tạm nếu BE không trả về)
  const normalizeTasks = (tasks: ProjectTask[] = []): ProjectTask[] => {
    return tasks.map((t) => ({
      ...t,
      id: t.id || uid("task-"),
      documentChecklist: t.documentChecklist?.map((c) => ({
        ...c,
        id: c.id || uid("chk-"),
      })) ?? [],
    }));
  };
  // --- CÁC HÀM RENDER ---

  const { dependenciesForDialog, allTasksForLookup } = useMemo(() => {
    if (!formState) {
      return { dependenciesForDialog: [], allTasksForLookup: [] };
    }

    // Tạo một Map để đảm bảo không có công việc trùng lặp
    const dependencyMap = new Map<string, { id: string; name: string; phaseName: string; logicalId: string; dependencies: string[] }>();

    // Nguồn 1: Các công việc chưa lưu trong form hiện tại
    // Đây là nguồn quan trọng nhất để kiểm tra phụ thuộc với các task mới
    const currentPhaseName = formState.name || "Giai đoạn hiện tại";
    formState.tasks?.forEach(task => {
      if (!task.templateId) return;
      // logicalId trong ngữ cảnh mẫu chính là templateId
      const logicalId = task.templateId;
      dependencyMap.set(logicalId, {
        id: task.id,
        name: task.name,
        phaseName: currentPhaseName,
        logicalId: logicalId,
        dependencies: task.dependencies || []
      });
    });

    // Nguồn 2: Các giai đoạn mẫu đã lưu trong DB (loại trừ các task đã có trong formState)
    projectPhasesCategory.forEach(phase => {
      if (!phase.tasks) return;
      // Chỉ thêm các task từ các phase khác (không phải phase đang sửa)
      if (editingPhase && phase.id === editingPhase.id) return;

      phase.tasks.forEach(task => {
        if (!task.templateId) return;
        const logicalId = task.templateId;
        // Chỉ thêm nếu chưa tồn tại trong map (tránh ghi đè task trong form)
        if (!dependencyMap.has(logicalId)) {
          dependencyMap.set(logicalId, {
            id: task.id,
            name: task.name,
            phaseName: phase.name,
            logicalId: logicalId,
            dependencies: task.dependencies || []
          });
        }
      });
    });


    const combinedDependencies = Array.from(dependencyMap.values());
    const allTasksForLookup = [...combinedDependencies];

    // Lọc ra task hiện tại đang sửa để không tự phụ thuộc vào chính nó
    const dependenciesForDialog = editingTask?.templateId
      ? combinedDependencies.filter(dep => dep.logicalId !== editingTask.templateId)
      : combinedDependencies;

    return { dependenciesForDialog, allTasksForLookup };
  }, [projectPhasesCategory, formState, editingPhase, editingTask]);

  const generateCodeFromName = (name?: string): string => {
    if (!name || name.trim() === "") {
      return `TASK_${Date.now()}`;
    }

    let normalized = name.trim();
    normalized = normalized.normalize("NFD");
    normalized = normalized.replace(/[\u0300-\u036f]/g, "");
    normalized = normalized.replace(/Đ/g, "D").replace(/đ/g, "d");
    normalized = normalized.toUpperCase();
    normalized = normalized.replace(/[^A-Z0-9_]+/g, "_");
    normalized = normalized.replace(/^_+|_+$/g, "");
    return normalized || `TASK_${Date.now()}`;
  };


  if (loading) {
    return (
      <PageLoader />
    );
  }


  // Giao diện danh sách
  const renderListView = () => (
    <div className="w-full p-6 ml-0 space-y-6 px-1 sm:px-0">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Quản lý Giai đoạn</h1>
        <Button variant="construction" onClick={openAddForm}>
          <Plus className="w-4 h-4 mr-2" />
          Thêm giai đoạn
        </Button>
      </div>
      {projectPhasesCategory.length === 0 ? (
        <div className="text-muted-foreground text-center py-10">
          Chưa có giai đoạn nào
        </div>
      ) : (
        <div className="space-y-3">
          {projectPhasesCategory
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((p) => (
              <ProjectPhaseCard
                key={p.id}
                phase={p}
                onEdit={() => openEditForm(p)}
                onDelete={() => openConfirmDeleteDialog(p.id, p.name)}
                onAddTask={handleAddTaskToExistingPhase}
                onViewFile={(file) => { setCurrentFile(file); setIsViewerOpen(true);}}
              />
            ))}
        </div>
      )}

      <Dialog open={!!confirmDelete} onOpenChange={closeConfirmDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa giai đoạn</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Bạn có chắc muốn xóa giai đoạn <strong>{confirmDelete?.name}</strong>? Hành động này không thể hoàn tác.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeConfirmDeleteDialog}>Hủy</Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>Xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
  // Giao diện form toàn trang
  const renderFormView = () => {
    const documents = formState?.documentProjectPhase || [];

    return (
      <div className="w-full p-6 ml-0 space-y-6 px-1 sm:px-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">
            {editingPhase ? "Sửa giai đoạn" : "Thêm giai đoạn mới"}
          </h1>
          <Button variant="ghost" onClick={closeForm}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh sách
          </Button>
        </div>

        {formState && (
          <div className="space-y-6">
            {/* KHỐI 1: THÔNG TIN CHUNG - GIỮ NGUYÊN */}
            <div className="p-6 border rounded-lg bg-card shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phase-name">Tên giai đoạn *</Label>
                  <Input
                    id="phase-name"
                    value={formState.name ?? ""}
                    onChange={(e) => setFormState((v) => ({ ...v!, name: e.target.value }))}
                    placeholder="VD: Chuẩn bị đầu tư"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="legal-basis">Cơ sở pháp lý</Label>
                  <Input
                    id="legal-basis"
                    value={formState.legalBasis ?? ""}
                    onChange={(e) => setFormState((v) => ({ ...v!, legalBasis: e.target.value }))}
                    placeholder="VD: Luật Đấu thầu số 22/2023/QH15"
                  />
                </div>
              </div>
              <div className="mt-6 space-y-2">
                <Label htmlFor="phase-description">Mô tả chi tiết</Label>
                <Textarea
                  id="phase-description"
                  value={formState.description ?? ""}
                  onChange={(e) => setFormState((v) => ({ ...v!, description: e.target.value }))}
                  placeholder="Nhập mô tả về mục tiêu, nội dung chính của giai đoạn này"
                  rows={4}
                />
              </div>
            </div>

            {/* KHỐI 2: TABS CHO CÔNG VIỆC VÀ TÀI LIỆU */}
            <div className="border rounded-lg bg-card shadow-sm">
              <Tabs defaultValue="tasks" className="w-full">
                <TabsList className="grid w-full grid-cols-2 rounded-t-lg rounded-b-none">
                  <TabsTrigger value="tasks" className="rounded-tl-md">Công việc</TabsTrigger>
                  <TabsTrigger value="documents" className="rounded-tr-md">Tài liệu giai đoạn</TabsTrigger>
                </TabsList>

                {/* NỘI DUNG TAB CÔNG VIỆC */}
                <TabsContent value="tasks" className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Danh sách công việc</h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenTaskDialog()}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm công việc
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {formState.tasks?.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Chưa có công việc nào.
                      </p>
                    ) : (
                      formState.tasks?.map((task) => {
                        const hasChecklist = task.documentChecklist && task.documentChecklist.length > 0;
                        return (
                          <div key={task.templateId} className="p-3 rounded-md bg-muted/50 border relative">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 pr-2">
                                <h5 className="font-semibold">{task.name}</h5>
                                {/* <p className="text-sm text-muted-foreground">{task.description}</p> */}
                                {task.description && (
                                  <div className="text-sm text-muted-foreground">
                                    <SafeHtmlRenderer htmlContent={task.description} />
                                  </div>
                                )}
                                {task.legalBasis && <p className="text-xs mt-1 text-blue-600">{task.legalBasis}</p>}
                                {hasChecklist && (
                                  <div className="mt-3 pt-3 border-t space-y-2">
                                    <h6 className="text-xs font-semibold text-muted-foreground px-1">
                                      TÀI LIỆU PHÁP QUY
                                    </h6>
                                    {task.documentChecklist?.map((item) => {
                                      const linkedDocs = item.linkedDocumentIds && item.linkedDocumentIds.length > 0
                                        ? task.documentsTask?.filter(doc => item.linkedDocumentIds.includes(doc.id))
                                        : [];
                                      const isComplete = item.isCompleted && linkedDocs.length > 0;
                                      return (
                                        <div key={item.id} className="flex items-center gap-3 text-sm p-1 rounded-md hover:bg-muted/50">
                                          <Checkbox id={`checklist-${item.id}`} checked={isComplete} disabled />
                                          <label htmlFor={`checklist-${item.id}`} className={`flex-1 cursor-default ${isComplete ? "text-muted-foreground line-through" : ""}`}>
                                            {item.name}
                                          </label>
                                          {linkedDocs.length > 0 && (
                                            <div className="flex flex-col gap-1">
                                              {linkedDocs.map((linkedDoc) => (
                                                <a key={linkedDoc.id} onClick={() => { setCurrentFile(linkedDoc); setIsViewerOpen(true); }} className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer" title={`Tệp đính kèm: ${linkedDoc.name}`}>
                                                  <LinkIcon className="w-3 h-3" />
                                                  {linkedDoc.name}
                                                </a>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-1">
                                <Button type="button" variant="ghost" size="icon" onClick={() => handleOpenTaskDialog(task)}>
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button type="button" variant="ghost" size="icon" onClick={() => setTaskToDelete({ id: task.id, name: task.name })}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </TabsContent>

                {/* NỘI DUNG TAB TÀI LIỆU */}
                <TabsContent value="documents" className="p-6">
                  <div className="space-y-3">
                    <Input
                      id="file-upload" // Thêm một ID duy nhất
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length > 0) {
                          handlePhaseFileUpload(files);
                        }
                        e.target.value = ''; // Reset input để có thể chọn lại file cũ
                      }}
                      className="hidden" // Dùng class "hidden" để ẩn nó đi
                    />

                    {/* Đây là nút giả, được tạo bằng Label, người dùng sẽ thấy và tương tác với nút này */}
                    <Label
                      htmlFor="file-upload" // Liên kết Label với Input thông qua ID
                      className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Chọn tệp để tải lên...
                    </Label>
                    {documents.length > 0 ? (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {documents.map((doc) => (
                          <div key={doc.id} className="inline-flex items-center gap-2 p-2 border rounded-lg bg-muted/30">
                            <a href={getDownloadUrl(doc.url, doc.name)} download={doc.name} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm max-w-[200px]" title={doc.name}>
                              <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                              <span className="truncate">{doc.name}</span>
                            </a>
                            <Button type="button" variant="outline" size="sm" className="h-7 px-2" onClick={() => { setCurrentFile(doc); setIsViewerOpen(true); }}>Xem</Button>
                            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteFile(doc.id)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center pt-4">Chưa có tài liệu nào.</p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-6 border-t">
          <Button variant="outline" onClick={closeForm}>
            Hủy
          </Button>
          <Button onClick={savePhase}>
            <Save className="w-4 h-4 mr-2" /> Lưu lại
          </Button>
        </div>
      </div>
    );
  };

  return (
    <>
      {mode === "list" ? renderListView() : renderFormView()}
      <FileViewerDialog
        open={isViewerOpen}
        onOpenChange={setIsViewerOpen}
        file={currentFile}
      />
      <ConfirmDialog
        open={!!taskToDelete}
        onOpenChange={(isOpen) => !isOpen && setTaskToDelete(null)}
        onConfirm={handleConfirmRemoveTask}
        title="Xác nhận xóa công việc"
        description={
          <>
            Bạn có chắc chắn muốn xóa công việc{" "}
            <strong>"{taskToDelete?.name}"</strong> khỏi danh sách không?
          </>
        }
        variant="destructive"
        confirmText="Xóa"
      />
      {formState && (
        <TaskDialog
          isStandalone={false}
          open={isTaskDialogOpen}
          onOpenChange={setIsTaskDialogOpen}
          editingTask={editingTask}
          onSubmit={handleTaskSubmit}
          onReset={handleResetTaskDialog}
          availableDependencies={dependenciesForDialog}
          // currentPhaseCode={formState?.phaseCode}
          allTasksForLookup={allTasksForLookup}
        />
      )}
    </>
  );
}