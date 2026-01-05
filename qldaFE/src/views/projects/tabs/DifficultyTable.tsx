import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogClose,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, FileDown } from "lucide-react";
import { format } from "date-fns";
import { Difficulty, Project } from "@/types/project";
import { useProjects } from "@/hooks/project/useProjects";
import { saveAs } from "file-saver";
import projectService from "@/services/ProjectService";
import { useProjectGetById } from "@/hooks/project/useProjectGetByID";
import { SearchableSelectGrouped } from "../custom/SearchableSelect";
import Can from "@/components/auth/Can";
import { PERMISSIONS } from "@/config/permissions";

const statusBadgeVariant = (v?: boolean) => (v ? "default" : "secondary");
const fromIsoToLocal = (v?: string) => {
    if (!v) return "";
    const d = new Date(v);
    const pad = (n: number) => `${n}`.padStart(2, "0");
    const yyyy = d.getFullYear();
    const MM = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mm = pad(d.getMinutes());
    return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
};

export default function DifficultyTable({ projectId }: { projectId: string }) {
    const { project, setProject, isLoading, refetch } = useProjectGetById(projectId);
    const items = project?.difficulties ?? [];

    const [editing, setEditing] = useState<Difficulty | null>(null);
    const [open, setOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const exportDifficultiesXlsx = async () => {
        try {
            const response = await projectService.exportDifficulty(projectId);
            const contentType = response.headers['content-type'];
            if (!contentType || !contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
                throw new Error('Dữ liệu trả về không phải file Excel hợp lệ. Content-Type: ' + contentType);
            }

            const blob = new Blob([response.data], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            saveAs(blob, 'danh_sach_vuong_mac.xlsx');
            toast.success('Xuất báo cáo thành công!');
        } catch (error) {
            console.error('Error exporting Difficulties:', error);
            if (error instanceof Error) {
                toast.error(`Xuất báo cáo thất bại: ${error.message}`);
            } else {
                toast.error('Xuất báo cáo thất bại do lỗi không xác định.');
            }
        }
    };

    // const onSave = async (data: Difficulty) => {
    //     console.log("Saving difficulty:", data);
    //     if (!project) return;
    //     try {
    //         let updatedProject: Project;
    //         console.log("Project ID for saving difficulty:", project.id);
    //         const isUpdate = !!data.id;
    //         if (isUpdate) {
    //             updatedProject = await projectService.updateDifficulty(project.id, data.id, data);
    //         } else {
    //             updatedProject = await projectService.addDifficulty(project.id, {
    //                 ...data
    //             });
    //         }
    //         setProject(updatedProject);
    //         setOpen(false);
    //         setEditing(null);
    //         toast.success(isUpdate ? "Đã lưu vướng mắc" : "Đã thêm vướng mắc");
    //     } catch {
    //         toast.error("Lưu thất bại");
    //     }
    // };

    const onSave = async (data: Difficulty) => {
        console.log("ỤUUJUDUSUDSDSD", project);

        if (!project) return;
        try {
            let updatedProject: Project;
            const isUpdate = !!data.id;

            // Chuẩn hóa payload
            const payload: Partial<Difficulty> = {
                name: data.name,
                description: data.description,
                isProcessed: data.isProcessed,
                difficultPhase: data.difficultPhase,
                difficultTask: data.difficultTask,
                occurredAt: data.occurredAt
                    ? new Date(data.occurredAt).toISOString()
                    : undefined,
            };

            if (isUpdate) {
                updatedProject = await projectService.updateDifficulty(project.id, data.id, payload);
            } else {
                updatedProject = await projectService.addDifficulty(project.id, payload);
            }

            setProject(updatedProject);
            setOpen(false);
            setEditing(null);
            toast.success(isUpdate ? "Đã lưu vướng mắc" : "Đã thêm vướng mắc");
        } catch (err) {
            console.error(err);
            toast.error("Lưu thất bại");
        }
    };


    const onDelete = async (id: string) => {
        if (!project) return;
        try {
            const updatedProject = await projectService.deleteDifficulty(project.id, id);
            setProject(updatedProject);
            setConfirmId(null);
            toast.success("Đã xoá");
        } catch {
            toast.error("Xóa thất bại");
        }
    };

    const uniqueItems = useMemo(() => {
        const seen = new Set();
        return items.filter((it) => {
            if (seen.has(it.id)) return false;
            seen.add(it.id);
            return true;
        });
    }, [items]);

    const taskMap = useMemo(
        () =>
            Object.fromEntries(
                (project?.phases ?? []).flatMap((ph) =>
                    (ph.tasks ?? []).map((t) => [t.name, `${ph.name} - ${t.name}`])
                )
            ),
        [project]
    );

    const phaseMap = useMemo(
        () =>
            Object.fromEntries(
                (project?.phases ?? []).map((ph) => [ph.name, ph.name])
            ),
        [project]
    );

    return (
        <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                    <CardTitle className="text-xl">Vướng mắc</CardTitle>
                    <p className="text-sm text-muted-foreground">Quản lý danh sách vướng mắc của dự án</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="lg"
                        onClick={() => exportDifficultiesXlsx()}
                    >
                        <FileDown className="w-4 h-4 mr-2" />
                        Xuất Báo Cáo
                    </Button>
                    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
                        <Can requiredPermission={PERMISSIONS.DIFFICULT_CREATE}>
                            <DialogTrigger asChild>
                                <Button className="gap-2"><Plus className="w-4 h-4" /> Thêm</Button>
                            </DialogTrigger>
                        </Can>
                        <DialogContent className="sm:max-w-lg">
                            <DialogHeader>
                                <DialogTitle>{editing ? "Sửa vướng mắc" : "Thêm vướng mắc"}</DialogTitle>
                            </DialogHeader>
                            <DifficultyForm
                                value={editing ?? { id: "", name: "", isProcessed: false }}
                                onSubmit={onSave}
                                projectId={projectId}
                                onCancel={() => { setOpen(false); setEditing(null); }}
                            />

                        </DialogContent>
                    </Dialog>
                </div>
            </CardHeader>

            <CardContent>
                <div className="rounded-xl border overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[60px]">STT</TableHead>
                                <TableHead className="w-[200px]">Tên</TableHead>
                                <TableHead className="w-[250px]">Chi tiết</TableHead>
                                <TableHead className="w-[140px]">Trạng thái</TableHead>
                                <TableHead className="w-[180px]">Nhiệm vụ</TableHead>
                                <TableHead className="w-[180px]">Giai đoạn</TableHead>
                                <TableHead className="w-[160px]">Thời gian</TableHead>
                                <TableHead className="w-[140px] text-right">Hành động</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(!uniqueItems || uniqueItems.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                                        {isLoading ? "Đang tải..." : "Chưa có dữ liệu"}
                                    </TableCell>
                                </TableRow>
                            )}

                            {uniqueItems?.map((it, idx) => (
                                <TableRow key={it.id}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell className="font-medium">{it.name}</TableCell>
                                    <TableCell className="max-w-[320px]">
                                        <span className="line-clamp-2">{it.description}</span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={statusBadgeVariant(it.isProcessed)}
                                            className="cursor-pointer select-none"
                                            onClick={async () => {
                                                try {
                                                    if (!project) return;
                                                    const updatedProject = await projectService.updateDifficulty(
                                                        project.id,
                                                        it.id,
                                                        { ...it, isProcessed: !it.isProcessed }
                                                    );
                                                    setProject(updatedProject);
                                                    toast.success("Cập nhật trạng thái thành công");
                                                } catch {
                                                    toast.error("Cập nhật thất bại");
                                                }
                                            }}
                                        >
                                            {it.isProcessed ? "Đã xử lý" : "Chưa xử lý"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{it.difficultTask}</TableCell>
                                    <TableCell>{it.difficultPhase}</TableCell>
                                    <TableCell>{format(new Date(it.occurredAt), "dd/MM/yyyy HH:mm")}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="gap-2"
                                                onClick={() => { setEditing(it); setOpen(true); }}
                                            >
                                                <Pencil className="w-4 h-4" /> Sửa
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                className="gap-2"
                                                onClick={() => setConfirmId(it.id)}
                                            >
                                                <Trash2 className="w-4 h-4" /> Xoá
                                            </Button>
                                        </div>

                                        {confirmId === it.id && (
                                            <Dialog open onOpenChange={(v) => !v && setConfirmId(null)}>
                                                <DialogContent className="sm:max-w-md">
                                                    <DialogHeader>
                                                        <DialogTitle>Xác nhận xoá</DialogTitle>
                                                    </DialogHeader>
                                                    <p>Bạn có chắc muốn xoá "{it.name}"?</p>
                                                    <DialogFooter className="gap-2 sm:gap-0">
                                                        <DialogClose asChild>
                                                            <Button variant="outline">Huỷ</Button>
                                                        </DialogClose>
                                                        <Button variant="destructive" onClick={() => onDelete(it.id)}>Xoá</Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}

function DifficultyForm({
    value, onSubmit, onCancel, projectId
}: {
    projectId: string;
    value: Difficulty;
    onSubmit: (v: Difficulty) => void;
    onCancel?: () => void;
}) {
    const [form, setForm] = useState<Difficulty>({ ...value });

    const { projects, getById } = useProjects();

    const currentProject = useMemo(
        () => getById(projectId),
        [getById, projectId, projects]
    );

    const groupedOptions = useMemo(() => {
        return (currentProject?.phases ?? []).map((ph) => ({
            id: ph.id!,
            name: ph.name,
            tasks: (ph.tasks ?? []).map((t) => ({
                id: t.id!,
                name: t.name,
            })),
        }));
    }, [currentProject]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.name || form.name.trim().length === 0) {
            toast.error("Tên không được để trống");
            return;
        }

        console.log("Calling onSubmit", form); // log test
        onSubmit({
            ...form,
            occurredAt: form.occurredAt ? new Date(form.occurredAt).toISOString() : undefined,
        });
    };


    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Tên *</Label>
                    <Input
                        value={form.name || ""}
                        onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                        placeholder="VD: Thiếu vật liệu"
                    />
                </div>

                <div className="space-y-2">
                    <Label>Trạng thái</Label>
                    <Select
                        value={String(!!form.isProcessed)}
                        onValueChange={(v) => setForm((s) => ({ ...s, isProcessed: v === "true" }))}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Chưa xử lý" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="false">Chưa xử lý</SelectItem>
                            <SelectItem value="true">Đã xử lý</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                    <Label>Chi tiết</Label>
                    <Textarea
                        value={form.description || ""}
                        onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
                        placeholder="Mô tả ngắn gọn khó khăn..."
                        rows={3}
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <Label>Giai đoạn & Nhiệm vụ</Label>
                    <SearchableSelectGrouped
                        value={
                            form.difficultPhase && form.difficultTask
                                ? JSON.stringify({ phase: form.difficultPhase, task: form.difficultTask })
                                : ""
                        }
                        onChange={(val) => {
                            try {
                                const parsed = JSON.parse(val) as { phase: string; task: string };
                                setForm((s) => ({
                                    ...s,
                                    difficultPhase: parsed.phase,
                                    difficultTask: parsed.task,
                                }));
                            } catch {
                                console.error("Invalid value", val);
                            }
                        }}
                        groups={groupedOptions}
                        placeholder="Chọn giai đoạn & nhiệm vụ"
                    />


                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>Thời gian</Label>
                    <Input
                        type="datetime-local"
                        value={fromIsoToLocal(form.occurredAt)}
                        onChange={(e) => setForm((s) => ({ ...s, occurredAt: e.target.value }))}
                    />
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
                {onCancel && (
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Huỷ
                    </Button>
                )}
                <Button type="submit">Lưu</Button>
            </div>
        </form>
    );
}