import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { RoleResponse, UserDTO } from "@/types/user";
import roleService from "@/services/roleService";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { DEFAULT_PASSWORD } from "@/views/pages/UserManagementPage";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import viVN from "antd/es/date-picker/locale/vi_VN";
import { o } from "node_modules/framer-motion/dist/types.d-Cjd591yU";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (user: UserDTO) => Promise<UserDTO | void>; // sửa onSave trả về user mới
  editingUser?: UserDTO | null;
}

export function UserDialog({ open, onClose, onSave, editingUser }: Props) {
  const [form, setForm] = useState<UserDTO>(
    editingUser ?? {
      fullName: "",
      username: "",
      email: "",
      phone: "",
      gender: "male",
      birthday: "",
      status: "ACTIVE",
      role: { id: "", name: "", code: "" },
    }
  );

  const [roles, setRoles] = useState<RoleResponse[]>([]);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdUser, setCreatedUser] = useState<UserDTO | null>(null);

  useEffect(() => {
    if (editingUser) setForm(editingUser);
    else
      setForm({
        fullName: "",
        username: "",
        email: "",
        phone: "",
        gender: "male",
        birthday: "",
        status: "ACTIVE",
        role: { id: "", name: "", code: "" },
      });
  }, [editingUser]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await roleService.getAll();
        setRoles(res);
      } catch (error) {
        console.error("Lỗi tải danh sách vai trò:", error);
      }
    };
    fetchRoles();
  }, []);

  const handleSaveClick = async () => {
    if (!editingUser) {
      if (!form.username.trim()) {
        toast.error("Tên tài khoản là bắt buộc!");
        return;
      }
      if (!form.fullName.trim()) {
        toast.error("Họ tên là bắt buộc!");
        return;
      }
      if (!form.role?.id) {
        toast.error("Vui lòng chọn vai trò!");
        return;
      }
      if (!form.email.trim()) {
        toast.error("Vui lòng nhập email!");
        return;
      }
      if (!form.phone.trim()) {
        toast.error("Vui lòng nhập số điện thoại!");
        return;
      }
    } else {
      if (!form.fullName.trim()) {
        toast.error("Họ tên là bắt buộc!");
        return;
      }
    }

    const userSaved = await onSave(form);
    if (userSaved) {
      onClose();
      setForm({
        fullName: "",
        username: "",
        email: "",
        phone: "",
        gender: "male",
        birthday: "",
        status: "ACTIVE",
        role: { id: "", name: "", code: "" },
      });
    }
    if (!editingUser && userSaved) {
      setCreatedUser(userSaved);
      setShowSuccessDialog(true);
      onClose();
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "Cập nhật người dùng" : "Thêm người dùng"}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Tên tài khoản <span className="text-red-500">*</span>
              </Label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Nhập tên tài khoản"
                disabled={!!editingUser}
              />
            </div>

            <div className="space-y-2">
              <Label>
                Họ tên <span className="text-red-500">*</span>
              </Label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Nhập họ tên"
              />
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Nhập email"
              />
            </div>

            <div className="space-y-2">
              <Label>Số điện thoại</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Nhập số điện thoại"
              />
            </div>

            <div className="space-y-2">
              <Label>Ngày sinh</Label>
              <DatePicker
                className="w-full"
                locale={viVN}
                format="DD/MM/YYYY"
                value={form.birthday ? dayjs(form.birthday) : null}
                onChange={(date) => {
                  setForm({
                    ...form,
                    birthday: date ? date.format("YYYY-MM-DD") : "",
                  });
                }}
              />
            </div>

            <div className="space-y-2">
              <Label>Giới tính</Label>
              <Select
                value={form.gender}
                onValueChange={(v) =>
                  setForm({ ...form, gender: v as UserDTO["gender"] })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn giới tính" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Nam</SelectItem>
                  <SelectItem value="female">Nữ</SelectItem>
                  <SelectItem value="other">Khác</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as UserDTO["status"] })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Hoạt động</SelectItem>
                  <SelectItem value="INACTIVE">Ngừng hoạt động</SelectItem>
                  <SelectItem value="BLOCKED">Khóa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>
                Vai trò <span className="text-red-500">*</span>
              </Label>
              <Select
                value={form.role?.id ?? ""}
                onValueChange={(v) =>
                  setForm({
                    ...form,
                    role: { ...form.role, id: v },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id ?? ""}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button onClick={handleSaveClick}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === Dialog hiển thị thông tin tài khoản vừa tạo === */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tài khoản đã được tạo thành công!</DialogTitle>
          </DialogHeader>
          {createdUser && (
            <div className="space-y-3 py-2">
              <p>
                <strong>Họ tên:</strong> {createdUser.fullName}
              </p>

              <p>
                <strong>Tên đăng nhập:</strong>{" "}
                <span className="text-primary font-semibold">
                  {createdUser.username}
                </span>
              </p>
              <p>
                <strong>Email:</strong> {createdUser.email || "—"}
              </p>
              <p className="flex items-center gap-2">
                <strong>Mật khẩu mặc định:</strong>{" "}
                <span className="font-semibold text-red-600">
                  {DEFAULT_PASSWORD}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText("quanlyxaydung123");
                    toast.success("Đã sao chép mật khẩu!");
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </p>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowSuccessDialog(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
