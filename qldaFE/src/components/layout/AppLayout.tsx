import { useEffect, useState, useMemo } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  LogOut,
  User as UserIcon,
  Mail,
  CalendarDays,
  Phone,
  AtSign,
  BadgeCheck,
  Shield,
  Lock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import userService from "@/services/userService";
import { Gender, UserDTO } from "@/types/user";
import { DatePicker } from "antd";
import viVN from "antd/es/date-picker/locale/vi_VN";
import dayjs from "dayjs";

export function AppLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />

        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-50 h-16 border-b border-border bg-card flex items-center px-6 gap-4">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold text-foreground">
              Quản Lý Dự Án Xây Dựng
            </h1>

            <div className="ml-auto flex items-center gap-4">
              <UserMenu />
            </div>
          </header>

          <main className="flex-1 p-6 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function UserMenu() {
  const { user, logout, setUser } = useAuth(); //  thêm setUser ở đây
  const navigate = useNavigate();

  const [openProfile, setOpenProfile] = useState(false);
  const [openChangePwd, setOpenChangePwd] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const [openEditProfile, setOpenEditProfile] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    birthday: user?.birthday
      ? new Date(user.birthday).toISOString().split("T")[0]
      : "",
    gender: user?.gender || "",
    email: user?.email || "",
  });

  const handleEditProfile = async () => {
    try {
      const payload = {
        fullName: formData.fullName,
        phone: formData.phone,
        birthday: formData.birthday, // backend nhận string yyyy-MM-dd
        gender: formData.gender as Gender,
      };

      const updated = await userService.update(user.id, payload);

      const mergedUser = {
        ...user,
        ...updated,
        id: updated.id || user.id,
        role: updated.role || user.role,
        gender: updated.gender,
        birthday:
          typeof updated.birthday === "string"
            ? new Date(updated.birthday)
            : updated.birthday,
      };

      setUser(mergedUser as any);
      localStorage.setItem("user", JSON.stringify(mergedUser));
      toast.success("Cập nhật thông tin thành công!");
      setOpenEditProfile(false);
    } catch (err) {
      console.error("Lỗi cập nhật thông tin:", err);
      toast.error("Cập nhật thất bại!");
    }
  };

  useEffect(() => {
    setFormData({
      fullName: user?.fullName || "",
      phone: user?.phone || "",
      birthday: user?.birthday
        ? new Date(user.birthday).toISOString().split("T")[0]
        : "",
      gender: user?.gender || "",
      email: user?.email || "",
    });
  }, [user]);

  const displayName =
    user?.fullName || user?.email?.split("@")[0] || "Người dùng";
  const email = user?.email || "";
  const initials = useMemo(() => {
    const n = (user?.fullName || email || "U").trim();
    const parts = n.split(/\s+/);
    return (
      (parts[0]?.[0] || "U").toUpperCase() + (parts[1]?.[0] || "").toUpperCase()
    );
  }, [user, email]);

  const handleLogout = () => {
    const logoutPromise = logout();
    toast.promise(logoutPromise, {
      loading: "Đang đăng xuất...",
      success: () => {
        navigate("/auth", { replace: true });
        return "Đã đăng xuất thành công!";
      },
      error: (err) => {
        console.error("Logout failed:", err);
        return "Đăng xuất thất bại, vui lòng thử lại.";
      },
    });
  };

  //  Hàm đổi mật khẩu đã fix logic
  const handleChangePassword = async () => {
    if (!password || !confirmPwd) {
      toast.error("Vui lòng nhập đầy đủ mật khẩu mới và xác nhận!");
      return;
    }
    if (password !== confirmPwd) {
      toast.error("Mật khẩu xác nhận không khớp!");
      return;
    }

    try {
      await userService.changePassword(
        {
          id: user?.id ?? "",
          password,
          confirmPassword: confirmPwd,
        },
        false
      );

      toast.success("Đổi mật khẩu thành công!");
      setOpenChangePwd(false);
      const updatedUser = { ...user, isFirstLogin: false };
      setUser?.(updatedUser); // cập nhật trong context
      localStorage.setItem("user", JSON.stringify(updatedUser)); // lưu localStorage
    } catch (error) {
      console.error("Lỗi đổi mật khẩu:", error);
      toast.error("Đổi mật khẩu thất bại!");
    }
  };

  return (
    <>
      {/* Dropdown menu user */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 rounded-full px-2 py-1 hover:bg-muted transition">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-sm">{initials}</AvatarFallback>
            </Avatar>
            <span className="hidden sm:inline text-sm font-medium">
              {displayName}
            </span>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="font-semibold">{displayName}</span>
            {email && (
              <span className="text-xs text-muted-foreground">{email}</span>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setOpenProfile(true)}>
            <UserIcon className="mr-2 h-4 w-4" />
            Thông tin tài khoản
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleLogout}
            className="text-red-600 focus:text-red-600"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* === Dialog hồ sơ === */}
      <Dialog open={openProfile} onOpenChange={setOpenProfile}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              Thông tin người dùng
            </DialogTitle>
            <DialogDescription>
              Hồ sơ chi tiết tài khoản của bạn
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-3 py-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="text-center space-y-1">
              <div className="text-lg font-semibold">{displayName}</div>
              {email && (
                <div className="text-sm text-muted-foreground">{email}</div>
              )}
              {user?.role && (
                <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                  {user.role.name?.toUpperCase()}
                </span>
              )}
            </div>
          </div>

          {/* Thông tin chi tiết */}
          <div className="space-y-3 border-t pt-4">
            {user?.email && (
              <div className="flex items-center gap-2">
                <AtSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Email:</span>
                <span className="font-medium text-foreground">
                  {user.email}
                </span>
              </div>
            )}

            {user?.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Số điện thoại:</span>
                <span className="font-medium text-foreground">
                  {user.phone}
                </span>
              </div>
            )}

            {user?.birthday && (
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Ngày sinh:</span>
                <span className="font-medium text-foreground">
                  {new Date(user.birthday).toLocaleDateString("vi-VN")}
                </span>
              </div>
            )}

            {user?.gender && (
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Giới tính:</span>
                <span className="font-medium text-foreground">
                  {user.gender === "male"
                    ? "Nam"
                    : user.gender === "female"
                    ? "Nữ"
                    : "Khác"}
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setOpenProfile(false)}>
              Đóng
            </Button>
            <Button onClick={() => setOpenEditProfile(true)}>Chỉnh sửa</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* === Dialog chỉnh sửa hồ sơ === */}
      <Dialog open={openEditProfile} onOpenChange={setOpenEditProfile}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa thông tin</DialogTitle>
            <DialogDescription>
              Cập nhật hồ sơ cá nhân của bạn.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            <div>
              <label className="text-sm font-medium">Họ và tên</label>
              <Input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Số điện thoại</label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Ngày sinh</label>
              <DatePicker
                className="w-full"
                locale={viVN}
                format="DD/MM/YYYY"
                value={formData.birthday ? dayjs(formData.birthday) : null}
                onChange={(date) =>
                  setFormData({
                    ...formData,
                    birthday: date ? date.format("YYYY-MM-DD") : "",
                  })
                }
                placeholder="Chọn ngày sinh"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Email</label>
              <Input
                type="text"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Giới tính</label>
              <select
                className="w-full border rounded-md h-9 px-2"
                value={formData.gender}
                onChange={(e) =>
                  setFormData({ ...formData, gender: e.target.value })
                }
              >
                <option value="">-- Chọn giới tính --</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenEditProfile(false)}>
              Hủy
            </Button>
            <Button onClick={handleEditProfile}>Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === Dialog đổi mật khẩu (hiện khi isFistLogin = true) === */}
      <Dialog open={openChangePwd} onOpenChange={setOpenChangePwd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Lock className="w-5 h-5" /> Đổi mật khẩu lần đầu
            </DialogTitle>
            <DialogDescription>
              Vui lòng đổi mật khẩu để bảo mật tài khoản của bạn.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            <div>
              <label className="text-sm font-medium">Mật khẩu mới</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu mới"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Xác nhận mật khẩu</label>
              <Input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenChangePwd(false)}>
              Hủy
            </Button>
            <Button onClick={handleChangePassword}>Đổi mật khẩu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
