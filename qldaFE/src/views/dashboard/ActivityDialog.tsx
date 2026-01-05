import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState, useMemo } from "react";
import { useUserHistoryActivities } from "@/hooks/useUserHistoryActivities";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { removeVietnameseTones } from "@/utils/format";

interface ActivityDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ActivityDialog({ open, onClose }: ActivityDialogProps) {
  const [inputValue, setInputValue] = useState(""); // giá trị người nhập
  const [searchKey, setSearchKey] = useState(""); // giá trị được dùng để tìm khi nhấn nút

  const normalizedSearchKey = searchKey.trim().toLowerCase();
  const { activities, isLoading, page, setPage, totalPages } =
    useUserHistoryActivities(0, 10, open, normalizedSearchKey);

  const filteredActivities = useMemo(() => {
    const key = removeVietnameseTones(searchKey.trim().toLowerCase());
    if (!key) return activities;

    return activities.filter((a) => {
      const fullName = removeVietnameseTones(a?.fullName?.toLowerCase() || "");
      const action = removeVietnameseTones(a?.action?.toLowerCase() || "");
      return fullName.includes(key) || action.includes(key);
    });
  }, [activities, searchKey]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[900px] h-[80vh] max-w-none flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Toàn bộ hoạt động
          </DialogTitle>
        </DialogHeader>

        {/* Thanh tìm kiếm có nút */}
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm theo tên hoặc hành động..."
              className="pl-9"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setSearchKey(inputValue);
              }}
            />
          </div>
          <Button onClick={() => setSearchKey(inputValue)}>Tìm</Button>
        </div>

        {/* Danh sách hoạt động */}
        <div className="flex-1 overflow-y-auto border rounded-md p-3 space-y-3">
          {isLoading ? (
            <p className="text-muted-foreground text-sm py-4">
              Đang tải dữ liệu...
            </p>
          ) : filteredActivities.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Không có hoạt động nào.
            </p>
          ) : (
            filteredActivities.map((act, i) => (
              <div key={i} className="border-b pb-2">
                <span className="font-medium">{act.fullName}</span> {act.action}
                <div className="text-muted-foreground text-xs">
                  {act.createdAt
                    ? format(new Date(act.createdAt), "HH:mm dd/MM/yyyy", {
                        locale: vi,
                      })
                    : "—"}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Phân trang */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center pt-3">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(p - 1, 0))}
            >
              Trang trước
            </Button>
            <span className="text-sm text-muted-foreground">
              Trang {page + 1} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
            >
              Trang sau
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
