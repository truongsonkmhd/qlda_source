import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/timeline" element={<div>Trang Tiến Độ (Sắp Ra Mắt)</div>} />
            <Route path="/documents" element={<div>Trang Tài Liệu (Sắp Ra Mắt)</div>} />
            <Route path="/team" element={<div>Trang Nhóm (Sắp Ra Mắt)</div>} />
            <Route path="/discussions" element={<div>Trang Thảo Luận (Sắp Ra Mắt)</div>} />
            <Route path="/templates" element={<div>Trang Mẫu (Sắp Ra Mắt)</div>} />
            <Route path="/reports" element={<div>Trang Báo Cáo (Sắp Ra Mắt)</div>} />
            <Route path="/tools" element={<div>Trang Công Cụ (Sắp Ra Mắt)</div>} />
            <Route path="/settings" element={<div>Trang Cài Đặt (Sắp Ra Mắt)</div>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
