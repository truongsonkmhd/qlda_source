import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { phaseStatusConfig } from "@/config/phaseStatusConfig"
import { taskStatusConfig } from "@/config/taskStatusConfig"
import { buildDownloadUrl } from "@/helpers/buildDownloadUrl"
import { ProjectPhase, ProjectPhaseDocument } from "@/types/project"
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  LinkIcon,
  Paperclip,
  Scale,
  User,
  Clock,
  Target,
  X
} from "lucide-react"
import { useState } from "react"

interface ProjectPhaseDialogProps {
  open: boolean
  onClose: () => void
  phase: ProjectPhase | null
  onViewFile?: (file: ProjectPhaseDocument) => void
}

export function ProjectPhaseDialog({
  open,
  onClose,
  phase,
  onViewFile
}: ProjectPhaseDialogProps) {
  const [openTaskDocs, setOpenTaskDocs] = useState<string[]>([]);
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);

  if (!phase) return null;

  const status = phaseStatusConfig[phase.status ?? "NOT_STARTED"];
  const StatusIcon = status.icon;

  const completedTasks = phase.tasks?.filter(task => task.taskStatus === 'COMPLETED').length ?? 0;
  const totalTasks = phase.tasks?.length ?? 0;
  const phaseProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Chưa xác định";
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getDownloadUrl = (fileUrl: string, fileName?: string) =>
    buildDownloadUrl(fileUrl, fileName);

  const toggleTaskDocs = (taskId: string) => {
    setOpenTaskDocs(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const toggleTask = (taskId: string) => {
    setExpandedTasks(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <DialogTitle className="text-xl font-semibold">
                {/* Giai đoạn {phase.order}:  */}
                {phase.name}
              </DialogTitle>
              {/* <Badge className={status.className}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {status.label}
              </Badge> */}
            </div>
            {phase.description && (
              <p className="text-sm text-muted-foreground max-w-2xl">
                {phase.description}
              </p>
            )}
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)] pr-4">
          <div className="space-y-6">
            {/* Thông tin tổng quan */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Ngày bắt đầu</p>
                  <p className="text-sm font-semibold">{formatDate(phase.startDate)}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Ngày kết thúc</p>
                  <p className="text-sm font-semibold">{formatDate(phase.endDate)}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Tiến độ</p>
                  <p className="text-sm font-semibold">{Math.round(phaseProgress)}%</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Công việc</p>
                  <p className="text-sm font-semibold">{completedTasks}/{totalTasks}</p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            {/* <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Tiến độ hoàn thành</span>
                <span className="font-medium">{Math.round(phaseProgress)}%</span>
              </div>
              <Progress value={phaseProgress} className="h-2" />
            </div> */}

            {/* Cơ sở pháp lý */}
            {phase.legalBasis && (
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border-l-4 border-l-blue-500">
                <Scale className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Cơ sở pháp lý</p>
                  <p className="text-sm text-blue-700 mt-1">{phase.legalBasis}</p>
                </div>
              </div>
            )}

            {/* Tabs cho Tài liệu và Công việc */}
            <Tabs defaultValue="tasks" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="documents" className="flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  Tài liệu ({phase.documentProjectPhase?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="tasks" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Công việc ({completedTasks}/{totalTasks})
                </TabsTrigger>
              </TabsList>

              {/* Tab Tài liệu */}
              <TabsContent value="documents" className="space-y-4 mt-4">
                {phase.documentProjectPhase && phase.documentProjectPhase.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {phase.documentProjectPhase.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate" title={doc.name}>
                              {doc.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {doc.uploadedBy} • {new Date(doc.uploadedAt).toLocaleDateString('vi-VN')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <a
                              href={getDownloadUrl(doc.url, doc.name)}
                              download={doc.name}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Tải xuống
                            </a>
                          </Button>
                          {onViewFile && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onViewFile(doc)}
                            >
                              Xem
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Folder className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Chưa có tài liệu nào trong giai đoạn này</p>
                  </div>
                )}
              </TabsContent>

              {/* Tab Công việc */}
              <TabsContent value="tasks" className="space-y-4 mt-4">
                {phase.tasks && phase.tasks.length > 0 ? (
                  <div className="space-y-3">
                    {phase.tasks.map((task) => {
                      const taskStatus = taskStatusConfig[task.taskStatus ?? "NOT_STARTED"];
                      const TaskIcon = taskStatus.icon;
                      const hasDocuments = task.documentsTask && task.documentsTask.length > 0;
                      const hasChecklist = task.documentChecklist && task.documentChecklist.length > 0;
                      const isExpanded = expandedTasks.includes(task.id);
                      
                      let calculatedProgress = task.progress || 0;
                      if (hasChecklist) {
                        const total = task.documentChecklist.length;
                        const completed = task.documentChecklist.filter(item => item.isCompleted).length;
                        calculatedProgress = Math.round((completed / total) * 100);
                      }

                      return (
                        <div key={task.id} className="border rounded-lg overflow-hidden">
                          {/* Task Header */}
                          <div className="p-4 hover:bg-muted/30 transition-colors">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3 flex-1">
                                {/* <TaskIcon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${taskStatus.className.replace('bg-', 'text-')}`} /> */}
                                <div className="flex-1 space-y-2">
                                  <div className="flex items-center gap-3">
                                    <h4 className="font-semibold text-base">{task.name}</h4>
                                    {/* <Badge variant="outline" className={taskStatus.className}>
                                      {taskStatus.label}
                                    </Badge> */}
                                  </div>
                                  
                                  {task.description && (
                                    <p className="text-sm text-muted-foreground">{task.description}</p>
                                  )}
                                  
                                  {/* Task meta info */}
                                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                    {/* {task.assignee && (
                                      <div className="flex items-center gap-1">
                                        <User className="w-3 h-3" />
                                        <span>{task.assignee}</span>
                                      </div>
                                    )} */}
                                    {/* {task.startDate && (
                                      <div className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        <span>{formatDate(task.startDate)} - {formatDate(task.endDate)}</span>
                                      </div>
                                    )} */}
                                    {/* <div className="flex items-center gap-1">
                                      <Target className="w-3 h-3" />
                                      <span>{calculatedProgress}%</span>
                                    </div> */}
                                  </div>
                                  
                                  {/* Progress bar */}
                                  {/* <Progress value={calculatedProgress} className="h-1.5" /> */}
                                </div>
                              </div>
                              
                              {/* Expand button */}
                              {(hasDocuments || hasChecklist || task.legalBasis) && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => toggleTask(task.id)}
                                >
                                  <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Expanded content */}
                          {isExpanded && (hasDocuments || hasChecklist || task.legalBasis) && (
                            <div className="border-t bg-muted/20 p-4 space-y-4">
                              {/* Legal basis */}
                              {task.legalBasis && (
                                <div className="flex items-start gap-2">
                                  <Scale className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <p className="text-xs font-medium text-blue-900 uppercase tracking-wide">Cơ sở pháp lý</p>
                                    <p className="text-sm text-blue-700">{task.legalBasis}</p>
                                  </div>
                                </div>
                              )}

                              {/* Documents */}
                              {hasDocuments && (
                                <Collapsible open={openTaskDocs.includes(task.id)} onOpenChange={() => toggleTaskDocs(task.id)}>
                                  <CollapsibleTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 -ml-2">
                                      <Paperclip className="w-4 h-4 mr-2" />
                                      <span>Tài liệu đính kèm ({task.documentsTask?.length})</span>
                                      <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${openTaskDocs.includes(task.id) ? 'rotate-180' : ''}`} />
                                    </Button>
                                  </CollapsibleTrigger>
                                  <CollapsibleContent className="space-y-2 pt-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-6">
                                      {task.documentsTask?.map(doc => (
                                        <a 
                                          key={doc.id}
                                          href={getDownloadUrl(doc.url, doc.name)}
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className="flex items-center gap-2 p-2 text-xs border rounded hover:bg-muted/50 transition-colors"
                                        >
                                          <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                                          <span className="truncate">{doc.name}</span>
                                        </a>
                                      ))}
                                    </div>
                                  </CollapsibleContent>
                                </Collapsible>
                              )}

                              {/* Document checklist */}
                              {hasChecklist && (
                                <div className="space-y-3">
                                  <h6 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                    Danh sách tài liệu pháp quy
                                  </h6>
                                  <div className="space-y-2">
                                    {task.documentChecklist?.map((item, index) => {
                                      const linkedDocs = item.linkedDocumentIds && item.linkedDocumentIds.length > 0
                                        ? task.documentsTask?.filter(doc =>
                                            item.linkedDocumentIds.includes(String(doc.id))
                                          )
                                        : [];

                                      return (
                                        <div key={index} className="flex items-start gap-3 p-2 border rounded bg-card">
                                          <Checkbox 
                                            checked={item.isCompleted} 
                                            disabled 
                                            className="mt-0.5"
                                          />
                                          <div className="flex-1 space-y-1">
                                            <p className={`text-sm ${item.isCompleted ? "text-muted-foreground line-through" : ""}`}>
                                              {item.name}
                                            </p>
                                            {linkedDocs.length > 0 && (
                                              <div className="flex flex-wrap gap-2">
                                                {linkedDocs.map((linkedDoc) => (
                                                  <Button
                                                    key={linkedDoc.id}
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-6 px-2 text-xs"
                                                    onClick={() => onViewFile && onViewFile(linkedDoc)}
                                                  >
                                                    <LinkIcon className="w-3 h-3 mr-1" />
                                                    {linkedDoc.name}
                                                  </Button>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Chưa có công việc nào trong giai đoạn này</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}