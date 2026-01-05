import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  Play,
  Calendar,
  User,
  FileText,
  Scale,
  Flag
} from "lucide-react"
import { ProjectTask } from "@/types/project"
import { taskStatusConfig } from "@/config/taskStatusConfig"
import { priorityConfig } from "@/config/priorityConfig"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer"

interface ProjectTaskListProps {
  tasks: ProjectTask[]
  onTaskUpdate?: (taskId: string, updates: Partial<ProjectTask>) => void
}

export function ProjectTaskList({ tasks, onTaskUpdate }: ProjectTaskListProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Chưa xác định"
    return new Date(dateString).toLocaleDateString('vi-VN')
  }

  const groupedTasks = tasks.reduce((acc, task) => {
    const status = task.taskStatus
    if (!acc[status]) {
      acc[status] = []
    }
    acc[status].push(task)
    return acc
  }, {} as Record<string, ProjectTask[]>)

  if (tasks.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Chưa có công việc nào được tạo</p>
        </CardContent>
      </Card>
    )
  }

  const getInitials = (name: string) => {
    const names = name.split(" ");
    if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  };

  return (
    <div className="space-y-6">
      {Object.entries(taskStatusConfig).map(([statusKey, statusInfo]) => {
        const statusTasks = groupedTasks[statusKey] || []
        if (statusTasks.length === 0) return null

        const StatusIcon = statusInfo.icon

        return (
          <Card key={statusKey}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <StatusIcon className="w-5 h-5" />
                {statusInfo.label} ({statusTasks.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {statusTasks.map((task) => {
                const priority = priorityConfig[task.priority]

                return (
                  <div key={task.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{task.name}</h4>
                          <Badge className={priority.className} variant="secondary">
                            <Flag className="w-3 h-3 mr-1" />
                            {priority.label}
                          </Badge>
                        </div>
                        {/* <p className="text-sm text-muted-foreground mb-2">{task.description}</p> */}
                        {task.description && (
                          <div className="text-sm text-muted-foreground mb-2">
                            <SafeHtmlRenderer htmlContent={task.description} />
                          </div>
                        )}


                        {task.legalBasis && (
                          <div className="flex items-center gap-1 text-xs text-blue-600 mb-2">
                            <Scale className="w-3 h-3" />
                            <span>{task.legalBasis}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {onTaskUpdate && task.taskStatus !== 'COMPLETED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onTaskUpdate(task.id, {
                              taskStatus: task.taskStatus === 'NOT_STARTED' ? 'IN_PROGRESS' : 'COMPLETED'
                            })}
                          >
                            {task.taskStatus === 'NOT_STARTED' ? (
                              <>
                                <Play className="w-3 h-3 mr-1" />
                                Bắt Đầu
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Hoàn Thành
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Tiến độ</span>
                        <span className="font-medium">{task.progress}%</span>
                      </div>
                      <Progress value={task.progress} className="h-2" />
                    </div>

                    {/* Task Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-muted-foreground">Bắt đầu</p>
                          <p className="font-medium">{formatDate(task.startDate)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-muted-foreground">Kết thúc</p>
                          <p className="font-medium">{formatDate(task.endDate)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-muted-foreground">Phụ trách</p>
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
                                  <AvatarFallback>
                                    +{task.assignUsers.length - 3}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                            </div>
                          ) : (
                            <span className="font-medium text-muted-foreground">
                              Chưa gán
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Dependencies */}
                    {task.dependencies && task.dependencies.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-muted-foreground mb-1">Phụ thuộc vào:</p>
                        <div className="flex flex-wrap gap-1">
                          {task.dependencies.map((depId) => (
                            <Badge key={depId} variant="outline" className="text-xs">
                              {depId}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Documents */}
                    {task.documentsTask && task.documentsTask.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-muted-foreground mb-1">Tài liệu ({task.documentsTask.length}):</p>
                        <div className="flex flex-wrap gap-1">
                          {task.documentsTask.map((doc) => (
                            <Badge key={doc.id} variant="outline" className="text-xs">
                              <FileText className="w-3 h-3 mr-1" />
                              {doc.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}