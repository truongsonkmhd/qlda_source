import { useEffect, useState, useCallback } from "react";
import { UserDTO } from "@/types/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Copy } from "lucide-react";
import { UserTable } from "@/components/UserTable";
import userService from "@/services/userService";
import { Pagination } from "@/components/PaginationProps";
import { UserDialog } from "@/components/ui/UserDialog";
import { debounce } from "lodash";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export const DEFAULT_PASSWORD = "quanlyxaydung123";

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetUser, setResetUser] = useState<UserDTO | null>(null);

  const fetchUsers = useCallback(
    async (query: string, pageNo: number) => {
      setLoading(true);
      try {
        const res = await userService.getAllUsersWithSortBy(
          "fullName:asc",
          pageNo,
          pageSize,
          query.trim()
        );
        setUsers(res.users);
        setTotalPages(res.totalPages || 1);
      } catch (error) {
        console.error("Lỗi tải danh sách người dùng:", error);
        toast.error("Không thể tải danh sách người dùng. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    },
    [pageSize]
  );

  // Debounce input search
  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setDebouncedSearch(value);
      setPage(1);
    }, 500),
    []
  );

  useEffect(() => {
    handleSearchChange(search);
  }, [search, handleSearchChange]);

  useEffect(() => {
    fetchUsers(debouncedSearch, page);
  }, [page, debouncedSearch, fetchUsers]);

  // SAVE
  const handleSave = async (user: UserDTO): Promise<UserDTO | void> => {
    try {
      if (editingUser) {
        await userService.update(user.id, {
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          gender: user.gender,
          birthday: user.birthday.toString(),
          status: user.status,
          roleId: user.role.id ?? "",
        });
        toast.success("Cập nhật người dùng thành công!");
      } else {
        const createdUserId = await userService.create({
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          phone: user.phone,
          gender: user.gender,
          birthday: user.birthday.toString(),
          password: DEFAULT_PASSWORD,
          roleId: user.role.id ?? "",
        });
        toast.success("Thêm người dùng thành công!");
        return { ...user, id: createdUserId };
      }

      await fetchUsers(debouncedSearch, page);
      setOpenDialog(false);
      setEditingUser(null);
    } catch (error: any) {
      toast.error(error.message || "Đã xảy ra lỗi khi lưu người dùng.");
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async (id: string, username: string) => {
    try {
      await userService.changePassword(
        {
          id,
          password: DEFAULT_PASSWORD,
          confirmPassword: DEFAULT_PASSWORD,
        },
        true
      );
      const foundUser = users.find((u) => u.id === id) || null;
      setResetUser(foundUser);
      setResetDialogOpen(true);
    } catch (error) {
      toast.error("Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quản lý người dùng</h1>

        <Button
          variant="construction"
          className="sm:px-4"
          onClick={() => {
            setEditingUser(null);
            setOpenDialog(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" /> Thêm người dùng
        </Button>
      </div>

      <Input
        placeholder="Tìm kiếm theo họ tên hoặc email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p className="text-center text-muted-foreground py-6">
          Đang tải dữ liệu...
        </p>
      ) : (
        <UserTable
          users={users}
          onEdit={(u) => {
            setEditingUser(u);
            setOpenDialog(true);
          }}
          onResetPassword={handleResetPassword}
        />
      )}

      {totalPages > 1 && (
        <div className="flex justify-center mt-4">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <UserDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setEditingUser(null);
        }}
        onSave={handleSave}
        editingUser={editingUser}
      />

      {/* Dialog reset password */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Đặt lại mật khẩu thành công</DialogTitle>
          </DialogHeader>
          {resetUser && (
            <div className="space-y-2 py-3">
              <p>
                <strong>Tên tài khoản:</strong> {resetUser.username}
              </p>
              <p>
                <strong>Họ tên:</strong> {resetUser.fullName}
              </p>
              <p className="flex items-center gap-2">
                <strong>Mật khẩu mới:</strong>{" "}
                <span className="text-red-600 font-semibold">
                  {DEFAULT_PASSWORD}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(DEFAULT_PASSWORD);
                    toast.info("Đã sao chép mật khẩu!");
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </p>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setResetDialogOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
