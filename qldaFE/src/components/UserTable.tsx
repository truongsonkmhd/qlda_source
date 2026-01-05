import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, KeyRound } from "lucide-react";
import { UserDTO } from "@/types/user";
import {
    Tooltip,
    TooltipProvider,
    TooltipTrigger,
    TooltipContent,
} from "@/components/ui/tooltip";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
    users: UserDTO[];
    onEdit: (u: UserDTO) => void;
    onResetPassword: (id: string, username: string) => void;
}

export function UserTable({ users, onEdit, onResetPassword }: Props) {
    // === State cho Dialog xác nhận ===
    const [deleteUser, setDeleteUser] = useState<UserDTO | null>(null);
    const [resetUser, setResetUser] = useState<UserDTO | null>(null);

    return (
        <TooltipProvider>
            <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-muted">
                        <tr>
                            <th className="p-3">Họ tên</th>
                            <th className="p-3">Tên tài khoản</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">SĐT</th>
                            <th className="p-3">Giới tính</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3">Vai trò</th>
                            <th className="p-3 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-b hover:bg-muted/30">
                                <td className="p-3 font-medium">{u.fullName}</td>
                                <td className="p-3 font-medium text-blue-600 hover:underline">
                                    {u.username}
                                </td>
                                <td className="p-3">{u.email}</td>
                                <td className="p-3">{u.phone}</td>
                                <td className="p-3">
                                    {u.gender === "male"
                                        ? "Nam"
                                        : u.gender === "female"
                                            ? "Nữ"
                                            : "Khác"}
                                </td>
                                <td className="p-3">
                                    <Badge
                                        variant={
                                            u.status === "ACTIVE"
                                                ? "default"
                                                : u.status === "INACTIVE"
                                                    ? "secondary"
                                                    : "destructive"
                                        }
                                    >
                                        {u.status === "ACTIVE"
                                            ? "Hoạt động"
                                            : u.status === "INACTIVE"
                                                ? "Ngừng"
                                                : "Khóa"}
                                    </Badge>
                                </td>
                                <td className="p-3">{u.role?.name || "-"}</td>
                                <td className="p-3 flex gap-2 justify-end">
                                    {/*  Sửa */}
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button variant="outline" size="icon" onClick={() => onEdit(u)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Sửa thông tin</TooltipContent>
                                    </Tooltip>

                                    {/*  Reset mật khẩu */}
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => setResetUser(u)}
                                            >
                                                <KeyRound className="h-4 w-4 text-blue-600" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Đặt lại mật khẩu</TooltipContent>
                                    </Tooltip>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AlertDialog open={!!resetUser} onOpenChange={() => setResetUser(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Đặt lại mật khẩu</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc muốn đặt lại mật khẩu cho{" "}
                            <span className="font-semibold">{resetUser?.username}</span>? <br />
                            Mật khẩu mới sẽ trở về mặc định:
                            <span className="text-red-600 font-semibold ml-1">
                                "quanlyxaydung123"
                            </span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setResetUser(null)}>
                            Hủy
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                if (resetUser) onResetPassword(resetUser.id!, resetUser.username);
                                setResetUser(null);
                            }}
                        >
                            Xác nhận
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </TooltipProvider>
    );
}
