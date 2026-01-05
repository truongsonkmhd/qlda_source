import { useAuth } from "@/context/AuthContext";
import projectTaskService from "@/services/projectTaskService";
import { Filters, ProjectTask, ProjectTaskPayLoadForAdd } from "@/types/project";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const PAGE_SIZE = 9;

export const useProjectTasks = (filters: Filters, activeTab: string, selectedProjectId: string) => {
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State cho các hành động CUD (Create, Update, Delete)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // State mới cho phân trang
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);
  // isLoadingMore dùng để hiển thị loading indicator khi tải trang tiếp theo
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Dùng `useRef` để tránh gọi lại `fetchTasks` khi các dependencies khác thay đổi không cần thiết
  const fetchTasksRef = useRef(null);

  const fetchTasks = useCallback(
    async (isInitialLoad = false) => {
      if (!hasNextPage && !isInitialLoad) return; // Không tải nữa nếu đã hết trang

      if (isInitialLoad) {
        setIsLoading(true);
        setPage(0); // Reset lại trang khi tải lần đầu
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      try {
        const currentPage = isInitialLoad ? 0 : page;

        let result;

        if (filters.mode === "normal") {
          result = await projectTaskService.searchNormal(
            filters.keyword,
            currentPage,
            PAGE_SIZE,
            activeTab,
            "updatedAt,desc",
            selectedProjectId
          );
        } else {
          const advancedFilters = {
            ...filters,
            page: currentPage,
            size: PAGE_SIZE,
          };
          result = await projectTaskService.searchAdvanced(
            advancedFilters,
            activeTab,
            selectedProjectId
          );
        }

        if (isInitialLoad) {
          setTasks(result.content);
        } else {
          // Nối kết quả mới vào danh sách cũ
          //Lọc id trùng
          setTasks((prev) => {
            const newTasks = result.content.filter(
              (t) => !prev.some((pt) => pt.id === t.id)
            );
            return [...prev, ...newTasks];
          });
        }

        setHasNextPage(!result.last);

        if (!result.last) {
          setPage(currentPage + 1);
        }
      } catch (e) {
        const errorMessage = "Không thể tải danh sách công việc";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [page, hasNextPage, filters, activeTab, selectedProjectId]
  );

  fetchTasksRef.current = fetchTasks;

  useEffect(() => {
    if (fetchTasksRef.current) {
      fetchTasksRef.current(true);
    }
  }, [filters, activeTab, selectedProjectId]);

  const addTask = async (taskData: Omit<ProjectTaskPayLoadForAdd, "id">) => {
    try {
      setIsSubmitting(true);
      if (!taskData.phaseId) {
        toast.info("Bạn cần chọn giai đoạn trước khi thêm công việc");
        return;
      }
      const created = await projectTaskService.create(taskData as ProjectTaskPayLoadForAdd);
      // Thêm vào đầu danh sách để người dùng thấy ngay
      setTasks((prev) => [created, ...prev]);
      toast.success("Tạo công việc mới thành công");
      return created;
    } catch {
      toast.error("Lỗi khi tạo công việc mới");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateTask = async (taskId: string, taskData: Partial<ProjectTask>) => {
    try {
      setIsSubmitting(true);
      const updated = await projectTaskService.update(taskId, taskData);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      toast.success("Cập nhật công việc thành công");
      return updated;
    } catch {
      toast.error("Lỗi khi cập nhật công việc");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteTask = async (taskId: string, projectTaskName: string) => {
    console.log("POPOP ", projectTaskName)
    try {
      setIsDeleting(true);
      await projectTaskService.delete(taskId, projectTaskName);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success("Xóa công việc thành công");
      return true;
    } catch {
      toast.error("Không thể xóa công việc");
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    tasks,
    isLoading,
    error,
    isSubmitting,
    isDeleting,
    // Trả về các state và hàm mới
    isLoadingMore,
    hasNextPage,
    fetchNextPage: fetchTasks, // Đổi tên `fetchTasks` thành `fetchNextPage` cho rõ nghĩa
    refetch: () => fetchTasks(true), // Hàm refetch sẽ tải lại từ đầu
    addTask,
    updateTask,
    deleteTask,
  };
};
