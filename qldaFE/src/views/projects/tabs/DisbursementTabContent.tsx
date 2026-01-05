import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DisbursementPlanOnlyProject } from "@/types/disbursement";
import { normalizePeriod } from "@/utils/period";
import ConstructionOutputDashboard from "@/views/constructor_output/ConstructorOutput";
import { ListTable, PlanCard } from "@/utils/DisbursementHelper";
import { NewDisbursementDialog } from "@/views/disbursement/NewDisbursementDialog";

interface DisbursementTabContentProps {
    project: any;
    effectivePlan: DisbursementPlanOnlyProject | null;
    actualByPeriod: Record<string, number>;
    filteredRequests: any[];
    updateRequest: (id: string, data: any) => void;
    removeRequest: (id: string) => void;
    addPlanOnlyProject: (plan: Omit<DisbursementPlanOnlyProject, "id">) => Promise<void>;
    updatePlanOnlyProject: (id: string, plan: DisbursementPlanOnlyProject) => Promise<void>;
    filteredPlans: DisbursementPlanOnlyProject[];
    isRequestsLoading: boolean;
    isPlansLoading: boolean;
    isProjectsLoading: boolean;
    LoadingSpinner: React.FC;
}

export default function DisbursementTabContent({
    project,
    effectivePlan,
    actualByPeriod,
    filteredRequests,
    updateRequest,
    removeRequest,
    addPlanOnlyProject,
    updatePlanOnlyProject,
    filteredPlans,
    isRequestsLoading,
    isPlansLoading,
    isProjectsLoading,
    LoadingSpinner,
}: DisbursementTabContentProps) {
    return (
        <div className="space-y-4">
            {(isRequestsLoading || isPlansLoading || isProjectsLoading) ? (
                <LoadingSpinner />
            ) : (
                <Card>
                    <CardContent className="p-6">
                        <Tabs defaultValue="actual" className="grid gap-6">
                            <TabsList className="w-fit">
                                <TabsTrigger value="plan">Kế hoạch giải ngân</TabsTrigger>
                                <TabsTrigger value="actual">Giải ngân thực tế</TabsTrigger>
                                <TabsTrigger value="construction_output">Sản lượng thi công</TabsTrigger>
                            </TabsList>

                            <TabsContent value="plan">
                                {effectivePlan ? (
                                    <PlanCard
                                        isTask={true}
                                        plan={effectivePlan}
                                        actualByPeriod={actualByPeriod}
                                        budget={project.budget}
                                        onUpdatePlan={async (updated) => {
                                            const seen = new Set<string>();
                                            const dedupedItems = updated.items
                                                .map((it) => ({
                                                    ...it,
                                                    period: normalizePeriod(it.period),
                                                }))
                                                .filter((it) => {
                                                    if (seen.has(it.period)) return false;
                                                    seen.add(it.period);
                                                    return true;
                                                });

                                            const cleaned: DisbursementPlanOnlyProject = { ...updated, items: dedupedItems };

                                            if (filteredPlans.length > 0) {
                                                await updatePlanOnlyProject(cleaned.id, cleaned);
                                            } else {
                                                const { id: _tmp, ...rest } = cleaned;
                                                await addPlanOnlyProject(rest as Omit<DisbursementPlanOnlyProject, "id">);
                                            }
                                        }}
                                    />
                                ) : (
                                    <div className="text-muted-foreground">
                                        Chưa có kế hoạch giải ngân nào được thiết lập.
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="actual">
                                <Card className="shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="text-xl">Đề Nghị Giải Ngân</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 overflow-x-auto">
                                        <NewDisbursementDialog isOnlyProject={true} project={project} />
                                        <div className="min-w-[720px] sm:min-w-0">
                                            <ListTable
                                                rows={filteredRequests}
                                                onUpdate={(r) => updateRequest(r.id, r)}
                                                onDelete={(id) => removeRequest(id)}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="construction_output">
                                <ConstructionOutputDashboard />
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
