import projectTaskService from "@/services/projectTaskService";
import { UserTaskActivity } from "@/types/project";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useActivities(taskId: string) {
    const queryClient = useQueryClient();

    const { data, isLoading, error } = useQuery<UserTaskActivity[]>({
        queryKey: ["activities", taskId],
        queryFn: () => projectTaskService.getActivities(taskId),
        enabled: !!taskId,
    });

    const addActivity = useMutation({
        mutationFn: (activity: UserTaskActivity) =>
            projectTaskService.addActivity(taskId, activity),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["activities", taskId] });
        },
    });

    return {
        activities: data ?? [],
        isLoading,
        error,
        addActivity: addActivity.mutateAsync,
    };
}