import { Project } from "@/types/project";
import { projectStatusConfig } from "@/config/projectStatusConfig";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Copy,
  Trash2,
  CalendarDays,
  Users,
  AlertTriangle,
} from "lucide-react";
import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer";

interface ProjectCardProps {
  project: Project;
  onView: (p: Project) => void;
  onEdit?: (project: Project) => void;
  onCopy?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

export function ProjectCard({
  project,
  onView,
  onEdit,
  onCopy,
  onDelete,
}: ProjectCardProps) {
  const status = projectStatusConfig[project.status];
  const StatusIcon = status.icon;

  const hasUnprocessed =
    project.difficulties?.some((d) => !d.isProcessed) ?? false;


  return (
    <Card
      className={`hover:shadow-construction transition-shadow cursor-pointer ${hasUnprocessed ? "border border-red-500" : ""
        }`}
      onClick={() => onView(project)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg font-semibold text-foreground line-clamp-2 break-words">
              {project.name}
            </CardTitle>
            {project.location && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 truncate">
                {"Địa điểm: " + project.location}
              </p>
            )}

            <p className="text-xs sm:text-sm mt-1 truncate">
              <span className="text-muted-foreground">Hình thức thầu: </span>
              {project.contractorType ? (
                <span className="text-foreground font-medium">{project.contractorType}</span>
              ) : (
                <span className="text-muted-foreground italic">Chưa có</span>
              )}
            </p>

            {hasUnprocessed && (
              <div className="mt-2 flex items-center gap-1 text-red-600 text-xs sm:text-sm font-medium">
                <p className="text-sm font-medium text-red-600 border border-red-500 rounded-md p-2">
                  ⚠️ Còn vướng mắc chưa xử lý
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Badge
              className={`px-2 py-0.5 text-[10px] sm:text-xs ${status.className}`}
            >
              <StatusIcon className="w-3 h-3 mr-1 hidden sm:inline" />
              {status.label}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Mở menu"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onView(project);
                  }}
                >
                  <Eye className="w-4 h-4 mr-2" /> Xem Chi Tiết
                </DropdownMenuItem>
                {onEdit && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(project);
                    }}
                  >
                    <Edit className="w-4 h-4 mr-2" /> Chỉnh Sửa
                  </DropdownMenuItem>
                )}
                {onCopy && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopy(project);
                    }}
                  >
                    <Copy className="w-4 h-4 mr-2" /> Sao Chép
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(project);
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Xóa
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {project.description && (
          <div className="text-xs sm:text-sm text-muted-foreground line-clamp-3 sm:line-clamp-2 break-words [&_img]:hidden">
            <SafeHtmlRenderer htmlContent={project.description} />
          </div>
        )}

        <div className="space-y-2">
          <div className="flex justify-between text-xs sm:text-sm">
            <span className="text-muted-foreground">Tiến Độ</span>
            <span className="font-medium text-foreground">
              {project.progress}%
            </span>
          </div>
          <Progress value={project.progress} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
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
          <div className="flex justify-between items-center text-xs sm:text-sm">
            <span className="text-muted-foreground">Ngân Sách</span>
            <span className="font-medium text-foreground">
              {project.budget.toLocaleString("vi-VN")} VNĐ
            </span>
          </div>
          <div className="flex justify-between items-center text-xs sm:text-sm mt-1">
            <span className="text-muted-foreground">Quản Lý</span>
            <span className="text-foreground truncate max-w-[55%] sm:max-w-none">
              {project.userManager?.fullName || project.manager || "Chưa có"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
