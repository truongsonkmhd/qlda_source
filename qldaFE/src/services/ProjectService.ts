import apiService from "@/apis/apiService";
import { Project, ProjectPayload, Difficulty } from "@/types/project";
import { AxiosResponse } from "axios";

const PROJECT_ENDPOINT = "/projects/getAll";
const PROJECT_ENDPOINT_UPDATE = "/projects/update";
const PROJECT_ENDPOINT_CREATE = "/projects/add";
const PROJECT_ENDPOINT_DELETE = "/projects/delete";
const PROJECT_ENDPOINT_EXPORT = "/projects/export-dashboard";
const PROJECT_ENDPOINT_EXPORT_DIFFFICULYTIES = "/projects/export-difficulties";
const PROJECT_ENDPOINT_EXPORT_DISBURSEMENT = "/projects/export-disbursement";

const projectService = {
  getAll: (): Promise<Project[]> => apiService.get<Project[]>(PROJECT_ENDPOINT),

  getById: (id: string): Promise<Project> =>
    apiService.get<Project>(`/projects/getById/${id}`),

  create: (payload: ProjectPayload): Promise<Project> =>
    apiService.post<Project>(PROJECT_ENDPOINT_CREATE, payload),

  update: (id: string, payload: Partial<ProjectPayload>): Promise<Project> =>
    apiService.put<Project>(`${PROJECT_ENDPOINT_UPDATE}/${id}`, payload),

  delete: (id: string, projectName: string): Promise<void> => {
    return apiService.delete<void>(`${PROJECT_ENDPOINT_DELETE}/${id}?projectName=${encodeURIComponent(projectName)}`);
  },

  exportDashboard: (): Promise<AxiosResponse> =>
    apiService.postDowload(PROJECT_ENDPOINT_EXPORT),

  // ===== Difficulties (embedded) =====
  addDifficulty: (projectId: string, payload: Partial<Difficulty>): Promise<Project> =>
    apiService.post<Project>(`/projects/${projectId}/difficulties`, payload),

  updateDifficulty: (
    projectId: string,
    difficultyId: string,
    payload: Partial<Difficulty>
  ): Promise<Project> =>
    apiService.put<Project>(`/projects/${projectId}/difficulties/update/${difficultyId}`, payload),

  deleteDifficulty: (projectId: string, difficultyId: string): Promise<Project> =>
    apiService.delete<Project>(`/projects/${projectId}/difficulties/delete/${difficultyId}`),

  exportDifficulty: (projectId: string): Promise<AxiosResponse> =>
    apiService.postDowload(`${PROJECT_ENDPOINT_EXPORT_DIFFFICULYTIES}/${projectId}`),
  exportDisbursement: (projectId: string): Promise<AxiosResponse> =>
    apiService.postDowload(`${PROJECT_ENDPOINT_EXPORT_DISBURSEMENT}`),
};



export default projectService;