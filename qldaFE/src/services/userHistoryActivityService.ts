import apiService from "@/apis/apiService";
import { UserHistoryActivityPageResponse } from "@/types/user";

const userHistoryActivityService = {
  /**
   * Lấy danh sách lịch sử hoạt động người dùng (có phân trang)
   */
  async getPaged(
    pageNo: number = 0,
    pageSize: number = 10,
    sortBy: string = "fullName",
    search: string = ""
  ): Promise<UserHistoryActivityPageResponse> {
    const url =
      `/user-activities-clone/List` +
      `?pageNo=${pageNo+ 1}` +
      `&pageSize=${pageSize}` +
      `&sortBy=${encodeURIComponent(sortBy)}`+
    (search ? `&search=${encodeURIComponent(search)}` : "");

    const res = await apiService.get<any>(url);
    return res;
  },
};

export default userHistoryActivityService;
