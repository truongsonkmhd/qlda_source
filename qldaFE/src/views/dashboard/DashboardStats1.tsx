import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Building, AlertTriangle } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = {
    PLANNING: "#8b5cf6",
    ACTIVE: "#3b82f6",
    IN_PROGRESS: "#f97316",
    COMPLETED: "#22c55e",
    ON_HOLD: "#eab308",
};

const dataKeys = {
    PLANNING: "Lập Kế Hoạch",
    ACTIVE: "Đang Hoạt Động",
    IN_PROGRESS: "Đang Thi Công",
    COMPLETED: "Hoàn Thành",
    ON_HOLD: "Tạm Dừng",
};

function SimpleStatCard({
    title,
    value,
    icon: Icon,
    colorClass = "text-primary",
    onClick,
}: {
    title: string;
    value: number | string;
    icon: React.ElementType;
    colorClass?: string;
    onClick?: () => void;
}) {
    return (
        <Card
            onClick={onClick}
            className={`cursor-pointer hover:shadow-lg transition ${onClick ? "hover:bg-gray-100" : ""}`}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className={`h-4 w-4 ${colorClass}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );
}

interface DashboardStatsProps {
    stats: {
        totalProjects: number;
        planningProjects: number;
        activeProjects: number;
        inProgressProjects: number;
        completedProjects: number;
        onHoldProjects: number;
        delayedProjects: number;
        teamMembers: number;
        avgProgress: number;
    };
}

export function DashboardStats1({ stats }: DashboardStatsProps) {
    const navigate = useNavigate();

    const projectStatusData = [
        { name: dataKeys.PLANNING, value: stats.planningProjects },
        { name: dataKeys.ACTIVE, value: stats.activeProjects },
        { name: dataKeys.IN_PROGRESS, value: stats.inProgressProjects },
        { name: dataKeys.COMPLETED, value: stats.completedProjects },
        { name: dataKeys.ON_HOLD, value: stats.onHoldProjects },
    ].filter((item) => item.value > 0);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <SimpleStatCard
                onClick={() => navigate("/projects")}
                title="Tổng Dự Án"
                value={stats.totalProjects}
                icon={Building}
            />

            <SimpleStatCard
                onClick={() => navigate("/projects/?status=DELAYED")}
                title="Dự Án Bị Trễ"
                value={stats.delayedProjects}
                icon={AlertTriangle}
                colorClass="text-destructive"
            />

            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="text-base font-medium">
                        Phân Bổ Trạng Thái Dự Án
                    </CardTitle>
                </CardHeader>
                <CardContent className="h-[125px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={projectStatusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={35}
                                outerRadius={50}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {projectStatusData.map((entry, index) => {
                                    let color = COLORS.ACTIVE;
                                    if (entry.name === dataKeys.PLANNING) color = COLORS.PLANNING;
                                    if (entry.name === dataKeys.ACTIVE) color = COLORS.ACTIVE;
                                    if (entry.name === dataKeys.IN_PROGRESS) color = COLORS.IN_PROGRESS;
                                    if (entry.name === dataKeys.COMPLETED) color = COLORS.COMPLETED;
                                    if (entry.name === dataKeys.ON_HOLD) color = COLORS.ON_HOLD;
                                    return <Cell key={`cell-${index}`} fill={color} />;
                                })}
                            </Pie>
                            <Tooltip formatter={(value, name) => [value, name]} />
                            <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}
