export interface Project {
  id: string
  name: string
  description: string
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled'
  progress: number
  startDate: string
  endDate: string
  teamSize: number
  budget: number
  manager: string
  category?: string
  location?: string
  phases?: ProjectPhase[]
  tasks?: ProjectTask[]
  createdAt?: string
  updatedAt?: string
}

export interface ProjectPhase {
  id: string
  name: string
  description: string
  order: number
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked'
  startDate?: string
  endDate?: string
  tasks: ProjectTask[]
  legalBasis?: string
}

export interface ProjectTask {
  id: string
  phaseId: string
  name: string
  description: string
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked'
  priority: 'low' | 'medium' | 'high' | 'critical'
  assignee?: string
  startDate?: string
  endDate?: string
  progress: number
  dependencies?: string[]
  documents?: TaskDocument[]
  legalBasis?: string
}

export interface TaskDocument {
  id: string
  name: string
  type: 'report' | 'approval' | 'design' | 'contract' | 'certificate' | 'other'
  url?: string
  uploadedAt: string
  uploadedBy: string
}

export interface ProjectTemplate {
  id: string
  name: string
  description: string
  category: string
  phases: Omit<ProjectPhase, 'id'>[]
}