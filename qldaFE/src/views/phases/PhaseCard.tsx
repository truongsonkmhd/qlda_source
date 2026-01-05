import { ComponentType, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ChevronDown, ChevronRight, CheckCircle, Clock, AlertTriangle, Play,
  Calendar, Scale, Pencil, Trash2, Plus, FileText
} from "lucide-react";
import { ProjectPhaseCategory, ProjectTask } from "@/types/project"; // Cập nhật import
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { TaskDialog } from "../tasks/TaskDialog";
import { phaseStatusConfig } from "@/config/phaseStatusConfig";
import { taskStatusConfig } from "@/config/taskStatusConfig";

interface StatusConfig {
  label: string;
  className: string;
  icon: ComponentType<{ className?: string }>;
}

const defaultStatus: StatusConfig = {
  label: "Không xác định",
  className: "bg-gray-300 text-gray-700",
  icon: Clock,
};

interface ProjectPhaseCardProps {
  phase: ProjectPhaseCategory;
  onEdit: (phase: ProjectPhaseCategory) => void;
  onDelete: (id: string, name: string) => void;
  onStartPhase: (phaseId: string) => void;
  onCompletePhase: (phaseId: string) => void;
  // Cập nhật kiểu dữ liệu cho onAddTask
  onAddTask?: (phaseId: string, task: Partial<ProjectTask>) => void; 
}

export function ProjectPhaseCard({ 
  phase, 
  onEdit, 
  onDelete, 
  onStartPhase, 
  onCompletePhase,
  onAddTask
}: ProjectPhaseCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false); // Đổi tên state cho rõ ràng
  const status = phaseStatusConfig[phase.status] ?? defaultStatus;

  const completedTasks = phase.tasks?.filter(task => task.taskStatus === 'COMPLETED').length ?? 0;
  const totalTasks = phase.tasks?.length ?? 0;
  const phaseProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Chưa xác định";
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  // Xử lý thêm công việc mới từ TaskDialog
  const handleAddTask = (taskData: Partial<ProjectTask>) => {
    if (onAddTask) {
      onAddTask(phase.id, taskData);
    }
    setIsTaskDialogOpen(false); // Đóng dialog sau khi submit
  };
  
  // Kiểm tra phase hợp lệ trước khi render
  if (!phase) {
    console.error('Phase is undefined');
    return <div className="text-red-500">Lỗi: Giai đoạn không xác định</div>;
  }

  return (
    <>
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
                    {/* <span className="text-sm font-medium text-muted-foreground">
                      Giai đoạn {phase.order ?? 'N/A'}
                    </span> */}
                  </div>
                  <CardTitle className="text-lg">{phase.name ?? 'Không có tên'}</CardTitle>
                  {/* <Badge className={status.className}>
                    {(() => {
                      const StatusIcon = status.icon;
                      return <StatusIcon className="w-3 h-3 mr-1" />;
                    })()}
                    {status.label}
                  </Badge> */}
                </div>
                <div className="flex items-center gap-4">
                  {/* <div className="text-right">
                    <p className="text-sm text-muted-foreground">Tiến độ</p>
                    <p className="font-medium">{Math.round(phaseProgress)}%</p>
                  </div> 
                  <div className="w-24">
                    <Progress value={phaseProgress} className="h-2" />
                  </div>*/}
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => { e.stopPropagation(); onEdit(phase); }}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => { e.stopPropagation(); onDelete(phase.id, phase.name ?? ''); }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <p className="text-sm text-muted-foreground">{phase.description ?? 'Không có mô tả'}</p>
              {/* Thông tin giai đoạn */}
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
              {/* Công việc */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Công việc ({/*{completedTasks}/*/}{totalTasks})</h4>
                  <div className="flex gap-2">
                    {/* {phase.status === 'NOT_STARTED' && (
                      <Button size="sm" onClick={() => onStartPhase(phase.id)}>
                        <Play className="w-3 h-3 mr-1" />
                        Bắt Đầu
                      </Button>
                    )} */}
                    {phase.status === 'IN_PROGRESS' && (
                      <Button size="sm" variant="outline" onClick={() => onCompletePhase(phase.id)}>
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Hoàn Thành
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="default"
                      onClick={() => setIsTaskDialogOpen(true)}
                      disabled={phase.status === 'COMPLETED' || phase.status === 'BLOCKED'}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Thêm Công Việc
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  {phase.tasks?.map((task) => {
                    const taskStatus = taskStatusConfig[task.taskStatus] ?? defaultStatus;
                    const TaskIcon = taskStatus.icon;
                    return (
                      <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-3 flex-1">
                          <TaskIcon className="w-4 h-4 text-muted-foreground" />
                          <div className="flex-1">
                            <p className="font-medium text-sm">{task.name ?? 'Không có tên'}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1">{task.description ?? 'Không có mô tả'}</p>
                            {task.legalBasis && (
                              <p className="text-xs text-blue-600 mt-1">
                                <Scale className="w-3 h-3 inline mr-1" />
                                {task.legalBasis}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={taskStatus.className} variant="secondary">
                            {taskStatus.label}
                          </Badge>
                          {/* <div className="text-right">
                            <p className="text-xs text-muted-foreground">Tiến độ</p>
                            <p className="text-sm font-medium">{task.progress ?? 0}%</p>
                          </div> */}
                        </div>
                      </div>
                    );
                  })}
                  {(!phase.tasks || phase.tasks.length === 0) && (
                    <div className="text-center py-4 text-muted-foreground">
                      <FileText className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm">Chưa có công việc nào</p>
                    </div>
                  )}
                </div>
              </div>
              {/* Tài liệu */}
              {phase.documentProjectPhase?.length > 0 && (
                <div className="mt-4">
                  <h5 className="font-medium mb-2">Tài liệu ({phase.documentProjectPhase.length})</h5>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[60%]">Tên tài liệu</TableHead>
                        <TableHead>Người tải lên</TableHead>
                        <TableHead>Ngày tải</TableHead>
                        <TableHead className="text-right">Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {phase.documentProjectPhase.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-blue-600 hover:underline"
                            >
                              <FileText className="w-4 h-4" />
                              {doc.name ?? 'Không có tên'}
                            </a>
                          </TableCell>
                          <TableCell className="text-sm">{doc.uploadedBy ?? 'Không xác định'}</TableCell>
                          <TableCell className="text-sm">
                            {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString("vi-VN") : 'Chưa xác định'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end items-center">
                              <Button size="sm" variant="outline">
                                Xem
                              </Button>
                              <Button size="sm" variant="outline">
                                Xóa
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Thay thế Tas bằng TaskDialog */}
      <TaskDialog
        isStandalone={false}
        open={isTaskDialogOpen}
        onOpenChange={setIsTaskDialogOpen}
        editingTask={null} // Luôn là null vì đây là chức năng thêm mới
        onSubmit={handleAddTask}
        onReset={() => {
          // Không cần làm gì đặc biệt khi reset vì không có task nào đang được sửa ở đây
        }}
      />
    </>
  );
}