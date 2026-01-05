import projectTaskService from "@/services/projectTaskService";
import { DiscussTask } from "@/types/project";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useComments(taskId: string) {
    const queryClient = useQueryClient();

    const { data, isLoading, error } = useQuery<DiscussTask[]>({
        queryKey: ["comments", taskId],
        queryFn: () => projectTaskService.getComments(taskId),
        enabled: !!taskId,
    });

    const addComment = useMutation({
        mutationFn: (comment: DiscussTask) =>
            projectTaskService.addComment(taskId, comment),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
        },
    });

    const deleteComment = useMutation({
        mutationFn: (commentId: string) =>
            projectTaskService.deleteComment(taskId, commentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
        },
    });

    return {
        comments: data ?? [],
        isLoading,
        error,
        addComment: addComment.mutateAsync,
        deleteComment: deleteComment.mutateAsync,
    };
}