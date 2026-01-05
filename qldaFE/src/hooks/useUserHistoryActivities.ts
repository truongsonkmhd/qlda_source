import { useState, useEffect, useCallback } from "react";
import userHistoryActivityService from "@/services/userHistoryActivityService";
import { UserHistoryActivity } from "@/types/user";

export const useUserHistoryActivities = (
  initialPage: number = 0,
  pageSize: number = 10,
  enabled: boolean = true,
  searchTerm: string = ""
) => {
  const [activities, setActivities] = useState<UserHistoryActivity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    try {
      const data = await userHistoryActivityService.getPaged(page, pageSize, "createdAt",searchTerm);
      console.log("data", data);
      setActivities(data.users || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      console.error("Lỗi khi lấy dữ liệu lịch sử hoạt động:", err);
      setError(err instanceof Error ? err : new Error("Unknown error"));
    } finally {
      setIsLoading(false);
    }
  }, [enabled, page, pageSize, searchTerm]);

  useEffect(() => {
    if (enabled) {
      fetchData();
    }
  }, [fetchData, enabled]);

  return {
    activities,
    isLoading,
    error,
    page,
    setPage,
    totalPages,
    totalElements,
    pageSize,
    refetch: fetchData,
  };
};
