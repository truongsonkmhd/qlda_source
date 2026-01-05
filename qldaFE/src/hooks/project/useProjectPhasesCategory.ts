import projectPhaseCategoryService from "@/services/projectPhaseCategoryService";
import {
  ProjectPhaseCategory
} from "@/types/project";
import { useEffect, useState } from "react";

export const useProjectPhasesCategory = () => {
  const [projectPhasesCategory, setProjectPhasesCategory] = useState<
    ProjectPhaseCategory[]
  >([]);
  const [loading, setLoading] = useState(true);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const data = await projectPhaseCategoryService.getAll();
      setProjectPhasesCategory(data);
    } catch (error) {
      console.error("Lỗi khi lấy project phases category:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  return { projectPhasesCategory, loading, refetch: fetchTemplates };
};
