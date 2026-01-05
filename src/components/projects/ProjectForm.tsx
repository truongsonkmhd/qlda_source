import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  CalendarIcon, 
  Save, 
  X, 
  Plus, 
  Trash2,
  FileText,
  Building,
  MapPin,
  Users,
  DollarSign
} from "lucide-react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { Project, ProjectTemplate } from "@/types/project"
import { projectTemplates } from "@/data/projectTemplates"

interface ProjectFormProps {
  project?: Project
  onSave: (project: Omit<Project, 'id'> | Project) => void
  onCancel: () => void
  mode: 'create' | 'edit' | 'copy'
}

export function ProjectForm({ project, onSave, onCancel, mode }: ProjectFormProps) {
  const [activeTab, setActiveTab] = useState("basic")
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null)
  const [formData, setFormData] = useState<Partial<Project>>({
    name: "",
    description: "",
    status: "planning",
    progress: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    teamSize: 1,
    budget: 0,
    manager: "",
    location: "",
    category: "",
    phases: [],
    tasks: []
  })

  useEffect(() => {
    if (project && (mode === 'edit' || mode === 'copy')) {
      setFormData({
        ...project,
        ...(mode === 'copy' && { 
          name: `${project.name} (Bản sao)`,
          status: 'planning',
          progress: 0
        })
      })
    }
  }, [project, mode])

  const handleInputChange = (field: keyof Project, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleTemplateSelect = (template: ProjectTemplate) => {
    setSelectedTemplate(template)
    
    // Generate phases with unique IDs
    const phases = template.phases.map((phase, index) => ({
      ...phase,
      id: `phase-${Date.now()}-${index}`,
      tasks: phase.tasks.map((task, taskIndex) => ({
        ...task,
        id: `task-${Date.now()}-${index}-${taskIndex}`,
        phaseId: `phase-${Date.now()}-${index}`
      }))
    }))

    // Generate tasks from all phases
    const tasks = phases.flatMap(phase => phase.tasks)

    setFormData(prev => ({
      ...prev,
      name: prev.name || template.name,
      category: template.category,
      phases,
      tasks
    }))
    
    setActiveTab("phases")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const projectData = {
      ...formData,
      id: mode === 'edit' ? project?.id : undefined,
      createdAt: mode === 'create' ? new Date().toISOString() : project?.createdAt,
      updatedAt: new Date().toISOString()
    } as Project

    onSave(projectData)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            {mode === 'create' && 'Tạo Dự Án Mới'}
            {mode === 'edit' && 'Chỉnh Sửa Dự Án'}
            {mode === 'copy' && 'Sao Chép Dự Án'}
          </h2>
          <p className="text-muted-foreground">
            {mode === 'create' && 'Tạo một dự án mới từ template hoặc tùy chỉnh'}
            {mode === 'edit' && 'Cập nhật thông tin dự án'}
            {mode === 'copy' && 'Tạo bản sao của dự án hiện có'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            Hủy
          </Button>
          <Button type="submit">
            <Save className="w-4 h-4 mr-2" />
            {mode === 'edit' ? 'Cập Nhật' : 'Tạo Dự Án'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="template">Template</TabsTrigger>
          <TabsTrigger value="basic">Thông Tin Cơ Bản</TabsTrigger>
          <TabsTrigger value="phases">Giai Đoạn</TabsTrigger>
          <TabsTrigger value="settings">Cài Đặt</TabsTrigger>
        </TabsList>

        {/* Template Selection */}
        <TabsContent value="template" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Chọn Template Dự Án
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                {projectTemplates.map((template) => (
                  <Card 
                    key={template.id} 
                    className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                      selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleTemplateSelect(template)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{template.name}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{template.description}</p>
                          <Badge variant="outline">{template.phases.length} giai đoạn</Badge>
                        </div>
                        <Building className="w-8 h-8 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <Separator />
              
              <div className="text-center">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setSelectedTemplate(null)
                    setFormData(prev => ({ ...prev, phases: [], tasks: [] }))
                    setActiveTab("basic")
                  }}
                >
                  Tạo Dự Án Trống
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Basic Information */}
        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Thông Tin Dự Án
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Tên Dự Án *</Label>
                  <Input
                    id="name"
                    value={formData.name || ""}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Nhập tên dự án"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Mô Tả</Label>
                  <Textarea
                    id="description"
                    value={formData.description || ""}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Mô tả chi tiết về dự án"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Địa Điểm</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="location"
                      value={formData.location || ""}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="Địa điểm thực hiện dự án"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Trạng Thái</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => handleInputChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planning">Lập Kế Hoạch</SelectItem>
                      <SelectItem value="active">Đang Hoạt Động</SelectItem>
                      <SelectItem value="on_hold">Tạm Dừng</SelectItem>
                      <SelectItem value="completed">Hoàn Thành</SelectItem>
                      <SelectItem value="cancelled">Đã Hủy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Chi Tiết Thực Hiện</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Ngày Bắt Đầu</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.startDate ? format(new Date(formData.startDate), "dd/MM/yyyy", { locale: vi }) : "Chọn ngày"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.startDate ? new Date(formData.startDate) : undefined}
                          onSelect={(date) => handleInputChange('startDate', date?.toISOString().split('T')[0])}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Ngày Kết Thúc</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.endDate ? format(new Date(formData.endDate), "dd/MM/yyyy", { locale: vi }) : "Chọn ngày"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.endDate ? new Date(formData.endDate) : undefined}
                          onSelect={(date) => handleInputChange('endDate', date?.toISOString().split('T')[0])}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manager">Quản Lý Dự Án</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="manager"
                      value={formData.manager || ""}
                      onChange={(e) => handleInputChange('manager', e.target.value)}
                      placeholder="Tên người quản lý dự án"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teamSize">Quy Mô Nhóm</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="teamSize"
                      type="number"
                      min="1"
                      value={formData.teamSize || 1}
                      onChange={(e) => handleInputChange('teamSize', parseInt(e.target.value))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Ngân Sách (VNĐ)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="budget"
                      type="number"
                      min="0"
                      value={formData.budget || 0}
                      onChange={(e) => handleInputChange('budget', parseInt(e.target.value))}
                      className="pl-10"
                    />
                  </div>
                  {formData.budget && formData.budget > 0 && (
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(formData.budget)} VNĐ
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Phases */}
        <TabsContent value="phases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Giai Đoạn Dự Án</CardTitle>
            </CardHeader>
            <CardContent>
              {formData.phases && formData.phases.length > 0 ? (
                <div className="space-y-4">
                  {formData.phases.map((phase, index) => (
                    <Card key={phase.id} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">Giai đoạn {phase.order}</Badge>
                              <h4 className="font-semibold">{phase.name}</h4>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{phase.description}</p>
                            {phase.legalBasis && (
                              <p className="text-xs text-blue-600">
                                Cơ sở pháp lý: {phase.legalBasis}
                              </p>
                            )}
                            <div className="mt-2">
                              <p className="text-sm font-medium">
                                Công việc: {phase.tasks.length} nhiệm vụ
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const newPhases = formData.phases?.filter((_, i) => i !== index)
                              const newTasks = formData.tasks?.filter(task => task.phaseId !== phase.id)
                              setFormData(prev => ({ 
                                ...prev, 
                                phases: newPhases,
                                tasks: newTasks
                              }))
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Chưa có giai đoạn nào được thiết lập
                  </p>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setActiveTab("template")}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Chọn Template
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cài Đặt Nâng Cao</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Danh Mục</Label>
                <Input
                  id="category"
                  value={formData.category || ""}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  placeholder="Danh mục dự án (VD: construction, infrastructure)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="progress">Tiến Độ Hiện Tại (%)</Label>
                <Input
                  id="progress"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.progress || 0}
                  onChange={(e) => handleInputChange('progress', parseInt(e.target.value))}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  )
}