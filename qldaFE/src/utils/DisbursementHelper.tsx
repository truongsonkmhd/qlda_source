import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, Send, ReceiptText, DollarSign, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";
import { BaseDisbursementPlan, DisbursementPlan, DisbursementRequest, PlanItem } from "@/types/disbursement";
import { calcDisbursement } from "@/utils/calcDisbursement";
import { formatMoney } from "@/utils/formatMoney";
import { Project } from "@/types/project";
import { useProjects } from "@/hooks/project/useProjects";
import { useState } from "react";
import FileViewerDialog from "@/components/file-viewer/FileViewerDialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogClose,
} from "@/components/ui/dialog";
import { numberToVietnameseText } from "@/utils/numberToVietnameseText";
import { MonthYearPicker } from "@/components/MonthYearPicker";
import { computeNextFreeYM } from "@/components/computeNextFreeYM";
import Can from "@/components/auth/Can";
import { PERMISSIONS } from "@/config/permissions";

type FileExt = string;
const getDownloadUrl = (url: string, name: string) => url;

export function PlanCard({
  isTask,
  plan,
  actualByPeriod,
  onUpdatePlan,
  budget,
  hideSummary = false,
}: {
  project?: Project;
  budget?: number;
  isTask: boolean;
  plan: BaseDisbursementPlan;
  actualByPeriod: Record<string, number>;
  onUpdatePlan: (p: BaseDisbursementPlan) => void;
  hideSummary?: boolean;
}) {
  const totalPlan = plan.items.reduce((s, i) => s + i.plannedAmount, 0);
  const totalActual = plan.items.reduce((s, i) => s + (actualByPeriod[i.period] || 0), 0);
  const pctTotal = totalPlan ? Math.round((totalActual / totalPlan) * 100) : 0;
  const statCols = isTask && budget !== undefined ? "sm:grid-cols-4" : "sm:grid-cols-3";
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newAmount, setNewAmount] = useState(0);
  const [amountText, setAmountText] = useState<string>(numberToVietnameseText(newAmount));

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value) || 0;
    setNewAmount(value);
    setAmountText(value > 0 ? numberToVietnameseText(value) : "");
  };

  const [newPeriod, setNewPeriod] = useState(() => {
    const existing = new Set(plan.items.map((i) => i.period));
    return computeNextFreeYM(existing);
  });

  const addRow = () => {
    const takenBefore = new Set(plan.items.map((i) => i.period));
    let periodToUse = newPeriod;
    if (takenBefore.has(periodToUse)) {
      periodToUse = computeNextFreeYM(takenBefore);
    }

    const newItem: PlanItem = {
      period: periodToUse,
      plannedAmount: newAmount,
    };

    onUpdatePlan({
      ...plan,
      items: [...plan.items, newItem],
    });

    setIsDialogOpen(false);
    const takenAfter = new Set([...takenBefore, periodToUse]);
    setNewPeriod(computeNextFreeYM(takenAfter));
    setNewAmount(0);
    setAmountText("");
  };


  function update(idx: number, patch: Partial<PlanItem>) {
    const items = [...plan.items];
    items[idx] = { ...items[idx], ...patch } as PlanItem;
    onUpdatePlan({ ...plan, items });
  }

  function remove(idx: number) {
    onUpdatePlan({ ...plan, items: plan.items.filter((_, i) => i !== idx) });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Kế hoạch giải ngân theo tháng</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center justify-between">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Can requiredPermission={PERMISSIONS.PLAN_CREATE} >
              <DialogTrigger asChild>
                <Button size="sm" className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-1" /> Thêm kế hoạch
                </Button>
              </DialogTrigger>
            </Can>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Thêm kế hoạch mới</DialogTitle>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <label htmlFor="period" className="text-left">
                    Thời gian
                  </label>
                  <MonthYearPicker value={newPeriod} onChange={setNewPeriod} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label htmlFor="amount" className="text-left">
                    Số tiền (VNĐ)
                  </label>
                  <Input
                    id="amount"
                    type="number"
                    min={0}
                    value={Number.isFinite(newAmount) ? newAmount : 0}
                    onChange={handleAmountChange}
                    className="col-span-3"
                  />
                </div>
                {amountText && (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label className="text-left">Bằng chữ</label>
                    <div className="col-span-3 text-sm text-gray-600">
                      {amountText}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Đóng</Button>
                </DialogClose>
                <Button onClick={addRow} disabled={!newPeriod || newAmount < 0}>
                  Thêm
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>


        <div className="overflow-x-auto">
          <Table className="min-w-[700px] sm:min-w-0">
            <TableHeader>
              <TableRow>
                <TableHead>Thời gian</TableHead>
                <TableHead className="text-right">Kế hoạch</TableHead>
                <TableHead className="text-right">Thực hiện (VNĐ)</TableHead>
                <TableHead className="text-right">(%) Hoàn Thành</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.items.map((it, idx) => {
                const act = actualByPeriod[it.period] || 0;
                const pct = it.plannedAmount
                  ? Math.min(100, Math.round((act / it.plannedAmount) * 100))
                  : 0;
                return (
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm sm:text-base">
                        <Calendar className="w-4 h-4" />
                        {it.period}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatMoney(it.plannedAmount)} VNĐ
                    </TableCell>
                    <TableCell className="text-right">
                      {formatMoney(act)} VNĐ
                    </TableCell>
                    <TableCell className="w-40 sm:w-56">
                      <div className="flex items-center gap-2">
                        <Progress value={pct} className="flex-1" />
                        <div className="text-[11px] sm:text-xs text-muted-foreground whitespace-nowrap">
                          {pct}%
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Can requiredPermission={PERMISSIONS.PLAN_DELETE}>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Xóa dòng"
                          onClick={() => remove(idx)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </Can>
                    </TableCell>
                  </TableRow>
                );
              })}
              {plan.items.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    Chưa có dòng kế hoạch.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {!hideSummary && (
          <div className={`grid grid-cols-1 ${statCols} gap-3 sm:gap-4`}>
            {isTask && budget !== undefined && (
              <Stat
                label="Ngân sách ban đầu"
                value={`${formatMoney(budget)} VNĐ`}
                muted
              />
            )}
            <Stat label="Tổng kế hoạch" value={`${formatMoney(totalPlan)} VNĐ`} />
            <Stat
              label="Tổng thực hiện"
              value={`${formatMoney(totalActual)} VNĐ`}
            />
            <Stat label="Tỷ lệ hoàn thành KH" value={`${pctTotal}%`} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, muted = false }: { muted?: boolean; label: string; value: string }) {
  return (
    <Card className={muted ? "bg-muted/80" : "bg-muted/30"}>
      <CardContent className="p-4">
        <div className="text-muted-foreground text-sm">{label}</div>
        <div className="text-xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}


export function ListTable({
  rows,
  onUpdate,
  onEdit,
  onDelete
}: {
  rows: DisbursementRequest[];
  onUpdate: (r: DisbursementRequest) => void;
  onEdit?: (r: DisbursementRequest) => void;
  onDelete?: (id: string, r?: DisbursementRequest) => void;
}) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<{
    id: string | number;
    url: string;
    name: string;
    type: FileExt;
  } | null>(null)
  const { projects, getById } = useProjects();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mã</TableHead>
          <TableHead>Tháng</TableHead>
          <TableHead>Dự án</TableHead>
          <TableHead>Đề nghị</TableHead>
          <TableHead>Phải trả</TableHead>
          <TableHead>% Hoàn thành</TableHead>
          <TableHead>Chứng từ</TableHead>
          <TableHead>Hành động</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={8} className="text-center text-muted-foreground">Chưa có đề nghị.</TableCell>
          </TableRow>
        )}
        {rows.map((r) => {
          const base = calcDisbursement(r.items, r.advanceDeduction);
          const factor = (r.completionPct ?? 100) / 100;

          const totals = {
            requested: base.requested * factor,
            tax: base.tax * factor,
            retention: base.retention * factor,
            payable: base.payable * factor,
          };

          return (
            <TableRow key={r.id}>
              <TableCell>{r.code}</TableCell>
              <TableCell>{r.period}</TableCell>
              <TableCell>{getById(r.projectId)?.name ?? "—"}</TableCell>



              <TableCell>{formatMoney(totals.requested)} VNĐ</TableCell>
              <TableCell className="font-medium">{formatMoney(totals.payable)} VNĐ</TableCell>

              <TableCell>
                <div className="min-w-40 flex items-center">
                  <Progress value={r.completionPct} className="flex-1 h-2" />
                  <span className="ml-2 text-xs text-muted-foreground">
                    {r.completionPct}%
                  </span>
                </div>
              </TableCell>

              <TableCell>
                {r.relatedDocuments && r.relatedDocuments.length > 0 ? (
                  <div className="flex flex-col gap-2 border border-gray-200 rounded-md p-2">
                    {r.relatedDocuments.map((doc, index) => {
                      const key = doc.id || index;
                      const href = getDownloadUrl(doc.url, doc.name);

                      return (
                        <div key={key} className="inline-flex items-center gap-2 w-full">
                          <a
                            href={href}
                            download={doc.name}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-1 border border-gray-200 rounded-md 
                         hover:bg-blue-50 hover:border-blue-400 transition-colors 
                         text-sm text-blue-700 max-w-[200px] w-full"
                            title="Tải về để xem"
                          >
                            <FileText className="w-4 h-4" />
                            <span className="truncate">{doc.name}</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Chưa có chứng từ</span>
                )}
              </TableCell>
              <TableCell className="text-right space-x-2">

                {onDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Xóa"

                    onClick={() => setConfirmId(r.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}

                {confirmId === r.id && (
                  <Dialog open onOpenChange={(v) => !v && setConfirmId(null)}>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Xác nhận xoá</DialogTitle>
                      </DialogHeader>
                      <p>Bạn có chắc muốn xoá "{r.code}"?</p>
                      <DialogFooter className="gap-2 sm:gap-0">
                        <DialogClose asChild>
                          <Button variant="outline">Huỷ</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={() => onDelete(r.id)}>Xoá</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </TableCell>
            </TableRow>
          );
        })}
        <FileViewerDialog
          open={isViewerOpen}
          onOpenChange={setIsViewerOpen}
          file={currentFile}
        />

      </TableBody>
    </Table>

  );

}




