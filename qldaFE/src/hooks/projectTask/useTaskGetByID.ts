import projectTaskService from "@/services/projectTaskService";
import { ProjectTask } from "@/types/project";
import { useCallback, useEffect, useState } from "react";

export function useTaskGetById(taskId?: string) {
    const [projectTask, setProjectTask] = useState<ProjectTask | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(!!taskId);
    const [error, setError] = useState<string | null>(null);

    const refetch = useCallback(async () => {
        if (!taskId) return;
        setIsLoading(true);
        setError(null);
        try {
            const data = await projectTaskService.getById(taskId);
            setProjectTask(data);
        } catch (e) {
            setError("Không tải được nhiệm vụ");
        } finally {
            setIsLoading(false);
        }
    }, [taskId]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { projectTask, setProjectTask, isLoading, error, refetch };
}