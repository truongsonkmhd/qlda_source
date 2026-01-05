import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { PATHS } from "@/constants/paths";

export default function AuthScreen() {
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 p-4">
      <Card className="w-full max-w-4xl overflow-hidden border-0 shadow-2xl rounded-3xl">
        <div className="grid md:grid-cols-2 relative">
          {/* FORM LOGIN */}
          <CardContent className="order-1 md:order-2 p-8 md:p-12">
            <div className="max-w-md mx-auto">
              <div className="mb-6">
                <h2 className="text-3xl font-semibold tracking-tight text-slate-800">
                  Đăng nhập
                </h2>
                <p className="text-slate-500 mt-1">
                  Vui lòng nhập thông tin để truy cập hệ thống
                </p>
              </div>
              <SignIn />
            </div>
          </CardContent>

          {/* PANEL INFO */}
          <div className="order-2 md:order-1 relative overflow-hidden bg-gradient-to-b from-blue-600 to-indigo-600 text-white p-10 md:p-12">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,white,transparent_60%)]" />
            <div className="relative z-10 h-full flex flex-col justify-center space-y-6">
              <h3 className="text-2xl md:text-3xl font-semibold">
                Chào mừng bạn trở lại!
              </h3>
              <p className="text-sm text-white/90 max-w-sm">
                Đăng nhập để quản lý dự án, theo dõi tiến độ thi công và cập
                nhật kế hoạch giải ngân nhanh chóng.
              </p>
              <div className="pointer-events-none absolute -right-24 -bottom-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SignIn() {
  const [remember, setRemember] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("auth_remember_me");
      return saved === "true";
    }
    return false;
  });
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const rememberedUsername =
    remember && typeof window !== "undefined"
      ? window.localStorage.getItem("auth_username") || ""
      : "";

  const [autoCompleteProps, setAutoCompleteProps] = useState({
    username: "new-password",
    password: "new-password",
  });

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);

        const fd = new FormData(e.currentTarget);
        const username = String(fd.get("username") || "");
        const password = String(fd.get("password") || "");

        if (!username || !password) {
          setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
          return;
        }

        const payload = {
          username,
          password,
          isRememberMe: remember,
        };

        toast.promise(login(payload), {
          loading: "Đang đăng nhập...",
          success: () => {
            if (remember) {
              localStorage.setItem("auth_remember_me", "true");
              localStorage.setItem("auth_username", username);
            } else {
              localStorage.removeItem("auth_remember_me");
              localStorage.removeItem("auth_username");
            }

            navigate(PATHS.DASHBOARD, { replace: true });
            return "Đăng nhập thành công!";
          },
          error: (err: any) => {
            const msg =
              err.detail || "Tên đăng nhập hoặc mật khẩu không chính xác.";
            setError(msg);
            return msg;
          },
        });
      }}
    >
      {/* Username */}
      <div className="space-y-2">
        <Label htmlFor="si-username">Tên đăng nhập</Label>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-slate-400" />
          <Input
            id="si-username"
            name="username"
            type="text"
            placeholder="nguyenvana"
            defaultValue={rememberedUsername}
            required
            autoComplete={autoCompleteProps.username}
            onFocus={() =>
              setAutoCompleteProps((p) => ({ ...p, username: "username" }))
            }
          />
        </div>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="si-pass">Mật khẩu</Label>
        <div className="relative flex items-center gap-2">
          <Lock className="w-4 h-4 text-slate-400" />
          <Input
            id="si-pass"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            required
            autoComplete={autoCompleteProps.password}
            onFocus={() =>
              setAutoCompleteProps((p) => ({
                ...p,
                password: "current-password",
              }))
            }
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 text-slate-400 hover:text-slate-600"
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Remember */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Checkbox
            checked={remember}
            onCheckedChange={(v) => setRemember(Boolean(v))}
          />
          Ghi nhớ đăng nhập
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button className="w-full rounded-full font-medium" type="submit">
        Đăng nhập
      </Button>
    </motion.form>
  );
}
