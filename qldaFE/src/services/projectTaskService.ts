import apiService from "@/apis/apiService";
import { ApiResponse, PaginatedResponse } from "@/types/common";
import {
  DiscussTask,
  PageResponse,
  ProjectTask,
  ProjectTaskSearchAdvancedParams,
  UserTaskActivity
} from "@/types/project";

const PROJECT_TASK_BASE_URL = "/project-tasks";

export enum ProjectTaskApi {
  CREATE = `${PROJECT_TASK_BASE_URL}/add`,
  UPDATE = `${PROJECT_TASK_BASE_URL}/update`,
  DELETE = `${PROJECT_TASK_BASE_URL}/delete`,
  GET_BY_ID = `${PROJECT_TASK_BASE_URL}/getById`,
  SEARCH = `${PROJECT_TASK_BASE_URL}/search-normal`,
  SEARCH_ADVANCED = `${PROJECT_TASK_BASE_URL}/search-advanced`,
}

const projectTaskService = {
  // getAll: async (
  //   page = 0,
  //   size = 9
  // ): Promise<PaginatedResponse<ProjectTask>> => {
  //   const response = await apiService.get<PaginatedResponse<ProjectTask>>(
  //     `${PROJECT_TASK_BASE_URL}/getAll?page=${page}&size=${size}`
  //   );
  //   console.log("reseeeeeeeeee", response);
  //   return response;
  // },

  /**
   * Lấy chi tiết một công việc bằng ID.
   */
  getById: (id: string): Promise<ProjectTask> => {
    return apiService.get<ProjectTask>(`${ProjectTaskApi.GET_BY_ID}/${id}`);
  },

  /**
   * Tạo một công việc mới.
   */
  create: (payload: Omit<ProjectTask, "id">): Promise<ProjectTask> => {
    return apiService.post<ProjectTask>(
      `${ProjectTaskApi.CREATE}`,
      payload
    );
  },

  /**
   * Cập nhật một công việc đã có.
   */
  update: (id: string, payload: Partial<ProjectTask>): Promise<ProjectTask> => {
    return apiService.put<ProjectTask>(
      `${ProjectTaskApi.UPDATE}/${id}`,
      payload
    );
  },

  /**
   * Xóa một công việc.
   */
  delete: (id: string, projectTaskName: string): Promise<ProjectTask> => {
    return apiService.delete<ProjectTask>(`${ProjectTaskApi.DELETE}/${id}?projectTaskName=${encodeURIComponent(projectTaskName)}`);
  },

  /**
   * Tìm kiếm công việc theo từ khóa, tìm kiếm thông thường.
   *
   */
  searchNormal: (
    keyword?: string | null,
    page = 0,
    size = 10,
    tab = "all",
    sort = "",
    selectedProjectId?: string
  ): Promise<PaginatedResponse<ProjectTask>> => {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
      tab: tab,
    });
    if (keyword || keyword !== "") params.append("keyword", keyword);
    if (sort) params.append("sort", sort);
    if (selectedProjectId) {
      params.append("projectId", selectedProjectId);
    }

    return apiService.get<PaginatedResponse<ProjectTask>>(
      `${ProjectTaskApi.SEARCH}?${params.toString()}`
    );
  },

  searchAdvanced: (
    filters: ProjectTaskSearchAdvancedParams,
    tab: string,
    selectedProjectId?: string
  ): Promise<PaginatedResponse<ProjectTask>> => {
    const params = new URLSearchParams({
      tab: tab,
    });
    if (filters.taskStatus && filters.taskStatus !== "all")
      params.append("taskStatus", filters.taskStatus);
    if (filters.priority && filters.priority !== "all")
      params.append("priority", filters.priority);
    if (filters.dateFrom) params.append("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.append("dateTo", filters.dateTo);
    if (filters.progressMin !== undefined)
      params.append("progressMin", String(filters.progressMin));
    if (filters.progressMax !== undefined)
      params.append("progressMax", String(filters.progressMax));
    if (filters.page !== undefined) params.append("page", String(filters.page));
    if (filters.size !== undefined) params.append("size", String(filters.size));
    // if (filters.sort) params.append("sort", filters.sort);
    params.append("sort", "updatedAt,desc");
    if (selectedProjectId) {
      params.append("projectId", selectedProjectId);
    }

    return apiService.post<PaginatedResponse<ProjectTask>>(
      `${ProjectTaskApi.SEARCH_ADVANCED}?${params.toString()}`
    );
  },

  /**
   * Lấy thống kê số lượng công việc theo trạng thái
   */

  countTask: (): Promise<TaskCountDTO[]> => {
    return apiService.get<TaskCountDTO[]>(
      `${PROJECT_TASK_BASE_URL}/count-tasks`
    );
  },

  getComments: (taskId: string) =>
    apiService.get<DiscussTask[]>(`${PROJECT_TASK_BASE_URL}/${taskId}/comments`),

  addComment: (taskId: string, comment: DiscussTask) =>
    apiService.post(`${PROJECT_TASK_BASE_URL}/${taskId}/comments`, comment),

  deleteComment: (taskId: string, commentId: string) =>
    apiService.delete(`${PROJECT_TASK_BASE_URL}/${taskId}/comments/${commentId}`),

  getActivities: (taskId: string) =>
    apiService.get<UserTaskActivity[]>(`${PROJECT_TASK_BASE_URL}/${taskId}/activities`),

  addActivity: (taskId: string, activity: UserTaskActivity) =>
    apiService.post(`${PROJECT_TASK_BASE_URL}/${taskId}/activities`, activity),
};

export interface TaskCountDTO {
  id: string;
  count: number;
}

export default projectTaskService;
