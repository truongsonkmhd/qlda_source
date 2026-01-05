import { BaseDocument, milestone } from "./project";

export type DisbursementItem = {
  id: string;
  description: string;
  amount: number;
  taxRate: number;
};

export type DisbursementRequest = {
  id: string;
  code: string;
  projectId: string;
  projectName?: string;
  period: string;
  items: DisbursementItem[];
  relatedDocuments: BaseDocument[];
  note?: string;
  advanceDeduction: number;
  completionPct: number;
  submittedAt?: string;
  createdAt?: string;
};

export type PlanItem = {
  period: string; // YYYY-MM
  plannedAmount: number;
};
export type BaseDisbursementPlan = {
  id: string;
  items: PlanItem[];
};

export type DisbursementPlan = BaseDisbursementPlan & {};

export type DisbursementPlanOnlyProject = BaseDisbursementPlan & {
  projectId: string;
};
