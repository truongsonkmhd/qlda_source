// src/services/userActivityService.ts
import apiService from "@/apis/apiService";
import { UserActivity } from "@/types/user";

const USER_ACTIVITY_ENDPOINT = "/user-activities";

const userActivityService = {
  getAll: (): Promise<UserActivity[]> => {
    return apiService.get<UserActivity[]>(`${USER_ACTIVITY_ENDPOINT}/get-all`);
  },
};

export default userActivityService;
