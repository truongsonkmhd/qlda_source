import { NavLink, useLocation } from "react-router-dom";
import {
  Building,
  FolderKanban,
  FileText,
  BarChart3,
  HardHat,
  DollarSign,
  User,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Permission, PERMISSIONS } from "@/config/permissions";
import Can from "../auth/Can";
import { PATHS } from "@/constants/paths";

const navigationItems: {
  title: string;
  url: string;
  icon: React.ElementType;
  requiredPermission: Permission;
}[] = [
    { title: "Bảng Điều Khiển", url: "/dashboard", icon: BarChart3, requiredPermission: PERMISSIONS.DASHBOARD_VIEW },
    { title: "Dự Án", url: "/projects", icon: Building, requiredPermission: PERMISSIONS.PROJECT_VIEW },
    { title: "Công Việc", url: "/tasks", icon: FolderKanban, requiredPermission: PERMISSIONS.TASK_VIEW },
    { title: "Giải Ngân", url: "/disbursement", icon: DollarSign, requiredPermission: PERMISSIONS.DISBURSEMENT_VIEW },
    { title: "Quản lý giai đoạn mẫu", url: "/phases", icon: HardHat, requiredPermission: PERMISSIONS.PHASE_TEMPLATE_MANAGE },
    { title: "Thống kê, báo cáo", url: "/reports", icon: FileText, requiredPermission: PERMISSIONS.REPORT_VIEW },
    { title: "Quản lý nhân viên", url: "/management-member", icon: User, requiredPermission: PERMISSIONS.MANAGEMENT_USERS_ACTION }

  ];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === PATHS.DASHBOARD) {
      return currentPath === path;
    }
    return currentPath.startsWith(path);
  };

  const getNavClassName = (path: string) =>
    isActive(path)
      ? "bg-blue-100 text-blue-600 font-medium  rounded-md border-r-2 border-r-blue-600 "
      : "hover:bg-blue-50  border border-transparent rounded-md ";

  return (
    <Sidebar className={isCollapsed ? "w-16" : "w-64"} collapsible="icon">
      <SidebarContent className="bg-card border-r border-border">
        {/* Logo section */}
        <div className="h-16 flex items-center px-4 border-b border-border">
          {!isCollapsed && (
            <div className="flex flex-col leading-tight">
              <span className="font-semibold text-sm text-foreground">
                Quản Lý Dự Án
              </span>
              <span className="text-xs text-muted-foreground">v1.0</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <Can key={item.title} requiredPermission={item.requiredPermission}>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={getNavClassName(item.url)}
                      >
                        <item.icon className="w-4 h-4" />
                        {!isCollapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </Can>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
