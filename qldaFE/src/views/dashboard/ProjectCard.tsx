import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CalendarDays, Users } from "lucide-react"
import { Project } from "@/types/project"
import { formatMoney } from "@/utils/formatMoney"
import { projectStatusConfig } from "@/config/projectStatusConfig"

interface ProjectCardProps {
  project: Project
  onClick?: (project: Project) => void
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const status = projectStatusConfig[project.status]
  const StatusIcon = status.icon
  const hasUnprocessed = project.difficulties?.some((d) => !d.isProcessed) ?? false

  return (
    <Card
      className={`hover:shadow-construction transition-shadow cursor-pointer ${hasUnprocessed ? "border border-red-500" : ""
        }`}
      onClick={() => onClick?.(project)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold text-foreground line-clamp-2">
            {project.name}
          </CardTitle>
          <Badge className={status.className}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {status.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {project.description}
        </p>

        {hasUnprocessed && (
          <p className="text-sm font-medium text-red-600 border border-red-500 rounded-md p-2">
            ⚠️ Còn vướng mắc chưa xử lý
          </p>
        )}

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tiến Độ</span>
            <span className="font-medium text-foreground">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="w-4 h-4" />
            <span>{new Date(project.endDate).toLocaleDateString("vi-VN")}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{project.teamSize} thành viên</span>
          </div>
        </div>

        <div className="pt-2 border-t border-border">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Ngân Sách</span>
            <span className="font-medium text-foreground">
              {formatMoney(project.budget)} VNĐ
            </span>
          </div>
          <div className="flex justify-between items-center text-sm mt-1">
            <span className="text-muted-foreground">Quản Lý</span>
            <span className="text-foreground">{project.userManager?.fullName || project.manager || "Chưa có"}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
