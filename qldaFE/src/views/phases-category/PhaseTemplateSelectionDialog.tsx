import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ProjectPhase, ProjectPhaseCategory } from "@/types/project";
import { useState, useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PhaseTemplateSelectionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    templates: ProjectPhaseCategory[]; // Danh sách các giai đoạn mẫu
    existingTemplateIds: (string | undefined)[];
    onAddPhases: (selectedPhases: ProjectPhase[]) => void;
}

export function PhaseTemplateSelectionDialog({
    open,
    onOpenChange,
    templates,
    existingTemplateIds,
    onAddPhases,
}: PhaseTemplateSelectionDialogProps) {
    const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
    const [searchTerm, setSearchTerm] = useState("");

    // Lọc ra các mẫu chưa tồn tại trong dự án và khớp với tìm kiếm
    const availableTemplates = useMemo(() => {
        const existingSet = new Set(existingTemplateIds.filter(Boolean));
        return templates
            .filter(template => !existingSet.has(template.id))
            .filter(template =>
                template.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [templates, existingTemplateIds, searchTerm]);

    const handleSelect = (templateId: string | number) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(templateId)) {
                newSet.delete(templateId);
            } else {
                newSet.add(templateId);
            }
            return newSet;
        });
    };

    const handleConfirm = () => {
        const selectedPhases = templates.filter(t => selectedIds.has(t.id!));
        onAddPhases(selectedPhases);
        onOpenChange(false);
        setSelectedIds(new Set());
        setSearchTerm("");
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Thêm Giai Đoạn Từ Mẫu</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <Input
                        placeholder="Tìm kiếm giai đoạn mẫu..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <ScrollArea className="h-72 border rounded-md">
                        <div className="p-4 space-y-3">
                            {availableTemplates.length > 0 ? (
                                availableTemplates.map(template => (
                                    <div
                                        key={template.id}
                                        className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted"
                                    >
                                        <Checkbox
                                            id={`template-${template.id}`}
                                            checked={selectedIds.has(template.id)}
                                            onCheckedChange={() => handleSelect(template.id)}
                                        />
                                        <Label
                                            htmlFor={`template-${template.id}`}
                                            className="w-full cursor-pointer"
                                        >
                                            <p className="font-semibold">{template.name}</p>
                                            {template.description && (
                                                <p className="text-sm text-muted-foreground">
                                                    {template.description}
                                                </p>
                                            )}
                                        </Label>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-muted-foreground">Không tìm thấy giai đoạn mẫu phù hợp.</p>
                            )}
                        </div>
                    </ScrollArea>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Hủy
                        </Button>
                    </DialogClose>
                    <Button type="button" onClick={handleConfirm} disabled={selectedIds.size === 0}>
                        Thêm {selectedIds.size > 0 ? `(${selectedIds.size})` : ""} Giai Đoạn
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}