import apiService from "@/apis/apiService";
import { RoleResponse } from "@/types/user";

const BASE_URL = "/roles";

export interface RoleRequest {
    name: string;
    code: string;
    description?: string;
}

const roleService = {
    /**
     *  Lấy danh sách tất cả vai trò
     */
    getAll: (): Promise<RoleResponse[]> => {
        return apiService.get<RoleResponse[]>(`${BASE_URL}`);
    },
    /**
     *  Tạo mới vai trò
     */
    create: async (payload: RoleRequest): Promise<string> => {
        const res = await apiService.post<{ data: string }>(`${BASE_URL}/add`, payload);
        return res.data;
    },

    /**
     *  Xóa vai trò theo ID
     */
    delete: async (roleId: string): Promise<string> => {
        const res = await apiService.delete<{ data: string }>(`${BASE_URL}/${roleId}`);
        return res.data;
    },
};

export default roleService;
