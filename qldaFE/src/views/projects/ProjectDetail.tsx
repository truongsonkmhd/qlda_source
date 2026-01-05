import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

import {
  CalendarDays,
  Users,
  DollarSign,
  MapPin,
  Edit,
  Copy,
  CheckCircle,
  FileText,
  User,
  Plus,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { BaseDocument, DocumentFolder, Project, toFileExt } from "@/types/project";
import { ProjectPhaseCard } from "./ProjectPhaseCard";
import { ProjectTaskList } from "./ProjectTaskList";
import { DisbursementPlanOnlyProject } from "@/types/disbursement";
import { calcDisbursement } from "@/utils/calcDisbursement";
import { formatMoney } from "@/utils/formatMoney";
import { useDisbursementRequests } from "@/hooks/disbursement/useDisbursementRequests";
import { useDisbursementPlanOnlyProject } from "@/hooks/disbursement/useDisbursementPlanOnlyPoject";
import { useProjects } from "@/hooks/project/useProjects";
import { normalizePeriod } from "@/utils/period";
import { projectStatusConfig } from "@/config/projectStatusConfig";
import FileViewerDialog from "@/components/file-viewer/FileViewerDialog";
import DifficultyTable from "./tabs/DifficultyTable";
import DisbursementTabContent from "./tabs/DisbursementTabContent";
import { Input } from "antd";
import folderIcon from "@/assets/img/ic_folder.png";
import { buildDownloadUrl } from "@/helpers/buildDownloadUrl";
import SafeHtmlRenderer from "@/components/shared/SafeHtmlRenderer";

interface ProjectDetailProps {
  initialTab?: string;
  onTabChange?: (tab: string) => void;
  project: Project;
  onEdit?: (project: Project) => void;
  onCopy?: (project: Project) => void;
}

export function makePlanFromRequests(projectId: string, periods: string[]): DisbursementPlanOnlyProject {
  return {
    id: Math.random().toString(36).slice(2),
    projectId,
    items: periods.sort().map((p, idx) => ({
      id: `pl-${idx + 1}`,
      period: normalizePeriod(p),
      plannedAmount: 0,
    })),
  };
}

export function ProjectDetail({ project, onEdit, onCopy, initialTab = "overview", onTabChange }: ProjectDetailProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const status = projectStatusConfig[project.status as keyof typeof projectStatusConfig];
  const StatusIcon = status.icon;
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [expandedFolders, setExpandedFolders] = useState<string[]>([]);

  const documents = project.documentFolder ?? [];

  const {
    requests,
    update: updateRequest,
    remove: removeRequest,
    isLoading: isRequestsLoading,
  } = useDisbursementRequests();
  const {
    plans,
    add: addPlanOnlyProject,
    update: updatePlanOnlyProject,
    isLoading: isPlansLoading,
  } = useDisbursementPlanOnlyProject();

  const {
    isLoading: isProjectsLoading,
  } = useProjects();

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => r.projectId === project.id);
  }, [requests, project.id]);

  const actualByPeriod = useMemo(() => {
    const map: Record<string, number> = {};
    filteredRequests
      .forEach((r) => {
        const totals = calcDisbursement(r.items, r.advanceDeduction);
        map[r.period] = (map[r.period] || 0) + totals.payable * (r.completionPct / 100);
      });
    return map;
  }, [filteredRequests]);

  const requestPeriods = useMemo(() => {
    const set = new Set<string>();
    requests.forEach((r) => set.add(normalizePeriod(r.period)));
    return Array.from(set);
  }, [requests]);

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => p.projectId === project.id);
  }, [plans, project.id]);

  const effectivePlan = useMemo(() => {
    if (!project?.id) {
      console.warn("Project ID is missing or invalid:", project);
      return null;
    }

    const planFromDb = filteredPlans.length > 0 ? filteredPlans[0] : null;
    if (planFromDb) {
      return {
        ...planFromDb,
        items: planFromDb.items.map((item) => ({
          ...item,
          period: normalizePeriod(item.period),
        })),
      };
    }

    if (requestPeriods.length > 0) {
      return makePlanFromRequests(project.id, requestPeriods);
    }

  }, [filteredPlans, project.id, requestPeriods]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const completedPhases = project.phases?.filter((phase) => phase.status === "COMPLETED").length || 0;
  const totalPhases = project.phases?.length || 0;
  const phaseProgress = totalPhases > 0 ? (completedPhases / totalPhases) * 100 : 0;

  const LoadingSpinner = () => (
    <Card>
      <CardContent className="p-8 text-center">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p>Đang tải dữ liệu...</p>
        </div>
      </CardContent>
    </Card>
  );

  const allTasks = useMemo(() => {
    return project.phases?.flatMap(phase => phase.tasks || []) || [];
  }, [project.phases]);


  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) =>
      prev.includes(folderId)
        ? prev.filter((id) => id !== folderId)
        : [...prev, folderId]
    );
  };

  const removeFolderById = (
    folders: DocumentFolder[],
    targetId: string
  ): DocumentFolder[] => {
    return folders
      .filter((f) => f.id !== targetId)
      .map((f) => ({
        ...f,
        subfolders: removeFolderById(f.subfolders, targetId),
      }));
  };

  const updateFolderWithFiles = (
    folders: DocumentFolder[],
    folderId: string,
    newFiles: BaseDocument[]
  ): DocumentFolder[] => {
    let changed = false;
    const next = folders.map((folder) => {
      if (folder.id === folderId) {
        changed = true;
        return { ...folder, files: [...folder.files, ...newFiles] };
      }
      const updatedSubs = updateFolderWithFiles(
        folder.subfolders,
        folderId,
        newFiles
      );
      if (updatedSubs !== folder.subfolders) {
        changed = true;
        return { ...folder, subfolders: updatedSubs };
      }
      return folder;
    });
    return changed ? next : folders;
  };
  const getDownloadUrl = (fileUrl: string, fileName?: string) =>
    buildDownloadUrl(fileUrl, fileName);

  const renderFolderTree = (
    folders: DocumentFolder[],
    parentId: string | null = null
  ) => {
    return folders.map((folder) => {
      const isExpanded = expandedFolders.includes(folder.id);

      return (
        <div key={folder.id} className="ml-4">
          <div className="flex items-center gap-2 mb-2">
            <button
              type="button"
              className="flex items-center gap-1"
              onClick={() => toggleFolder(folder.id)}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              <img src={folderIcon} alt="" className="w-6 h-6" />

              <span className="font-medium">{folder.name}</span>
            </button>
          </div>

          {isExpanded && (
            <>
              {folder.files.length > 0 && (
                <div className="ml-6 space-y-2">
                  {folder.files.map((file) => (
                    <div key={file.id} className="flex items-center gap-2">
                      <a
                        href={getDownloadUrl(file.url, file.name)}
                        download={file.name}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {file.name}
                      </a>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setCurrentFile({
                            id: file.id,
                            url: file.url,
                            name: file.name,
                            type: file.type,
                          });
                          setIsViewerOpen(true);
                        }}
                      >
                        Xem
                      </Button>

                    </div>
                  ))}
                </div>
              )}

              {folder.subfolders.length > 0 &&
                renderFolderTree(folder.subfolders, folder.id)}
            </>
          )}
        </div>
      );
    });
  };


  useEffect(() => {
    if (onTabChange) {
      onTabChange(activeTab);
    }
  }, [activeTab, onTabChange]);

  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<{
    id: string | number;
    url: string;
    name: string;
    type: string;
    description?: string;
  } | null>(null);

  return (
    <div className="space-y-6">
      {/* Header: stack trên mobile, hàng ngang từ sm */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-2 sm:max-w-3xl">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-foreground break-words">{project.name}</h1>
            <Badge className={status.className}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </Badge>
          </div>
          {/* <p className="text-muted-foreground">{project.description}</p> */}
          {project.description && (
            <div className="mt-4 text-xs sm:text-sm text-muted-foreground line-clamp-3 sm:line-clamp-2 break-words [&_img]:hidden"> 
              <SafeHtmlRenderer htmlContent={project.description} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onEdit && (
            <Button variant="outline" onClick={() => onEdit(project)}>
              <Edit className="w-4 h-4 mr-2" />
              <span className=" xs:inline">Chỉnh Sửa</span>
            </Button>

          )}
          {onCopy && (
            <Button variant="outline" onClick={() => onCopy(project)}>
              <Copy className="w-4 h-4 mr-2" />
              <span className="hidden xs:inline">Sao Chép</span>
            </Button>
          )}

        </div>
      </div>

      {/* Stats grid đã OK cho mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckCircle className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tiến Độ Tổng</p>
                <p className="text-2xl font-bold">{project.progress}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CalendarDays className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Thời Hạn</p>
                <p className="text-lg font-semibold">{formatDate(project.endDate)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Nhóm</p>
                <p className="text-lg font-semibold">{project.teamSize} thành viên</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ngân Sách</p>
                <p className="text-lg font-semibold">{formatMoney(project.budget)} VNĐ</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: cuộn ngang trên mobile, 1 hàng cố định từ sm */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList
          className="
            flex w-full flex-nowrap overflow-x-auto gap-2 p-1
            sm:grid sm:grid-cols-6 sm:gap-0 sm:p-1
          "
        >
          <TabsTrigger className="shrink-0" value="overview">Tổng Quan</TabsTrigger>
          <TabsTrigger className="shrink-0" value="phases">Giai Đoạn</TabsTrigger>
          <TabsTrigger className="shrink-0" value="tasks">Công Việc</TabsTrigger>
          <TabsTrigger className="shrink-0" value="disbursement">Giải Ngân</TabsTrigger>

          <TabsTrigger className="shrink-0" value="problem">Vướng mắc</TabsTrigger>

          <TabsTrigger className="shrink-0" value="documents">Tài Liệu</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thông Tin Dự Án</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 1 cột trên mobile, 2 cột từ sm */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Ngày Bắt Đầu</p>
                      <p className="font-medium">{formatDate(project.startDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Ngày Kết Thúc</p>
                      <p className="font-medium">{formatDate(project.endDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Quản Lý Dự Án</p>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <p className="font-medium break-words">{project.userManager?.fullName || project.manager || "Chưa có"}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Địa Điểm</p>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <p className="font-medium break-words">{project.location || "Chưa xác định"}</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Mô Tả Chi Tiết</p>
                    {project.description && (
                      <div className="mt-4">
                        <SafeHtmlRenderer htmlContent={project.description} />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tiến Độ Thực Hiện</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Tiến Độ Tổng Thể</span>
                      <span className="font-medium">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-3" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Giai Đoạn Hoàn Thành</span>
                      <span className="font-medium">{completedPhases}/{totalPhases}</span>
                    </div>
                    <Progress value={phaseProgress} className="h-3" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thống Kê Nhanh</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Tổng Giai Đoạn</span>
                    <span className="font-medium">{totalPhases}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Đã Hoàn Thành</span>
                    <span className="font-medium text-green-600">{completedPhases}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Đang Thực Hiện</span>
                    <span className="font-medium text-blue-600">
                      {project.phases?.filter((p) => p.status === "IN_PROGRESS").length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Chưa Bắt Đầu</span>
                    <span className="font-medium text-gray-600">
                      {project.phases?.filter((p) => p.status === "NOT_STARTED").length || 0}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phases" className="space-y-4">
          <div className="grid gap-4">
            {project.phases?.map((phase) => (
              <ProjectPhaseCard
                key={phase.id}
                phase={phase}
                onViewFile={(file) => {
                  setCurrentFile(file);
                  setIsViewerOpen(true);
                }}
              />
            ))}
            {!project.phases?.length && (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Chưa có giai đoạn nào được thiết lập</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          {allTasks.length > 0 ? (
            <div className="overflow-x-auto">
              <ProjectTaskList tasks={allTasks} />
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Dự án này chưa có công việc nào được tạo.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="problem" className="space-y-4">

          <DifficultyTable projectId={project.id} />
        </TabsContent>

        <TabsContent value="disbursement">
          <DisbursementTabContent
            project={project}
            effectivePlan={effectivePlan}
            actualByPeriod={actualByPeriod}
            filteredRequests={filteredRequests}
            updateRequest={updateRequest}
            removeRequest={removeRequest}
            addPlanOnlyProject={addPlanOnlyProject}
            updatePlanOnlyProject={updatePlanOnlyProject}
            filteredPlans={filteredPlans}
            isRequestsLoading={isRequestsLoading}
            isPlansLoading={isPlansLoading}
            isProjectsLoading={isProjectsLoading}
            LoadingSpinner={LoadingSpinner}
          />
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Quản lý tài liệu dự án
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">

              </div>
              {documents.length > 0 ? (
                <div>{renderFolderTree(documents)}</div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Chưa có thư mục hay tài liệu nào.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <FileViewerDialog
        open={isViewerOpen}
        onOpenChange={setIsViewerOpen}
        file={currentFile}
      />

      <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm Thư Mục</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="folderName">Tên Thư Mục *</Label>
              <Input
                id="folderName"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Nhập tên thư mục"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFolderDialogOpen(false)}
            >
              Hủy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
