import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { phaseStatusConfig } from "@/config/phaseStatusConfig"
import { taskStatusConfig } from "@/config/taskStatusConfig"
import { buildDownloadUrl } from "@/helpers/buildDownloadUrl"
import { ProjectPhase, ProjectPhaseDocument, ProjectTask } from "@/types/project"
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  LinkIcon,
  Paperclip,
  Scale,
  Edit,
  Trash2,
  Plus,
  Play,
  CheckCircle
} from "lucide-react"
import { useState } from "react"

interface ProjectPhaseCardProps {
  phase: ProjectPhase
  onViewFile?: (file: ProjectPhaseDocument) => void
  onEdit?: (phase: ProjectPhase) => void
  onDelete?: (phaseId: string, phaseName: string) => void
  onAddTask?: (phaseId: string, taskData: Partial<ProjectTask>) => void
}

export function ProjectPhaseCard({
  phase,
  onViewFile,
  onEdit,
  onDelete,
  onAddTask
}: ProjectPhaseCardProps) {

  const [isOpen, setIsOpen] = useState(false)
  const status = phaseStatusConfig[phase.status ?? "NOT_STARTED"];
  const StatusIcon = status.icon

  const completedTasks = phase.tasks?.filter(task => task.taskStatus === 'COMPLETED').length ?? 0
  const totalTasks = phase.tasks?.length ?? 0
  const phaseProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Chưa xác định"
    return new Date(dateString).toLocaleDateString('vi-VN')
  }

  const [openTaskDocs, setOpenTaskDocs] = useState<string[]>([]);
  const toggleTaskDocs = (taskId: string) => {
    setOpenTaskDocs(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const getDownloadUrl = (fileUrl: string, fileName?: string) =>
    buildDownloadUrl(fileUrl, fileName);

  const [expandedPhases, setExpandedPhases] = useState<string[]>([]);
  const togglePhaseTasks = (phaseId: string) => {
    setExpandedPhases((prev) =>
      prev.includes(phaseId)
        ? prev.filter((id) => id !== phaseId)
        : [...prev, phaseId]
    );
  };

  // Handlers cho các action mới
  const handleEdit = () => {
    if (onEdit) {
      onEdit(phase)
    }
  }

  const handleDelete = () => {
    if (onDelete) {
      onDelete(phase.id, phase.name)
    }
  }

  const handleAddTask = () => {
    if (onAddTask) {
      onAddTask(phase.id, {
        name: "Công việc mới",
        taskStatus: "NOT_STARTED",
        priority: "MEDIUM",
        progress: 0,
        description: ""
      })
    }
  }

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  };

  return (
    <Card className="border-l-4 border-l-primary">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  )}
                  {!(onEdit || onDelete) && (
                    <span className="text-sm font-medium text-muted-foreground">
                      Giai đoạn {phase.order}
                    </span>
                  )}

                </div>
                <CardTitle className="text-lg">{phase.name}</CardTitle>

                {!(onEdit || onDelete) && (
                  <Badge className={status.className}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {status.label}
                  </Badge>
                )}

              </div>

              <div className="flex items-center gap-4">
                {/* Thêm action buttons nếu có props tương ứng */}
                {(onEdit || onDelete) && (
                  <div className="flex items-center gap-2 mr-4" onClick={(e) => e.stopPropagation()}>
                    {onEdit && (
                      <Button variant="ghost" size="icon" onClick={handleEdit}>
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button variant="ghost" size="icon" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                )}

                {/* Chỉ hiển thị tiến độ khi không có Edit/Delete buttons */}
                {!(onEdit || onDelete) && (
                  <>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Tiến độ</p>
                      <p className="font-medium">{Math.round(phaseProgress)}%</p>
                    </div>
                    <div className="w-24">
                      <Progress value={phaseProgress} className="h-2" />
                    </div>
                  </>
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {/* Phần thông tin giai đoạn - Giữ nguyên như yêu cầu */}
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

            {/* Các tab "Tài liệu" và "Công việc" */}
            <Tabs defaultValue="tasks" className="w-full pt-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="documents">
                  <Folder className="w-3.5 h-3.5 mr-2" />
                  Tài liệu
                </TabsTrigger>
                <TabsTrigger value="tasks">
                  <FileText className="w-3.5 h-3.5 mr-2" />
                  Công việc ({completedTasks}/{totalTasks})
                </TabsTrigger>
              </TabsList>

              {/* Nội dung cho tab Tài liệu */}
              <TabsContent value="documents">
                <div className="space-y-3 py-4">
                  {phase.documentProjectPhase && phase.documentProjectPhase.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {phase.documentProjectPhase.map((doc) => (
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
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2"
                            onClick={(e) => {
                              console.log("doc", doc)
                              onViewFile(doc)
                              e.preventDefault();
                            }}
                          >
                            Xem
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center pt-4">Chưa có tài liệu nào.</p>
                  )}
                </div>
              </TabsContent>

              {/* Nội dung cho tab Công việc */}
              <TabsContent value="tasks">
                <div className="space-y-3 py-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      className="text-sm font-medium flex items-center gap-2 p-2 -m-2 rounded hover:bg-muted"
                      onClick={() => togglePhaseTasks(phase.id)}
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${expandedPhases.includes(phase.id) ? 'rotate-180' : ''}`} />
                      Hiển thị danh sách công việc
                    </button>
                  </div>

                  {expandedPhases.includes(phase.id) && (
                    <div className="mt-2 pl-4 border-l-2 space-y-2">
                      {phase.tasks && phase.tasks.length > 0 ? phase.tasks.map((task) => {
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
                          <div key={task.id} className="p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                            <div className="flex items-start justify-between gap-4">
                              {/* Cột trái: Thông tin chính */}
                              <div className="flex-1 space-y-2">
                                {/* Tên, Mô tả, Pháp lý */}
                                <div className="flex items-start gap-3">
                                  <TaskIcon className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />

                                  {/* Bên trái */}
                                  <div className="flex-1">
                                    <p className="font-semibold text-sm">{task.name}</p>
                                    {/* <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p> */}
                                    {task.description && (
                                              <div className="text-xs text-muted-foreground line-clamp-2">
                                                <SafeHtmlRenderer htmlContent={task.description} />
                                              </div>
                                            )}
                                    {task.legalBasis && (
                                      <p className="text-xs text-blue-600 mt-1 flex items-center gap-1.5">
                                        <Scale className="w-3 h-3" /> {task.legalBasis}
                                      </p>
                                    )}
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
                                  </div>

                                  {/* Bên phải */}
                                  <div className="flex flex-col gap-1 items-end">
                                    <Badge className={taskStatus.className}>
                                      <TaskIcon className="w-3 h-3 mr-1.5" />
                                      {taskStatus.label}
                                    </Badge>
                                    <Badge variant="secondary">
                                      Tiến độ: {calculatedProgress || 0}%
                                    </Badge>
                                  </div>
                                </div>

                                {/* Khu vực file đã upload (documentsTask) */}
                                {hasDocuments && (
                                  <Collapsible open={openTaskDocs.includes(task.id)} onOpenChange={() => toggleTaskDocs(task.id)}>
                                    <CollapsibleTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-7 -ml-2 text-muted-foreground">
                                        <Paperclip className="w-3.5 h-3.5 mr-1.5" />
                                        <span>{task.documentsTask?.length} tệp đã đính kèm</span>
                                        <ChevronDown className={`w-3.5 h-3.5 ml-1 transition-transform ${openTaskDocs.includes(task.id) ? 'rotate-180' : ''}`} />
                                      </Button>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="space-y-1.5 pt-2 pl-2 border-l-2 ml-2">
                                      {task.documentsTask?.map(doc => (
                                        <a key={doc.id}
                                          onClick={() => onViewFile(doc)}
                                          // href={getDownloadUrl ? getDownloadUrl(doc.url, doc.name) : doc.url}
                                          target="_blank" rel="noopener noreferrer"
                                          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
                                        >
                                          <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                                          <span className="truncate">{doc.name}</span>
                                        </a>
                                      ))}
                                    </CollapsibleContent>
                                  </Collapsible>
                                )}

                              </div>
                            </div>

                            {hasChecklist && (
                              <div className="mt-3 pt-3 border-t space-y-2">
                                <h6 className="text-xs font-semibold text-muted-foreground px-1">
                                  TÀI LIỆU PHÁP QUY
                                </h6>
                                {task.documentChecklist?.map((item, index) => {
                                  const linkedDocs =
                                    item.linkedDocumentIds && item.linkedDocumentIds.length > 0
                                      ? task.documentsTask?.filter(doc =>
                                        item.linkedDocumentIds.includes(String(doc.id))
                                      )
                                      : [];

                                  return (
                                    <div key={index} className="flex items-center gap-3 text-sm p-1">
                                      <Checkbox id={`checklist-${index}`} checked={item.isCompleted} disabled />
                                      <label
                                        htmlFor={`checklist-${index}`}
                                        className={`flex-1 ${item.isCompleted ? "text-muted-foreground line-through" : ""}`}
                                      >
                                        {item.name}
                                      </label>
                                      {linkedDocs.map((linkedDoc) => (
                                        <a
                                          key={linkedDoc.id}
                                          onClick={() => onViewFile && onViewFile(linkedDoc)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
                                          title={`Tệp đính kèm: ${linkedDoc.name}`}
                                        >
                                          <LinkIcon className="w-3 h-3" />
                                          {linkedDoc.name}
                                        </a>
                                      ))}
                                    </div>
                                  );
                                })}

                              </div>
                            )}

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
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}