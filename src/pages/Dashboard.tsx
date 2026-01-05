import { DashboardStats } from "@/components/dashboard/DashboardStats"
import { ProjectCard } from "@/components/dashboard/ProjectCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, TrendingUp } from "lucide-react"
import { useState } from "react"
import { Project } from "@/types/project"
import { ProjectDetail } from "@/components/projects/ProjectDetail"
import { ProjectForm } from "@/components/projects/ProjectForm"

// Mock data - in real app this would come from Supabase
const mockStats = {
  totalProjects: 24,
  activeProjects: 8,
  completedProjects: 12,
  delayedProjects: 3,
  teamMembers: 45,
  avgProgress: 67
}

const mockProjects: Project[] = [
  {
    id: "1",
    name: "Khu Phức Hợp Văn Phòng Trung Tâm",
    description: "Tòa nhà văn phòng hiện đại 15 tầng với các tính năng thiết kế bền vững và tích hợp công nghệ thông minh.",
    status: "active" as const,
    progress: 67,
    startDate: "2024-01-15",
    endDate: "2024-12-15",
    teamSize: 12,
    budget: 2500000,
    manager: "Nguyễn Thị Minh",
    location: "Hà Nội",
    category: "construction",
    phases: [
      {
        id: "phase-1",
        name: "GIAI ĐOẠN CHUẨN BỊ ĐẦU TƯ",
        description: "Áp dụng Nghị định 15/2021/NĐ-CP, Luật Xây dựng 2014",
        order: 1,
        status: "completed",
        startDate: "2024-01-15",
        endDate: "2024-03-15",
        tasks: [
          {
            id: "task-1-1",
            phaseId: "phase-1",
            name: "Lập Báo cáo nghiên cứu tiền khả thi",
            description: "Đánh giá sơ bộ tính khả thi về kỹ thuật, tài chính, môi trường.",
            status: "completed",
            priority: "high",
            progress: 100,
            legalBasis: "Điều 7 Luật Xây dựng",
            documents: []
          },
          {
            id: "task-1-2",
            phaseId: "phase-1",
            name: "Phê duyệt chủ trương đầu tư",
            description: "Cơ quan có thẩm quyền (UBND cấp tỉnh/Bộ) phê duyệt.",
            status: "completed",
            priority: "critical",
            progress: 100,
            legalBasis: "Điều 18 Nghị định 15/2021",
            documents: []
          }
        ],
        legalBasis: "Nghị định 15/2021/NĐ-CP, Luật Xây dựng 2014"
      },
      {
        id: "phase-2",
        name: "GIAI ĐOẠN THIẾT KẾ & PHÊ DUYỆT DỰ ÁN",
        description: "Áp dụng Nghị định 06/2021/NĐ-CP, Thông tư 09/2021/TT-BXD",
        order: 2,
        status: "in_progress",
        startDate: "2024-03-16",
        endDate: "2024-06-15",
        tasks: [
          {
            id: "task-2-1",
            phaseId: "phase-2",
            name: "Thiết kế cơ sở",
            description: "Đảm bảo tuân thủ quy chuẩn QCVN.",
            status: "in_progress",
            priority: "high",
            progress: 75,
            legalBasis: "Phụ lục I Nghị định 06/2021",
            documents: []
          }
        ],
        legalBasis: "Nghị định 06/2021/NĐ-CP, Thông tư 09/2021/TT-BXD"
      }
    ],
    tasks: []
  },
  {
    id: "2", 
    name: "Cải Tạo Cầu Bến Cảng",
    description: "Cải tạo cấu trúc hoàn toàn và hiện đại hóa cây cầu lịch sử bao gồm gia cố chống động đất.",
    status: "planning" as const,
    progress: 23,
    startDate: "2024-03-01",
    endDate: "2025-06-30",
    teamSize: 8,
    budget: 1200000,
    manager: "Trần Văn Hòa",
    location: "Hồ Chí Minh",
    category: "infrastructure",
    phases: [],
    tasks: []
  },
  {
    id: "3",
    name: "Nhà Máy Năng Lượng Xanh",
    description: "Cơ sở năng lượng lai giữa mặt trời và gió với hệ thống lưu trữ pin để sản xuất điện bền vững.",
    status: "active" as const,
    progress: 89,
    startDate: "2023-09-01",
    endDate: "2024-04-30",
    teamSize: 15,
    budget: 5500000,
    manager: "Lê Thị Lan",
    location: "Đà Nẵng",
    category: "energy",
    phases: [],
    tasks: []
  },
  {
    id: "4",
    name: "Mở Rộng Ga Tàu Điện Ngầm",
    description: "Mở rộng ga tàu điện ngầm dưới lòng đất với các tính năng tiếp cận hiện đại và cải thiện luồng hành khách.",
    status: "on_hold" as const,
    progress: 45,
    startDate: "2024-02-01",
    endDate: "2024-11-30",
    teamSize: 6,
    budget: 890000,
    manager: "Phạm Minh Tuấn",
    location: "Hà Nội",
    category: "transportation",
    phases: [],
    tasks: []
  }
]

export default function Dashboard() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [dialogMode, setDialogMode] = useState<'view' | 'create' | 'edit' | 'copy' | null>(null)

  const handleCreateProject = () => {
    setSelectedProject(null)
    setDialogMode('create')
  }

  const handleViewProject = (project: Project) => {
    setSelectedProject(project)
    setDialogMode('view')
  }

  const handleEditProject = (project: Project) => {
    setSelectedProject(project)
    setDialogMode('edit')
  }

  const handleCopyProject = (project: Project) => {
    setSelectedProject(project)
    setDialogMode('copy')
  }

  const handleDeleteProject = (project: Project) => {
    if (confirm(`Bạn có chắc chắn muốn xóa dự án "${project.name}"?`)) {
      // In a real app, this would update the state or call an API
      console.log('Delete project:', project.id)
    }
  }

  const handleSaveProject = (projectData: Omit<Project, 'id'> | Project) => {
    // In a real app, this would save to database
    console.log('Save project:', projectData)
    setDialogMode(null)
    setSelectedProject(null)
  }

  const handleCloseDialog = () => {
    setDialogMode(null)
    setSelectedProject(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Bảng Điều Khiển</h1>
          <p className="text-muted-foreground mt-1">
            Chào mừng bạn trở lại! Đây là những gì đang diễn ra với các dự án của bạn.
          </p>
        </div>
        <Button variant="construction" size="lg" onClick={handleCreateProject}>
          <Plus className="w-4 h-4 mr-2" />
          Dự Án Mới
        </Button>
      </div>

      {/* Stats Overview */}
      <DashboardStats stats={mockStats} />

      {/* Recent Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Dự Án Đang Hoạt Động
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockProjects.map((project) => (
                  <ProjectCard 
                    key={project.id} 
                    project={project} 
                    onClick={handleViewProject}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Hành Động Nhanh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={handleCreateProject}>
                <Plus className="w-4 h-4 mr-2" />
                Tạo Dự Án Mới
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Plus className="w-4 h-4 mr-2" />
                Tải Lên Mẫu
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Plus className="w-4 h-4 mr-2" />
                Lên Lịch Họp
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Plus className="w-4 h-4 mr-2" />
                Tạo Báo Cáo
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hoạt Động Gần Đây</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium">Nguyễn Thị Minh</span> đã cập nhật tiến độ công việc
                  <div className="text-muted-foreground text-xs">2 giờ trước</div>
                </div>
                <div className="text-sm">
                  <span className="font-medium">Trần Văn Hòa</span> đã tải lên tài liệu mới
                  <div className="text-muted-foreground text-xs">4 giờ trước</div>
                </div>
                <div className="text-sm">
                  <span className="font-medium">Lê Thị Lan</span> đã hoàn thành mốc quan trọng
                  <div className="text-muted-foreground text-xs">1 ngày trước</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      <Dialog open={dialogMode === 'view'} onOpenChange={() => dialogMode === 'view' && handleCloseDialog()}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi Tiết Dự Án</DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <ProjectDetail
              project={selectedProject}
              onEdit={handleEditProject}
              onCopy={handleCopyProject}
              onClose={handleCloseDialog}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={dialogMode === 'create' || dialogMode === 'edit' || dialogMode === 'copy'} onOpenChange={() => (dialogMode === 'create' || dialogMode === 'edit' || dialogMode === 'copy') && handleCloseDialog()}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <ProjectForm
            project={selectedProject || undefined}
            mode={dialogMode as 'create' | 'edit' | 'copy'}
            onSave={handleSaveProject}
            onCancel={handleCloseDialog}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}