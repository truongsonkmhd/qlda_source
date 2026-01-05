import { useState, useEffect } from "react";
import userActivityService from "@/services/userActivityService";
import { UserActivity } from "@/types/user";

export const useUserActivities = (pollingInterval: number = 5000) => {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await userActivityService.getAll();
        // Sắp xếp ngay sau khi fetch để tối ưu
        const sortedActivities = [...res].sort(
          (a, b) =>
            new Date(parseInt(b.id.substring(0, 8), 16) * 1000).getTime() -
            new Date(parseInt(a.id.substring(0, 8), 16) * 1000).getTime()
        );
        setActivities(sortedActivities);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch activities:", err);
        setError(err instanceof Error ? err : new Error("An unknown error occurred"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities(); // Lần fetch đầu tiên

    const intervalId = setInterval(fetchActivities, pollingInterval);

    return () => clearInterval(intervalId); // Cleanup function
  }, [pollingInterval]);

  return { activities, isLoading, error };
};