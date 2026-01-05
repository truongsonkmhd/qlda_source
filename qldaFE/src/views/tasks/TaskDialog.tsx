import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { priorityConfig } from "@/config/priorityConfig";
import { taskStatusConfig } from "@/config/taskStatusConfig";
import pocketbaseService from "@/services/PocketBaseService";
import projectService from "@/services/ProjectService";
import {
  DocumentChecklistItem,
  Project,
  ProjectPhase,
  ProjectTask,
  ProjectTaskDocument,
  ProjectTaskPayLoadForAdd,
  toFileExt,
} from "@/types/project";
import { toLocalISOString } from "@/utils/dateUtils";
import { CheckCircle, Plus, Trash2, X } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { User } from "../../types/user";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import locale from "antd/es/date-picker/locale/vi_VN";
import { GenericMultiSelect } from "@/components/shared/GenericMultiSelect";
import { GenericSingleSelect } from "@/components/shared/GenericSingleSelect";
// import RichTextEditor from "@/components/shared/RichTextEditor";

const RichTextEditor = lazy(() => import("@/components/shared/RichTextEditor"));

type AvailableDependency = {
  id: string;
  name: string;
  phaseName: string;
  logicalId: string;
  dependencies?: string[];
  templateId?: string;
  taskStatus?: string;
};

type TaskFormData = Partial<ProjectTaskPayLoadForAdd> & {
  assignUsers?: User[];
  projectId?: string;
  phaseId?: string;
  projectDTO?: Project;
};

interface TaskDialogProps {
  isStandalone: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTask: Partial<ProjectTask> | null;
  onSubmit: (task: Partial<ProjectTask>) => void;
  onReset: () => void;
  mode?: "add" | "edit" | "view";
  phaseId?: string;
  projectContext?: {
    userManager: User | null;
    userMembers: User[];
  };
  availableDependencies?: AvailableDependency[];
  allTasksForLookup?: AvailableDependency[];
  isSaving?: boolean;
}

const createInitialTaskData = (): TaskFormData => ({
  name: "",
  description: "",
  assignUsers: [],
  taskStatus: "NOT_STARTED",
  priority: "MEDIUM",
  progress: 0,
  legalBasis: "",
  documentChecklist: [],
  documentsTask: [],
  dependencies: [],
  projectId: "",
  phaseId: "",
  startDate: new Date().toISOString(),
  endDate: "",
  templateId: "",
});

export function TaskDialog({
  isStandalone,
  open,
  onOpenChange,
  editingTask,
  onSubmit,
  onReset,
  mode = "add",
  phaseId,
  projectContext,
  availableDependencies: dependenciesFromProps,
  allTasksForLookup: allTasksFromProps,
  isSaving,
}: TaskDialogProps) {
  const isView = mode === "view";
  const [taskData, setTaskData] = useState<TaskFormData>(
    createInitialTaskData()
  );
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [isUploading, setIsUploading] = useState<number | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [phases, setPhases] = useState<ProjectPhase[]>([]);
  const [standaloneTasks, setStandaloneTasks] = useState<AvailableDependency[]>(
    []
  );

  useEffect(() => {
    if (open && editingTask) {
      setTaskData({
        ...createInitialTaskData(),
        ...editingTask,
        assignUsers: Array.isArray(editingTask.assignUsers)
          ? editingTask.assignUsers
          : [],
        dependencies: Array.isArray(editingTask.dependencies)
          ? [...editingTask.dependencies]
          : [],
        documentsTask: Array.isArray(editingTask.documentsTask)
          ? [...editingTask.documentsTask]
          : [],
        documentChecklist: Array.isArray(editingTask.documentChecklist)
          ? editingTask.documentChecklist.map((item) => ({
              ...item,
              linkedDocumentIds: Array.isArray(item.linkedDocumentIds)
                ? [...item.linkedDocumentIds]
                : [],
            }))
          : [],
      });
    } else if (open && !editingTask) {
      const initialData = createInitialTaskData();
      if (!isStandalone && phaseId) {
        initialData.phaseId = phaseId;
      }
      setTaskData(initialData);
    }
  }, [editingTask, open, phaseId, isStandalone]);

  useEffect(() => {
    if (isStandalone && open) {
      projectService
        .getAll()
        .then(setProjects)
        .catch(() => setProjects([]));
    }
  }, [isStandalone, open]);

  const activeProjectId = taskData.projectId || editingTask?.projectDTO?.id;

  useEffect(() => {
    if (isStandalone && activeProjectId && projects.length > 0) {
      const selectedProject = projects.find((p) => p.id === activeProjectId);
      setPhases(selectedProject?.phases || []);
      const allTasks =
        selectedProject?.phases?.flatMap((phase) =>
          (phase.tasks || []).map((task) => ({
            id: task.id,
            logicalId: task.id,
            name: task.name,
            phaseName: phase.name,
            dependencies: task.dependencies || [],
            taskStatus: task.taskStatus,
            templateId: task.templateId,
          }))
        ) || [];
      setStandaloneTasks(allTasks);
    }
  }, [isStandalone, activeProjectId, projects]);

  const { availableDependencies, allTasksForLookup } = useMemo(() => {
    if (isStandalone) {
      const currentTaskLogicalId = editingTask?.id;
      return {
        availableDependencies: standaloneTasks.filter(
          (t) => t.logicalId !== currentTaskLogicalId
        ),
        allTasksForLookup: standaloneTasks,
      };
    }
    return {
      availableDependencies: dependenciesFromProps || [],
      allTasksForLookup: allTasksFromProps || [],
    };
  }, [
    isStandalone,
    standaloneTasks,
    dependenciesFromProps,
    allTasksFromProps,
    editingTask,
  ]);

  const assignableUsers = useMemo(() => {
    let members: User[] = [];
    let manager: User | null = null;
    if (isStandalone) {
      const selectedProject = projects.find((p) => p.id === activeProjectId);
      if (selectedProject) {
        members = selectedProject.userMembers || [];
        manager = selectedProject.userManager;
      }
    } else if (projectContext) {
      members = projectContext.userMembers || [];
      manager = projectContext.userManager;
    }
    const allAssignable = [...members];
    if (manager && !allAssignable.some((m) => m.id === manager.id)) {
      allAssignable.push(manager);
    }
    return allAssignable;
  }, [isStandalone, activeProjectId, projects, projectContext]);

  const handleValueChange = (field: keyof TaskFormData, value: any) => {
    setTaskData((prev) => {
      const newState = { ...prev, [field]: value };
      if (field === "projectId") {
        newState.phaseId = "";
        newState.assignUsers = [];
        newState.dependencies = [];
      }
      if (
        mode === "add" &&
        !isStandalone &&
        field === "name" &&
        !prev.templateId
      ) {
        newState.templateId = generateCodeFromName(value);
      }
      return newState;
    });
  };

  const generateCodeFromName = (name?: string): string => {
    if (!name || name.trim() === "") return `TASK_${Date.now()}`;
    const normalized = name
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/Đ/g, "D")
      .replace(/đ/g, "d");
    return (
      normalized
        .toUpperCase()
        .replace(/[^A-Z0-9_]+/g, "_")
        .replace(/^_+|_+$/g, "") || `TASK_${Date.now()}`
    );
  };

  const handleDependencyChange = (newDependencyIds: string[]) => {
    const currentDependencies = taskData.dependencies || [];
    const addedDepId = newDependencyIds.find(
      (id) => !currentDependencies.includes(id)
    );

    // If a new dependency was added, perform validation
    if (addedDepId) {
      if (!taskData.name) {
        toast.warning("Vui lòng nhập tên công việc trước khi thêm phụ thuộc.");
        return;
      }

      const currentTaskLogicalId = isStandalone
        ? editingTask?.id
        : editingTask?.templateId || taskData.templateId;
      const dependencyGraph = new Map<string, string[]>();
      const templateIdToIdMap = new Map<string, string>();

      allTasksForLookup?.forEach((task) => {
        if (task.templateId)
          templateIdToIdMap.set(task.templateId, task.logicalId);
      });

      allTasksForLookup?.forEach((task) => {
        const rawDependencies =
          task.logicalId === editingTask?.id ||
          task.templateId === currentTaskLogicalId
            ? newDependencyIds // Use the potential new list for the current task
            : task.dependencies || [];
        const resolvedDeps = rawDependencies.map(
          (dep) => templateIdToIdMap.get(dep) || dep
        );
        dependencyGraph.set(task.logicalId, resolvedDeps);
      });

      const createsCycle = (startNode: string, targetNode: string): boolean => {
        const queue = [targetNode];
        const visited = new Set([targetNode]);
        while (queue.length > 0) {
          const currentNode = queue.shift()!;
          if (currentNode === startNode) return true;
          const dependencies = dependencyGraph.get(currentNode) || [];
          for (const dep of dependencies) {
            if (!visited.has(dep)) {
              visited.add(dep);
              queue.push(dep);
            }
          }
        }
        return false;
      };

      const currentTaskRealId =
        templateIdToIdMap.get(currentTaskLogicalId) || currentTaskLogicalId;
      if (createsCycle(currentTaskRealId, addedDepId)) {
        toast.error(
          "Thao tác này sẽ tạo ra sự phụ thuộc vòng. Không thể thêm công việc này."
        );
        return; // Abort the state update
      }
    }

    // If validation passes or dependencies were removed, update state
    setTaskData((prev) => ({ ...prev, dependencies: newDependencyIds }));
  };

  const handleAssigneeChange = (selectedIds: string[]) => {
    const selectedUsers = assignableUsers.filter((u) =>
      selectedIds.includes(u.id)
    );
    handleValueChange("assignUsers", selectedUsers);
  };

  const handleStatusChange = (value: string) => {
    if (value === "COMPLETED") {
      const allChecklistCompleted =
        (taskData.documentChecklist?.length ?? 0) === 0 ||
        taskData.documentChecklist!.every((item) => item.isCompleted);
      if (!allChecklistCompleted) {
        toast.error(
          "Bạn cần hoàn thành tất cả checklist trước khi đổi trạng thái."
        );
        return;
      }

      const dependencies = taskData.dependencies || [];
      if (dependencies.length > 0 && allTasksForLookup) {
        const uncompletedDeps = dependencies
          .map((depId) => {
            const depTask = allTasksForLookup.find(
              (t) => t.logicalId === depId || t.templateId === depId
            );
            return depTask && depTask.taskStatus !== "COMPLETED"
              ? depTask.name
              : null;
          })
          .filter(Boolean);

        if (uncompletedDeps.length > 0) {
          toast.error(
            `Các công việc phụ thuộc sau phải được hoàn thành trước: ${uncompletedDeps.join(
              ", "
            )}`
          );
          return;
        }
      }
    }
    handleValueChange("taskStatus", value);
  };

  const handleSubmit = () => {
    if (
      taskData.startDate &&
      taskData.endDate &&
      new Date(taskData.endDate) < new Date(taskData.startDate)
    ) {
      toast.error("Ngày kết thúc không thể trước ngày bắt đầu");
      return;
    }
    const payload = {
      ...taskData,
      progress: calculatedProgress,
    };
    if (
      mode === "add" &&
      !isStandalone &&
      !payload.templateId &&
      payload.name
    ) {
      payload.templateId = generateCodeFromName(payload.name);
    }
    delete payload.projectDTO;
    delete payload.projectPhaseDTO;
    onSubmit(payload);
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => onReset(), 300);
  };

  const handleAddChecklistItem = () => {
    if (newChecklistItem.trim() === "") return;
    const newItem: DocumentChecklistItem = {
      id: `temp-${Date.now()}`,
      name: newChecklistItem.trim(),
      isCompleted: false,
      linkedDocumentIds: [],
    };
    setTaskData((prev) => ({
      ...prev,
      documentChecklist: [...(prev.documentChecklist || []), newItem],
    }));
    setNewChecklistItem("");
  };

  const handleRemoveChecklistItem = (index: number) => {
    setTaskData((prev) => ({
      ...prev,
      documentChecklist: prev.documentChecklist?.filter((_, i) => i !== index),
    }));
  };

  const handleChecklistFileUpload = async (
    checklistIndex: number,
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setIsUploading(checklistIndex);
    try {
      const uploadedDocs: ProjectTaskDocument[] = [];
      for (const file of Array.from(files)) {
        const attachmentFile = await pocketbaseService.uploadFile(
          file,
          file.name
        );
        uploadedDocs.push({
          id: attachmentFile.id,
          name: file.name,
          url: pocketbaseService.getFileUrl(attachmentFile),
          type: toFileExt(file.name.split(".").pop()),
          uploadedAt: toLocalISOString(),
          uploadedBy: "Bạn",
        });
      }
      setTaskData((prev) => {
        const currentChecklist = prev.documentChecklist || [];
        const updatedChecklist = currentChecklist.map((item, index) => {
          if (index === checklistIndex) {
            return {
              ...item,
              isCompleted: true,
              linkedDocumentIds: [
                ...(item.linkedDocumentIds ?? []),
                ...uploadedDocs.map((doc) => doc.id),
              ],
            };
          }
          return item;
        });
        return {
          ...prev,
          documentChecklist: updatedChecklist,
          documentsTask: [...(prev.documentsTask || []), ...uploadedDocs],
        };
      });
    } catch (error) {
      toast.error("Upload file thất bại.");
    } finally {
      setIsUploading(null);
    }
  };

  const handleRemoveFileFromChecklist = (
    checklistIndex: number,
    fileId: string
  ) => {
    setTaskData((prev) => {
      const currentChecklist = prev.documentChecklist || [];

      const updatedChecklist = currentChecklist.map((item, index) => {
        if (index === checklistIndex) {
          const newLinkedDocs =
            item.linkedDocumentIds?.filter((id) => id !== fileId) || [];
          return {
            ...item,
            linkedDocumentIds: newLinkedDocs,
            isCompleted: newLinkedDocs.length > 0,
          };
        }
        return item;
      });

      return { ...prev, documentChecklist: updatedChecklist };
    });
  };

  const calculatedProgress = useMemo(() => {
    const checklist = taskData.documentChecklist || [];
    const totalItems = checklist.length;
    if (totalItems === 0) {
      return 0;
    }
    const completedItems = checklist.filter((item) => item.isCompleted).length;
    return Math.round((completedItems / totalItems) * 100);
  }, [taskData.documentChecklist]);

  // Prepare options for GenericSelect components
  const statusOptions = useMemo(
    () =>
      Object.entries(taskStatusConfig).map(([key, cfg]) => ({
        value: key,
        label: cfg.label,
      })),
    []
  );
  const priorityOptions = useMemo(
    () =>
      Object.entries(priorityConfig).map(([key, cfg]) => ({
        value: key,
        label: cfg.label,
      })),
    []
  );

  const EditorFallback = () => (
    <div className="w-full min-h-[200px] border rounded-md bg-muted/50 flex items-center justify-center">
      <p className="text-sm text-muted-foreground">
        Đang tải trình soạn thảo...
      </p>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl p-5">
        <DialogHeader>
          <DialogTitle>
            {mode === "add"
              ? "Thêm Công Việc"
              : mode === "edit"
              ? "Sửa Công Việc"
              : "Chi Tiết Công Việc"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[80vh] overflow-y-auto pr-2 p-2">
          <div className="space-y-2">
            <Label htmlFor="taskName">Tên Công Việc *</Label>
            <Input
              id="taskName"
              value={taskData.name || ""}
              onChange={(e) => handleValueChange("name", e.target.value)}
              placeholder="Nhập tên công việc"
              required
              readOnly={isView}
            />
          </div>

          {isStandalone ? (
            mode === "add" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="taskProject">Dự Án *</Label>
                  <GenericSingleSelect
                    options={projects}
                    valueKey="id"
                    labelKey="name"
                    value={taskData.projectId}
                    onChange={(value) => handleValueChange("projectId", value)}
                    placeholder="Chọn dự án"
                    disabled={isView}
                    renderOption={(project) => (
                      <div>
                        <span className="font-medium text-sm">
                          {project.name}
                        </span>
                      </div>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taskPhase">Giai Đoạn *</Label>
                  <GenericSingleSelect
                    options={phases}
                    valueKey="id"
                    labelKey="name"
                    value={taskData.phaseId}
                    onChange={(value) => handleValueChange("phaseId", value)}
                    placeholder="Chọn giai đoạn"
                    disabled={!taskData.projectId || isView}
                    renderOption={(phase) => (
                      <div>
                        <span className="font-medium text-sm">
                          {phase.name}
                        </span>
                      </div>
                    )}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Dự Án</Label>
                  <div className="p-2 rounded-md border font-medium bg-muted text-sm h-[40px] flex items-center">
                    {editingTask?.projectDTO?.name || "N/A"}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Giai Đoạn</Label>
                  <div className="p-2 rounded-md border font-medium bg-muted text-sm h-[40px] flex items-center">
                    {editingTask?.projectPhaseDTO?.name || "N/A"}
                  </div>
                </div>
              </div>
            )
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="taskDescription">Mô Tả</Label>
            {/* <Textarea id="taskDescription" value={taskData.description || ""} onChange={(e) => handleValueChange("description", e.target.value)} placeholder="Mô tả chi tiết về công việc" rows={3} readOnly={isView} /> */}
            <Suspense fallback={<EditorFallback />}>
              <RichTextEditor
                value={taskData.description || ""}
                onChange={(value) =>
                  handleValueChange(
                    "description",
                    value === "<p><br></p>" ? "" : value
                  )
                }
                placeholder="Mô tả chi tiết về công việc..."
                readOnly={isView} // Truyền trạng thái view vào
              />
            </Suspense>
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskAssignee">Người thực hiện</Label>
            <GenericMultiSelect
              options={assignableUsers}
              valueKey="id"
              labelKey="fullName"
              value={taskData.assignUsers?.map((u) => u.id)}
              onChange={handleAssigneeChange}
              placeholder={
                !activeProjectId && isStandalone
                  ? "Vui lòng chọn dự án trước"
                  : "Chọn người thực hiện"
              }
              disabled={isView || assignableUsers.length === 0}
              renderOption={(user) => (
                <div>
                  <span className="font-medium text-sm">{user.fullName}</span>
                  {user.email && (
                    <span className="text-xs text-gray-500 ml-2">
                      ({user.email})
                    </span>
                  )}
                </div>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskDependencies">Công việc phụ thuộc</Label>
            <GenericMultiSelect
              options={availableDependencies}
              valueKey="logicalId"
              labelKey="name"
              value={taskData.dependencies}
              onChange={handleDependencyChange}
              placeholder="Chọn công việc phụ thuộc..."
              disabled={isView || availableDependencies.length === 0}
              renderOption={(task) => (
                <div>
                  <span className="font-medium text-sm">{task.name}</span>
                  <span className="text-muted-foreground text-xs ml-2">
                    ({task.phaseName})
                  </span>
                </div>
              )}
            />
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <Label className="font-semibold">TÀI LIỆU PHÁP QUY</Label>
            <div className="space-y-2 max-h-[200px] overflow-y-auto rounded-md border p-2 bg-background">
              {taskData.documentChecklist?.length > 0 ? (
                taskData.documentChecklist.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="flex flex-col gap-2 rounded-md bg-muted/50 p-2 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex-1 ${
                          item.isCompleted
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {item.name}
                      </span>
                      {!isView && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 flex-shrink-0"
                          onClick={() => handleRemoveChecklistItem(index)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                    {isUploading === index ? (
                      <span className="text-xs text-blue-600 font-medium">
                        Đang tải lên...
                      </span>
                    ) : item.linkedDocumentIds?.length ? (
                      <div className="flex flex-col gap-1 text-xs text-green-600 font-medium">
                        {item.linkedDocumentIds.map((docId) => {
                          const doc = taskData.documentsTask?.find(
                            (d) => d.id === docId
                          );
                          return doc ? (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" />
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline"
                                >
                                  {doc.name}
                                </a>
                              </div>
                              {!isView && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveFileFromChecklist(index, doc.id)
                                  }
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          ) : null;
                        })}
                      </div>
                    ) : !isView ? (
                      <>
                        <Input
                          id={`file-upload-${index}`}
                          type="file"
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"
                          multiple
                          onChange={(e) =>
                            handleChecklistFileUpload(index, e.target.files)
                          }
                          className="h-8 text-xs max-w-[200px] hidden"
                        />
                        <Label
                          htmlFor={`file-upload-${index}`}
                          className="inline-flex items-center justify-center rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 py-2 cursor-pointer text-xs"
                        >
                          <Plus className="w-3 h-3 mr-1.5" /> Tải lên tệp...
                        </Label>
                      </>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Chưa có mục nào được thêm.
                </p>
              )}
            </div>
            {!isView && (
              <div className="flex items-center gap-2 pt-2">
                <Input
                  value={newChecklistItem}
                  onChange={(e) => setNewChecklistItem(e.target.value)}
                  placeholder="Tên tài liệu, ví dụ: Biên bản nghiệm thu..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddChecklistItem();
                    }
                  }}
                />
                <Button
                  size="icon"
                  type="button"
                  onClick={handleAddChecklistItem}
                  disabled={!newChecklistItem.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taskStartDate">Ngày bắt đầu</Label>
              <DatePicker
                id="taskStartDate"
                className="w-full"
                locale={locale}
                format="DD/MM/YYYY"
                value={taskData.startDate ? dayjs(taskData.startDate) : null}
                onChange={(date) => {
                  handleValueChange(
                    "startDate",
                    date ? date.toISOString() : null
                  );
                }}
                disabled={isView}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskEndDate">Ngày kết thúc</Label>
              <DatePicker
                id="taskEndDate"
                className="w-full"
                locale={locale}
                format="DD/MM/YYYY"
                value={taskData.endDate ? dayjs(taskData.endDate) : null}
                onChange={(date) => {
                  handleValueChange(
                    "endDate",
                    date ? date.toISOString() : null
                  );
                }}
                disabled={isView}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taskStatus">Trạng Thái</Label>
              <GenericSingleSelect
                options={statusOptions}
                valueKey="value"
                labelKey="label"
                value={taskData.taskStatus}
                onChange={handleStatusChange}
                disabled={isView}
                renderOption={(option) => (
                  <div>
                    <span className="font-medium text-sm">{option.label}</span>
                  </div>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskPriority">Ưu Tiên</Label>
              <GenericSingleSelect
                options={priorityOptions}
                valueKey="value"
                labelKey="label"
                value={taskData.priority}
                onChange={(value) => handleValueChange("priority", value)}
                disabled={isView}
                renderOption={(option) => (
                  <div>
                    <span className="font-medium text-sm">{option.label}</span>
                  </div>
                )}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="taskProgress">Tiến Độ (%)</Label>
            <Input
              id="taskProgress"
              type="number"
              value={calculatedProgress}
              readOnly
              className="font-bold bg-muted/50"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="taskLegalBasis">Cơ Sở Pháp Lý</Label>
            <Input
              id="taskLegalBasis"
              value={taskData.legalBasis || ""}
              onChange={(e) => handleValueChange("legalBasis", e.target.value)}
              placeholder="Nhập cơ sở pháp lý (nếu có)"
              readOnly={isView}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSaving}
          >
            {isView ? "Đóng" : "Hủy"}
          </Button>
          {!isView && (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!taskData.name || isSaving}
            >
              {editingTask ? "Cập Nhật" : "Thêm Công Việc"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
