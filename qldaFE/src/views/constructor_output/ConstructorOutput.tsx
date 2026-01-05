import React, { useMemo, useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Calculator, TrendingUp, FolderKanban, Download } from "lucide-react";
import { format, isValid } from "date-fns";
import { addItem, ItemBase, listenItems } from "@/services/constructionItemService";
import Can from "@/components/auth/Can";
import { PERMISSIONS } from "@/config/permissions";

export type Period = string;

type PlanItem = ItemBase & { kind: "plan" };
type ActualItem = ItemBase & { kind: "actual" };

const fmtMoney = (v: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(v);

const valueOf = (q: number, price: number) => q * price;

const toMonthLabel = (period: Period): string => {
  if (!period || typeof period !== "string") return "Invalid Period";
  const [y, m] = period.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return "Invalid Period";
  const date = new Date(y, (m - 1) % 12, 1);
  return isValid(date) ? format(date, "MM/yyyy") : "Invalid Period";
};

function groupBy<T>(items: T[], keyFn: (i: T) => string): Record<string, T[]> {
  return items.reduce((acc, it) => {
    const k = keyFn(it);
    acc[k] ||= [];
    acc[k].push(it);
    return acc;
  }, {} as Record<string, T[]>);
}

function mergeForTable(plan: PlanItem[], actual: ActualItem[], period: Period) {
  const p = plan.filter((i) => i.period === period);
  const a = actual.filter((i) => i.period === period);
  const byWorkPlan = groupBy(p, (i) => i.work);
  const byWorkActual = groupBy(a, (i) => i.work);
  const works = Array.from(new Set([...Object.keys(byWorkPlan), ...Object.keys(byWorkActual)]));

  return works.map((work) => {
    const pItem = byWorkPlan[work]?.[0];
    const aItem = byWorkActual[work]?.[0];
    const unit = pItem?.unit || aItem?.unit || "";
    const planQty = pItem?.quantity ?? 0;
    const planVal = valueOf(planQty, pItem?.unitPrice ?? 0);
    const actQty = aItem?.quantity ?? 0;
    const actVal = valueOf(actQty, aItem?.unitPrice ?? pItem?.unitPrice ?? 0);
    const pct = planVal > 0 ? Math.min(100, Math.round((actVal / planVal) * 100)) : actVal > 0 ? 100 : 0;
    return { work, unit, planQty, planVal, actQty, actVal, pct };
  });
}

export default function ConstructionOutputDashboard() {
  const [items, setItems] = useState<ItemBase[]>([]);
  const [viewMode, setViewMode] = useState<"value" | "quantity">("value");
  const [openAdd, setOpenAdd] = useState(false);
  const [addKind, setAddKind] = useState<"plan" | "actual">("plan");
  const [newPeriod, setNewPeriod] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Thêm trạng thái loading
  const [form, setForm] = useState<ItemBase>({
    id: "",
    work: "",
    unit: "m3",
    quantity: 0,
    unitPrice: 0,
    period: "",
    kind: "plan",
  });

  useEffect(() => {
    const unsubscribe = listenItems((fetchedItems) => {
      setItems(fetchedItems);
      setIsLoading(false); // Dữ liệu đã tải xong
    });
    return () => unsubscribe();
  }, []);

  const plan = useMemo(() => items.filter((item) => item.kind === "plan") as PlanItem[], [items]);
  const actual = useMemo(() => items.filter((item) => item.kind === "actual") as ActualItem[], [items]);

  const validPeriods = useMemo(() => {
    return Array.from(new Set(items.map((i) => i.period)))
      .filter((p): p is Period => p && typeof p === "string" && p.match(/^\d{4}-\d{2}$/) !== null)
      .sort();
  }, [items]);

  const [period, setPeriod] = useState<Period | "">("");

  // Đặt period mặc định khi validPeriods có dữ liệu
  useEffect(() => {
    if (validPeriods.length > 0 && !period) {
      setPeriod(validPeriods[0]);
    }
  }, [validPeriods, period]);

  const tableRows = useMemo(() => mergeForTable(plan, actual, period), [plan, actual, period]);

  const totals = useMemo(() => {
    const planPeriod = plan.filter((i) => i.period === period);
    const actualPeriod = actual.filter((i) => i.period === period);
    const planTotalVal = planPeriod.reduce((s, i) => s + valueOf(i.quantity, i.unitPrice), 0);
    const actualTotalVal = actualPeriod.reduce((s, i) => s + valueOf(i.quantity, i.unitPrice), 0);
    const pct = planTotalVal > 0 ? Math.min(100, Math.round((actualTotalVal / planTotalVal) * 100)) : actualTotalVal > 0 ? 100 : 0;
    const variance = actualTotalVal - planTotalVal;
    const planTotalQty = planPeriod.reduce((s, i) => s + i.quantity, 0);
    const actualTotalQty = actualPeriod.reduce((s, i) => s + i.quantity, 0);

    return { planTotalVal, actualTotalVal, pct, variance, planTotalQty, actualTotalQty };
  }, [plan, actual, period]);

  const resetForm = () => {
    setForm({
      id: "",
      work: "",
      unit: "m3",
      quantity: 0,
      unitPrice: 0,
      period: period,
      kind: addKind,
    });
    setNewPeriod("");
  };

  useEffect(() => {
    if (openAdd) {
      resetForm();
    }
  }, [openAdd]);

  const handleAddItem = async () => {
    let finalPeriod = form.period;
    if (form.period === "new") {
      if (!newPeriod || !newPeriod.match(/^\d{4}-\d{2}$/)) {
        alert("Kỳ mới phải có định dạng YYYY-MM (VD: 2025-10)");
        return;
      }
      const [y, m] = newPeriod.split("-").map(Number);
      if (!y || !m || m < 1 || m > 12) {
        alert("Kỳ không hợp lệ. Tháng phải từ 01 đến 12.");
        return;
      }
      finalPeriod = newPeriod;
    }

    try {
      await addItem({ ...form, period: finalPeriod, kind: addKind });
      setOpenAdd(false);
      setNewPeriod("");
      setPeriod(finalPeriod);
      resetForm();
    } catch (error) {
      console.error("Error adding item:", error);
      alert("Lỗi khi lưu. Vui lòng thử lại.");
    }
  };

  // Hiển thị trạng thái loading khi dữ liệu chưa sẵn sàng
  if (isLoading) {
    return (
      <Card className="p-4 md:p-6">
        <div className="text-center">Đang tải dữ liệu...</div>
      </Card>
    );
  }

  return (
    <Card className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Sản lượng thi công</h1>
          <p className="text-sm text-muted-foreground">So sánh Kế hoạch vs. Thực tế theo kỳ và hạng mục</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Xuất báo cáo
          </Button>
          <Can requiredPermission={PERMISSIONS.SAN_LUONG_THI_CONG_CREATE}>
            <Button className="gap-2" onClick={() => setOpenAdd(true)}>
              <Plus className="w-4 h-4" /> Thêm dòng
            </Button>
          </Can>
        </div>
      </div>

      <Card className="border-dashed">
        <CardContent className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Kỳ báo cáo</Label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn kỳ" />
              </SelectTrigger>
              <SelectContent>
                {validPeriods.map((p) => (
                  <SelectItem key={p} value={p}>
                    {toMonthLabel(p)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Chế độ hiển thị</Label>
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="value" className="gap-2">
                  <Calculator className="w-4 h-4" /> Giá trị (VNĐ)
                </TabsTrigger>
                <TabsTrigger value="quantity" className="gap-2">
                  <FolderKanban className="w-4 h-4" /> Khối lượng
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="space-y-2">
            <Label>Ghi chú</Label>
            <div className="text-sm text-muted-foreground">
              Sản lượng = Khối lượng × Đơn giá. Dùng để theo dõi tiến độ và thanh toán.
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Kế hoạch kỳ {toMonthLabel(period)}</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {viewMode === "value" ? fmtMoney(totals.planTotalVal) : `${totals.planTotalQty}`}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Thực tế kỳ {toMonthLabel(period)}</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {viewMode === "value" ? fmtMoney(totals.actualTotalVal) : `${totals.actualTotalQty}`}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Hoàn thành
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-2">{totals.pct}%</div>
            <Progress value={totals.pct} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Chênh lệch</CardTitle>
          </CardHeader>
          <CardContent
            className={`text-2xl font-semibold ${totals.variance === 0 ? "" : totals.variance > 0 ? "text-green-600" : "text-red-600"}`}
          >
            {fmtMoney(totals.variance)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bảng chi tiết kỳ {toMonthLabel(period)}</CardTitle>
          <CardDescription>Khối lượng, đơn giá, giá trị và % hoàn thành theo hạng mục</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[28%]">Hạng mục</TableHead>
                <TableHead className="w-[10%]">Đơn vị</TableHead>
                <TableHead className="text-right">Khối lượng kế hoạch</TableHead>
                <TableHead className="text-right">Giá tiền kế hoạch</TableHead>
                <TableHead className="text-right">Khối lượng thực tế</TableHead>
                <TableHead className="text-right">Giá tiền thực tế</TableHead>
                <TableHead className="w-[18%]">Hoàn thành</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableRows.map((r) => (
                <TableRow key={r.work}>
                  <TableCell className="font-medium">{r.work}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{r.unit}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{r.planQty}</TableCell>
                  <TableCell className="text-right">{fmtMoney(r.planVal)}</TableCell>
                  <TableCell className="text-right">{r.actQty}</TableCell>
                  <TableCell className="text-right">{fmtMoney(r.actVal)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Progress className="w-full" value={r.pct} />
                      <span className="text-xs text-muted-foreground w-[36px] text-right">{r.pct}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={openAdd} onOpenChange={(open) => {
        setOpenAdd(open);
        if (!open) {
          setNewPeriod("");
        }
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Thêm dòng {addKind === "plan" ? "Kế hoạch" : "Thực tế"}</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Loại</Label>
              <Select value={addKind} onValueChange={(v) => {
                setAddKind(v as any);
                setForm((f) => ({ ...f, kind: v as any }));
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="plan">Kế hoạch</SelectItem>
                  <SelectItem value="actual">Thực tế</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Kỳ</Label>
              <Select value={form.period} onValueChange={(v) => setForm((f) => ({ ...f, period: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn kỳ" />
                </SelectTrigger>
                <SelectContent>
                  {validPeriods.map((p) => (
                    <SelectItem key={p} value={p}>
                      {toMonthLabel(p)}
                    </SelectItem>
                  ))}
                  <SelectItem value="new">Thêm kỳ mới</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.period === "new" && (
              <div className="space-y-2 md:col-span-2">
                <Label>Kỳ mới (YYYY-MM)</Label>
                <Input
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value)}
                  placeholder="VD: 2025-10"
                />
              </div>
            )}

            <div className="space-y-2 md:col-span-2">
              <Label>Hạng mục</Label>
              <Input
                value={form.work}
                onChange={(e) => setForm((f) => ({ ...f, work: e.target.value }))}
                placeholder="VD: Bê tông sàn"
              />
            </div>

            <div className="space-y-2">
              <Label>Đơn vị</Label>
              <Input
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                placeholder="m3 / m2 / tấn..."
              />
            </div>

            <div className="space-y-2">
              <Label>Đơn giá (VNĐ)</Label>
              <Input
                type="number"
                value={form.unitPrice}
                onChange={(e) => setForm((f) => ({ ...f, unitPrice: Number(e.target.value) || 0 }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Khối lượng</Label>
              <Input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) || 0 }))}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpenAdd(false)}>
              Huỷ
            </Button>
            <Button onClick={handleAddItem} disabled={!form.work || form.quantity <= 0 || form.unitPrice <= 0}>
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <footer className="text-xs text-muted-foreground pt-2">
        Gợi ý: Chuyển sang tab "Khối lượng" để xem sản lượng theo hiện vật. Xuất báo cáo để đính kèm hồ sơ thanh toán.
      </footer>
    </Card>
  );
}