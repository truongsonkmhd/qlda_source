import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PhaseStatus, phaseStatusConfig } from "@/config/phaseStatusConfig";
import { ProjectPhase } from "@/types/project";
import { DatePicker } from "antd";
import locale from "antd/es/date-picker/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { useEffect, useState } from "react";

interface PhaseCreateEditDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialData: Partial<ProjectPhase> | null;
    onSave: (phaseData: Partial<ProjectPhase>) => void;
}

const defaultPhaseState: Partial<ProjectPhase> = {
    name: "",
    description: "",
    status: "NOT_STARTED",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    legalBasis: "",
    progress: 0,
};

export function PhaseCreateEditDialog({
    open,
    onOpenChange,
    initialData,
    onSave,
}: PhaseCreateEditDialogProps) {
    const [phaseData, setPhaseData] = useState<Partial<ProjectPhase>>(defaultPhaseState);
    useEffect(() => {
        if (open) {
            if (initialData) {
                setPhaseData(initialData);
            } else {
                setPhaseData(defaultPhaseState);
            }
        }
    }, [initialData, open]);

    const handleInputChange = (field: keyof ProjectPhase, value: any) => {
        setPhaseData(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveClick = () => {
        if (!phaseData.name?.trim()) {
            alert("Tên giai đoạn không được để trống");
            return;
        }
        onSave(phaseData);
        onOpenChange(false);
    };

    const isEditing = !!initialData?.id;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Chỉnh Sửa Giai Đoạn" : "Tạo Giai Đoạn Mới"}</DialogTitle>
                    <DialogDescription>
                        Điền các thông tin chi tiết cho giai đoạn của dự án.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="phaseName">Tên Giai Đoạn *</Label>
                        <Input
                            id="phaseName"
                            value={phaseData.name || ""}
                            onChange={(e) => handleInputChange("name", e.target.value)}
                            placeholder="Ví dụ: Chuẩn bị đầu tư"
                        />
                    </div>
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="phaseDescription">Mô Tả</Label>
                        <Textarea
                            id="phaseDescription"
                            value={phaseData.description || ""}
                            onChange={(e) => handleInputChange("description", e.target.value)}
                            placeholder="Mô tả mục tiêu, kết quả cần đạt của giai đoạn này"
                            rows={3}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phaseStartDate">Ngày Bắt Đầu</Label>
                        <DatePicker
                            id="phaseStartDate"
                            className="w-full"
                            locale={locale}
                            format="DD/MM/YYYY"
                            value={phaseData.startDate ? dayjs(phaseData.startDate) : null}
                            onChange={(date) => {
                                handleInputChange("startDate", date ? date.toDate().toISOString() : null);
                            }}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phaseEndDate">Ngày Kết Thúc</Label>
                        <DatePicker
                            id="phaseEndDate"
                            className="w-full"
                            locale={locale}
                            format="DD/MM/YYYY"
                            value={phaseData.endDate ? dayjs(phaseData.endDate) : null}
                            onChange={(date) => {
                                handleInputChange("endDate", date ? date.toDate().toISOString() : null);
                            }}
                        />
                    </div>
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="phaseLegalBasis">Căn Cứ Pháp Lý</Label>
                        <Input
                            id="phaseLegalBasis"
                            value={phaseData.legalBasis || ""}
                            onChange={(e) => handleInputChange("legalBasis", e.target.value)}
                            placeholder="Ví dụ: Luật đầu tư công số 39/2019/QH14"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phaseStatus">Trạng Thái</Label>
                        <Select
                            value={phaseData.status || "NOT_STARTED"}
                            onValueChange={(value) => handleInputChange("status", value as PhaseStatus)}
                        >
                            <SelectTrigger id="phaseStatus">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(phaseStatusConfig).map(([value, { label }]) => (
                                    <SelectItem key={value} value={value} className="focus:bg-primary focus:text-primary-foreground">
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {/* <div className="space-y-2">
                        <Label htmlFor="phaseProgress">Tiến độ (%)</Label>
                        <div className="relative flex items-center">
                            <Input
                                id="phaseProgress"
                                type="text"
                                value={phaseData.progress ?? ""}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === "") {
                                        handleInputChange("progress", null);
                                        return;
                                    }
                                    if (/^[0-9]+$/.test(value)) {
                                        const numValue = parseInt(value, 10);
                                        if (numValue >= 0 && numValue <= 100) {
                                            handleInputChange("progress", numValue);
                                        }
                                    }
                                }}
                                className="pr-8" 
                            />
                            <span className="absolute right-3 text-sm text-muted-foreground">%</span>
                        </div>
                    </div> */}
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
                    <Button type="button" onClick={handleSaveClick}>
                        {isEditing ? "Lưu Thay Đổi" : "Thêm Giai Đoạn"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}