import projectService from "@/services/ProjectService";
import { Project } from "@/types/project";
import { useCallback, useEffect, useState } from "react";

export function useProjectGetById(projectId?: string) {
    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(!!projectId);
    const [error, setError] = useState<string | null>(null);

    const refetch = useCallback(async () => {
        if (!projectId) return;
        setIsLoading(true);
        setError(null);
        try {
            const data = await projectService.getById(projectId);
            console.log("Fetched project data:", data);
            setProject(data);
        } catch (e) {
            setError("Không tải được dự án");
        } finally {
            setIsLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { project, setProject, isLoading, error, refetch };
}