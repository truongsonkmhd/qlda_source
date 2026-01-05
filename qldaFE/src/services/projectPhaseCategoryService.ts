// src/services/projectService.ts

import apiService from '@/apis/apiService';
import { Project, ProjectPayload, ProjectPhase, ProjectPhaseCategory } from '@/types/project';

const PROJECT_PHASE_ENDPOINT = '/project-phase-category/getAll';
const PROJECT_PHASE_ENDPOINT_UPDATE = '/project-phase-category/update';
const PROJECT_PHASE_ENDPOINT_CREATE = '/project-phase-category/add';
const PROJECT_PHASE_ENDPOINT_DELETE = '/project-phase-category/delete';
const projectPhaseCategoryService = {
  /**
   * Lấy danh sách tất cả các dự án.
   */
  getAll: (): Promise<ProjectPhaseCategory[]> => {
    return apiService.get<ProjectPhaseCategory[]>(PROJECT_PHASE_ENDPOINT);
  },

  /**
   * Lấy chi tiết một dự án bằng ID.
   */
  getById: (id: string): Promise<ProjectPhaseCategory> => {
    return apiService.get<ProjectPhaseCategory>(`${PROJECT_PHASE_ENDPOINT}/${id}`);
  },

  /**
   * Tạo một dự án mới.
   * @param payload Dữ liệu của dự án mới
   */
  create: (payload: ProjectPhaseCategory): Promise<ProjectPhaseCategory> => {
    return apiService.post<ProjectPhaseCategory>(PROJECT_PHASE_ENDPOINT_CREATE, payload);
  },

  /**
   * Cập nhật một dự án đã có.
   * @param id ID của dự án cần cập nhật
   * @param payload Dữ liệu cần cập nhật
   */
  update: (id: string, payload: Partial<ProjectPhaseCategory>): Promise<ProjectPhaseCategory> => {
    return apiService.put<ProjectPhaseCategory>(`${PROJECT_PHASE_ENDPOINT_UPDATE}/${id}`, payload);
  },

  /**
   * Xóa một dự án.
   * @param id ID của dự án cần xóa
   */
  delete: (id: string): Promise<void> => {
    return apiService.delete<void>(`${PROJECT_PHASE_ENDPOINT_DELETE}/${id}`);
  },
};

export default projectPhaseCategoryService; 