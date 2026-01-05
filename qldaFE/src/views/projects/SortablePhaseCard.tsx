import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Thêm import cho Tabs
import { taskStatusConfig } from "@/config/taskStatusConfig";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, FileText, Folder, LinkIcon, Pencil, Plus, Trash2, GripVertical, Calendar, Scale } from "lucide-react"; // Thêm icon Folder
import { useMemo, useState } from "react";
import { TaskDialog } from "../tasks/TaskDialog";
import { Project, ProjectPhase, ProjectPhaseDocument, ProjectTask } from "@/types/project";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { formatDate } from "date-fns";
import { phaseStatusConfig } from "@/config/phaseStatusConfig";
import { toast } from "sonner";
import projectTaskService from "@/services/projectTaskService";
import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer";

type AvailableDependency = {
    id: string;
    name: string;
    phaseName: string;
    logicalId: string;
    templateId?: string;
    taskStatus?: string;
};

// Định nghĩa các props mà component này cần
interface SortablePhaseCardProps {
    phase: ProjectPhase;
    project: Partial<Project>;
    projects: Partial<Project>[];
    expandedPhases: string[];
    onToggleTasks: (phaseId: string) => void;
    onDeleteTask: (taskId: string, phaseId: string) => void;
    onEditPhase: (phase: ProjectPhase) => void;
    onDeletePhase: (phaseId: string) => void;
    onFileUpload: (phaseId: string, files: File[]) => void;
    onDeleteFile: (phaseId: string, docId: string) => void;
    onViewFile: (file: ProjectPhaseDocument) => void;
    getDownloadUrl: (url: string, name: string) => string;
    onTaskSave: (taskData: ProjectTask, phaseId: string) => void;
}

export function SortablePhaseCard({
    phase,
    project,
    projects,
    expandedPhases,
    onToggleTasks,
    onDeleteTask,
    onEditPhase,
    onDeletePhase,
    onFileUpload,
    onDeleteFile,
    onViewFile,
    getDownloadUrl,
    onTaskSave,
}: SortablePhaseCardProps) {
    const status = phaseStatusConfig[phase.status ?? "NOT_STARTED"];
    const StatusIcon = status.icon;
    const [isOpen, setIsOpen] = useState(false);

    const [taskToDelete, setTaskToDelete] = useState<ProjectTask | null>(null);
    const [isDeletingTask, setIsDeletingTask] = useState(false);

    const [phaseToDelete, setPhaseToDelete] = useState<ProjectPhase | null>(null);

    const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);

    const [isSavingTask, setIsSavingTask] = useState(false);

    const handleTaskSubmit = async (taskDataFromDialog: Partial<ProjectTask>) => {
        setIsSavingTask(true);

        // 1. Sao chép dữ liệu từ dialog để có thể thay đổi
        const finalTaskData = { ...taskDataFromDialog };
        let newProgress = finalTaskData.progress || 0;

        // 2. Tính toán lại tiến độ dựa trên checklist (như đã làm ở bước trước)
        if (finalTaskData.taskStatus === "COMPLETED") {
            newProgress = 100;
        } else {
            // 3. Nếu không → tính toán lại tiến độ dựa trên checklist
            const hasChecklist =
                finalTaskData.documentChecklist &&
                finalTaskData.documentChecklist.length > 0;
            if (hasChecklist) {
                const total = finalTaskData.documentChecklist!.length;
                const completed = finalTaskData.documentChecklist!.filter(
                    (item) => item.isCompleted
                ).length;

                newProgress = total > 0 ? Math.round((completed / total) * 100) : 0;
            }
        }

        // Gán tiến độ mới vào đối tượng task
        finalTaskData.progress = newProgress;

        const isEditing = !!editingTask;
        const promise = isEditing
            ? projectTaskService.update(editingTask.id, finalTaskData)
            : projectTaskService.create(finalTaskData as Omit<ProjectTask, "id">);

        toast.promise(promise, {
            loading: isEditing ? `Đang cập nhật công việc...` : `Đang tạo công việc mới...`,
            success: (savedTask: ProjectTask) => {
                onTaskSave(savedTask, phase.id);
                setIsTaskDialogOpen(false);
                setEditingTask(null);
                return isEditing ? `Cập nhật thành công!` : `Tạo mới thành công!`;
            },
            error: (err) => `Đã có lỗi xảy ra: ${err.message || "Vui lòng thử lại."}`,
        });

        try {
            await promise;
        } catch (error) {
            console.error(isEditing ? "Lỗi khi cập nhật công việc:" : "Lỗi khi tạo công việc:", error);
        } finally {
            setIsSavingTask(false);
        }
    };

    const handleAddTaskClick = () => {
        setEditingTask(null); // Không có task nào đang sửa
        setIsTaskDialogOpen(true);
    };
    const handleEditTaskClick = (task: ProjectTask) => {
        setEditingTask(task);
        setIsTaskDialogOpen(true);
    };

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: phase.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : "auto",
        opacity: isDragging ? 0.8 : 1,
    };

    const tasks = phase.tasks || [];
    const documents = phase.documentProjectPhase || [];

    const handleDeleteTaskClick = (task: ProjectTask) => {
        setTaskToDelete(task);
    };

    // const confirmDeleteTask = () => {
    //     if (taskToDelete) {
    //         onDeleteTask(taskToDelete.id, phase.id);
    //         setTaskToDelete(null);
    //     }
    // };

    const confirmDeleteTask = async () => {
        if (!taskToDelete) return;

        setIsDeletingTask(true);
        const deletePromise = projectTaskService.delete(taskToDelete.id, taskToDelete.name);

        toast.promise(deletePromise, {
            loading: `Đang xóa công việc "${taskToDelete.name}"...`,
            success: `Đã xóa công việc thành công!`,
            error: (err) => `Xóa thất bại: ${err.message || "Đã có lỗi xảy ra."}`,
        });

        try {
            await deletePromise;
            onDeleteTask(taskToDelete.id, phase.id);
            setTaskToDelete(null);

        } catch (error) {
            console.error("Lỗi chi tiết khi xóa công việc:", error);
        } finally {
            setIsDeletingTask(false);
        }
    };

    const handleDeletePhaseClick = () => {
        setPhaseToDelete(phase);
    };

    const confirmDeletePhase = () => {
        if (phaseToDelete) {
            onDeletePhase(phaseToDelete.id);
            setPhaseToDelete(null);
        }
    };

    const getInitials = (name: string) => {
        const names = name.split(' ');
        if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
        return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    };

    // const completedTasks = phase.tasks?.filter(task => task.taskStatus === 'COMPLETED').length ?? 0
    // const totalTasks = phase.tasks?.length ?? 0
    // const phaseProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

    const phaseProgress = useMemo(() => {
        const completedTasks = phase.tasks?.filter(task => task.taskStatus === 'COMPLETED').length ?? 0;
        const totalTasks = phase.tasks?.length ?? 0;
        if (totalTasks === 0) {
            return 0;
        }
        return (completedTasks / totalTasks) * 100;
    }, [phase.tasks]);

    const formatDate = (dateString?: string) => {
        if (!dateString) return "Chưa xác định"
        return new Date(dateString).toLocaleDateString('vi-VN')
    }

    const { dependenciesForDialog, allTasksForLookup } = useMemo(() => {
        if (!project.phases) {
            return { dependenciesForDialog: [], allTasksForLookup: [] };
        }

        // Lấy tất cả công việc từ tất cả các giai đoạn trong dự án này
        const allTasks = project.phases.flatMap(p =>
            (p.tasks || []).map(task => ({
                id: task.id,
                name: task.name,
                phaseName: p.name,
                // Trong một dự án đã tồn tại, logicalId an toàn nhất là ID của công việc
                logicalId: task.id,
                templateId: task.templateId,
                dependencies: task.dependencies || [],
                taskStatus: task.taskStatus,
            }))
        );

        const allTasksForLookup = [...allTasks];

        // Lọc ra công việc đang sửa để nó không thể phụ thuộc vào chính nó
        const dependenciesForDialog = editingTask?.id
            ? allTasks.filter(task => task.id !== editingTask.id)
            : allTasks;

        return { dependenciesForDialog, allTasksForLookup };
    }, [project.phases, editingTask]);

    return (
        <>
            <div ref={setNodeRef} style={style}>
                <Card className="border-l-4 border-l-primary overflow-hidden transition-shadow hover:shadow-md">
                    <div className="p-4">
                        {/* HÀNG TRÊN: Tên, Badge và các nút hành động */}
                        <div
                            className="flex items-center justify-between gap-4 cursor-pointer"
                            onClick={() => setIsOpen(!isOpen)}
                        >
                            {/* Bên trái: Drag handle, badge và tên */}
                            <div className="flex flex-1 items-center gap-3 min-w-0">
                                {/* Thêm một icon để người dùng biết có thể kéo thả */}
                                <div {...attributes} {...listeners} className="cursor-grab text-muted-foreground">
                                    <GripVertical className="h-5 w-5" />
                                </div>
                                <Badge variant="outline" className="flex-shrink-0">
                                    Giai đoạn {phase.order}
                                </Badge>
                                <h4 className="font-semibold text-base truncate" title={phase.name}>
                                    {phase.name}
                                </h4>
                                <Badge variant="outline" className={`ml-2 flex-shrink-0 ${status.className}`}>
                                    <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
                                    {status.label}
                                </Badge>
                            </div>

                            {/* Bên phải: Các nút hành động */}
                            <div className="flex items-center gap-1 flex-shrink-0">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    title="Chỉnh sửa giai đoạn"
                                    onClick={(e) => { e.stopPropagation(); onEditPhase(phase); }}
                                    className="hover:bg-accent"
                                >
                                    <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    title="Xóa giai đoạn"
                                    onClick={(e) => { e.stopPropagation(); handleDeletePhaseClick(); }}
                                    className="hover:bg-accent"
                                >
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                <div className="pl-2">
                                    <ChevronDown
                                        className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* HÀNG DƯỚI: Thanh tiến độ (chỉ hiển thị khi không mở ra) */}
                        {!isOpen && (
                            <div
                                className="mt-3 pl-10 cursor-pointer" // pl-10 để căn lề với tên giai đoạn
                                onClick={() => setIsOpen(!isOpen)}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <p className="text-sm font-medium text-muted-foreground">Tiến độ</p>
                                    <p className="text-sm font-bold">{Math.round(phaseProgress)}%</p>
                                </div>
                                <Progress value={phaseProgress} className="h-2" />
                            </div>
                        )}
                    </div>

                    {/* ================================================================== */}
                    {/* PHẦN NỘI DUNG CHI TIẾT (CHỈ HIỂN THỊ KHI MỞ) */}
                    {/* ================================================================== */}
                    {isOpen && (
                        <CardContent className="p-4 pt-0 border-t space-y-4">
                            {/* Phần thông tin được giữ nguyên bên ngoài Tabs */}
                            <div>
                                <p className="text-sm text-muted-foreground">{phase.description}</p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Bắt đầu</p>
                                            <p className="text-sm font-medium">{formatDate(phase.startDate)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Kết thúc</p>
                                            <p className="text-sm font-medium">{formatDate(phase.endDate)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Scale className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Cơ sở pháp lý</p>
                                            <p className="text-sm font-medium">{phase.legalBasis || "Không có"}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Cấu trúc Tabs cho Tài liệu và Công việc */}
                            <Tabs defaultValue="documents" className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="documents">
                                        <Folder className="w-4 h-4 mr-2" />
                                        Tài liệu ({documents.length})
                                    </TabsTrigger>
                                    <TabsTrigger value="tasks">
                                        <FileText className="w-4 h-4 mr-2" />
                                        Công việc ({tasks.length})
                                    </TabsTrigger>
                                </TabsList>

                                {/* ======================= TAB TÀI LIỆU ======================= */}
                                <TabsContent value="documents">
                                    <div className="space-y-3 py-4">
                                        <Input
                                            id="file-upload-phase"
                                            type="file"
                                            multiple
                                            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"
                                            onChange={(e) => {
                                                const files = Array.from(e.target.files || []);
                                                if (files.length > 0) { onFileUpload(phase.id, files); }
                                            }}
                                            className="h-9 hidden"
                                        />
                                        <Label
                                            htmlFor="file-upload-phase" // Liên kết Label với Input thông qua ID
                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
                                        >
                                            <Plus className="w-4 h-4 mr-2" />
                                            Chọn tệp để tải lên...
                                        </Label>
                                        {documents.length > 0 ? (
                                            <div className="flex flex-wrap gap-2 pt-2">
                                                {documents.map((doc) => (
                                                    <div key={doc.id} className="inline-flex items-center gap-2 p-2 border rounded-lg bg-muted/30">
                                                        <a
                                                            href={getDownloadUrl(doc.url, doc.name)}
                                                            download={doc.name}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-2 text-sm max-w-[200px]"
                                                            title={doc.name}
                                                        >
                                                            <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                                                            <span className="truncate">{doc.name}</span>
                                                        </a>
                                                        <Button type="button" variant="outline" size="sm" className="h-7 px-2" onClick={() => onViewFile(doc)}>Xem</Button>
                                                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDeleteFile(phase.id, doc.id)}>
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

                                {/* ======================= TAB CÔNG VIỆC ======================= */}
                                <TabsContent value="tasks">
                                    <div className="space-y-3 py-4">
                                        <div className="flex items-center justify-between">
                                            <button type="button" className="text-sm font-medium flex items-center gap-2 p-2 -m-2 rounded hover:bg-muted" onClick={() => onToggleTasks(phase.id)}>
                                                <ChevronDown className={`w-4 h-4 transition-transform ${expandedPhases.includes(phase.id) ? 'rotate-180' : ''}`} />
                                                Hiển thị danh sách công việc
                                            </button>
                                            <Button type="button" variant="outline" size="sm" onClick={handleAddTaskClick}>
                                                <Plus className="w-4 h-4 mr-2" />
                                                Thêm Công Việc
                                            </Button>
                                        </div>
                                        {expandedPhases.includes(phase.id) && (
                                            <div className="mt-2 pl-4 border-l-2 space-y-2">
                                                {tasks.length > 0 ? tasks.map((task) => {
                                                    const taskStatus = taskStatusConfig[task.taskStatus ?? "NOT_STARTED"]
                                                    const TaskIcon = taskStatus.icon
                                                    const hasDocuments = task.documentsTask && task.documentsTask.length > 0;
                                                    const hasChecklist = task.documentChecklist && task.documentChecklist.length > 0;

                                                    let calculatedProgress = task.progress || 0;
                                                    if (hasChecklist) {
                                                        const total = task.documentChecklist.length;
                                                        const completed = task.documentChecklist.filter(item => item.isCompleted).length;
                                                        calculatedProgress = Math.round((completed / total) * 100);
                                                    }
                                                    return (
                                                        <div key={task.id} className="p-3 rounded-md bg-muted/50 border relative">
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


                                                                    {task.assignUsers && task.assignUsers.length > 0 ? (
                                                                        <div className="flex -space-x-2 overflow-hidden">
                                                                            <TooltipProvider delayDuration={200}>
                                                                                {task.assignUsers.slice(0, 3).map((user) => (
                                                                                    <Tooltip key={user.id}>
                                                                                        <TooltipTrigger asChild>
                                                                                            <Avatar className="h-6 w-6 border-2 border-background">
                                                                                                <AvatarFallback className="text-[10px]">
                                                                                                    {getInitials(user.fullName)}
                                                                                                </AvatarFallback>
                                                                                            </Avatar>
                                                                                        </TooltipTrigger>
                                                                                        <TooltipContent>
                                                                                            <p>{user.fullName}</p>
                                                                                        </TooltipContent>
                                                                                    </Tooltip>
                                                                                ))}
                                                                            </TooltipProvider>
                                                                            {task.assignUsers.length > 3 && (
                                                                                <Avatar className="h-6 w-6 border-2 border-background">
                                                                                    <AvatarFallback>+{task.assignUsers.length - 3}</AvatarFallback>
                                                                                </Avatar>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <span className="font-medium text-muted-foreground">Chưa gán</span>
                                                                    )}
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
                                                                                    <div
                                                                                        key={item.id}
                                                                                        className="flex items-center gap-3 text-sm p-1 rounded-md hover:bg-muted/50"
                                                                                    >
                                                                                        <Checkbox
                                                                                            id={`checklist-${item.id}`}
                                                                                            checked={isComplete}
                                                                                            disabled // view-only
                                                                                        />
                                                                                        <label
                                                                                            htmlFor={`checklist-${item.id}`}
                                                                                            className={`flex-1 cursor-default ${isComplete ? "text-muted-foreground line-through" : ""}`}
                                                                                        >
                                                                                            {item.name}
                                                                                        </label>

                                                                                        {/* Nếu có file thì render list link */}
                                                                                        {linkedDocs.length > 0 && (
                                                                                            <div className="flex flex-col gap-1">
                                                                                                {linkedDocs.map((linkedDoc) => (
                                                                                                    <a
                                                                                                        key={linkedDoc.id}
                                                                                                        onClick={() => onViewFile(linkedDoc)}
                                                                                                        target="_blank"
                                                                                                        rel="noopener noreferrer"
                                                                                                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                                                                                                        title={`Tệp đính kèm: ${linkedDoc.name}`}
                                                                                                    >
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


                                                                    <div className="flex items-center gap-2 mt-2">
                                                                        <Badge className={taskStatus.className}>
                                                                            <TaskIcon className="w-3 h-3 mr-1.5" />
                                                                            {taskStatus.label}
                                                                        </Badge>
                                                                        <Badge variant="secondary">
                                                                            Tiến độ: {calculatedProgress || 0}%
                                                                        </Badge>
                                                                    </div>
                                                                </div>
                                                                <div className="flex gap-1">
                                                                    <Button type="button" variant="ghost" size="icon" onClick={() => handleEditTaskClick(task)}>
                                                                        <Pencil className="w-4 h-4" />
                                                                    </Button>
                                                                    <Button type="button" variant="ghost" size="icon" onClick={() => handleDeleteTaskClick(task)}>
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )

                                                }) : (
                                                    <p className="text-sm text-muted-foreground text-center pt-4">Giai đoạn này chưa có công việc nào.</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    )}
                </Card>
            </div>

            <ConfirmDialog
                open={!!taskToDelete}
                onOpenChange={(open) => !open && setTaskToDelete(null)}
                onConfirm={confirmDeleteTask}
                title="Xóa công việc"
                description={
                    <>
                        Bạn có chắc chắn muốn xóa công việc{" "}
                        <span className="font-semibold text-red-500">{taskToDelete?.name}</span>?
                        <br />
                        Hành động này không thể hoàn tác.
                    </>
                }
                confirmText="Xóa"
                cancelText="Hủy"
                variant="destructive"
                isLoading={isDeletingTask}
            />

            <ConfirmDialog
                open={!!phaseToDelete}
                onOpenChange={(open) => !open && setPhaseToDelete(null)}
                onConfirm={confirmDeletePhase}
                title="Xóa giai đoạn"
                description={
                    <>
                        Bạn có chắc chắn muốn xóa giai đoạn{" "}
                        <span className="font-semibold text-red-500">{phaseToDelete?.name}</span>?
                        <br />
                        Hành động này sẽ xóa luôn tất cả công việc thuộc giai đoạn.
                    </>
                }
                confirmText="Xóa"
                cancelText="Hủy"
                variant="destructive"
            />

            <TaskDialog
                isStandalone={false}
                phaseId={phase.id}
                open={isTaskDialogOpen}
                onOpenChange={setIsTaskDialogOpen}
                editingTask={editingTask}
                onSubmit={handleTaskSubmit}
                onReset={() => setEditingTask(null)}
                projectContext={{
                    userManager: project.userManager,
                    userMembers: project.userMembers || [],
                }}
                availableDependencies={dependenciesForDialog}
                allTasksForLookup={allTasksForLookup}
                isSaving={isSavingTask}
            />
        </>
    );
}