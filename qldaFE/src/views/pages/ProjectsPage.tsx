import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	AlertTriangle,
	CheckCircle,
	Clock,
	DollarSign,
	FileDown,
	Filter,
	Hammer,
	Plus,
	Search,
} from "lucide-react";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { projectStatusConfig } from "@/config/projectStatusConfig";
import { useProjectList } from "@/hooks/project/useProjectList";
import { ProjectCard } from "../projects/ProjectCard";
import { useAuth } from "@/context/AuthContext";
import Can from "@/components/auth/Can";
import { PERMISSIONS } from "@/config/permissions";
import { contractorTypeOptions } from "../config/contractorTypeConfig";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export default function ProjectsPage() {
	const {
		searchTerm,
		setSearchTerm,
		statusFilter,
		setStatusFilter,
		contractorTypeFilter,
		setContractorTypeFilter,
		isLoading,
		projects,
		filteredProjects,
		confirmState,
		setConfirmState,
		exportDashboardXlsx,
		handleCreateProject,
		handleViewProject,
		handleEditProject,
		handleCopyProject,
		handleDeleteProject,
	} = useProjectList();

	const { hasPermission } = useAuth();

	const [searchParams] = useSearchParams();

	useEffect(() => {
		const statusFromUrl = searchParams.get("status");

		if (statusFromUrl) {
			setStatusFilter(statusFromUrl);
		}
	}, []);

	return (
		<>
			<div className="space-y-6 px-3 sm:px-0">
				{/* Header */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
					<div className="min-w-0">
						<h1 className="text-2xl sm:text-3xl font-bold text-foreground">
							Dự Án
						</h1>
						<p className="text-sm sm:text-base text-muted-foreground mt-1 truncate">
							Quản lý và theo dõi tất cả các dự án xây dựng của bạn
						</p>
					</div>
					<div className="flex items-center gap-2">
						<Can requiredPermission={PERMISSIONS.PROJECT_EXPORT}>
							<Button
								variant="outline"
								size="lg"
								onClick={() => exportDashboardXlsx()}
							>
								<FileDown className="w-4 h-4 mr-2" />
								Xuất Báo Cáo
							</Button>
						</Can>

						<Can requiredPermission={PERMISSIONS.PROJECT_CREATE}>
							<Button
								variant="construction"
								className="sm:px-4"
								onClick={handleCreateProject}
							>
								<Plus className="w-4 h-4" />
								<span className="hidden sm:inline ml-2">Dự Án Mới</span>
								<span className="sm:hidden ml-2">Tạo dự án mới</span>
							</Button>
						</Can>
					</div>
				</div>

				{/* Filters */}
				<Card>
					<CardContent className="p-3 sm:p-4">
						<div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
							<div className="flex-1 min-w-0">
								<div className="relative">
									<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
									<Input
										placeholder="Tìm kiếm dự án theo tên..."
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
										className="pl-9"
									/>
								</div>
							</div>
							<div className="flex gap-2">
								<Select
									value={contractorTypeFilter}
									onValueChange={setContractorTypeFilter}
								>
									<SelectTrigger className="w-[9.5rem] sm:w-60">
										<SelectValue placeholder="Hình thức thầu" />
									</SelectTrigger>
									<SelectContent align="end">
										<SelectItem value="all">
											Hình thức thầu (Tất cả)
										</SelectItem>
										{contractorTypeOptions.map((opt) => (
											<SelectItem key={opt.value} value={opt.value}>
												{opt.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>

								<Select
									value={statusFilter}
									onValueChange={setStatusFilter}
								>
									<SelectTrigger className="w-[9.5rem] sm:w-40">
										<SelectValue placeholder="Trạng thái" />
									</SelectTrigger>
									<SelectContent align="end">
										<SelectItem value="all">Tất cả trạng thái</SelectItem>
										{Object.entries(projectStatusConfig).map(
											([key, config]) => (
												<SelectItem key={key} value={key}>
													{config.label}
												</SelectItem>
											)
										)}
										<SelectItem value="DELAYED">Bị trễ</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Summary Cards */}
				<div className="grid grid-cols-2 md:grid-cols-6 gap-3 sm:gap-4">
					<Card
						onClick={() => setStatusFilter("all")}
						className={`cursor-pointer hover:bg-gray-100 ${statusFilter === "all"
							? "bg-blue-100 rounded-md border-b-2 border-b-blue-600"
							: ""
							}`}
					>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-primary/10 p-2 rounded-lg">
									<CheckCircle className="w-5 h-5 text-primary" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">
										Tổng Dự Án
									</p>
									<p className="text-xl sm:text-2xl font-bold">
										{projects.length}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card
						onClick={() => setStatusFilter("ACTIVE")}
						className={`cursor-pointer hover:bg-gray-100 ${statusFilter === "ACTIVE"
							? "bg-blue-100 rounded-md border-b-2 border-b-blue-600"
							: ""
							}`}
					>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-status-active/10 p-2 rounded-lg">
									<Clock className="w-5 h-5 text-status-active" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">
										Đang Hoạt Động
									</p>
									<p className="text-xl sm:text-2xl font-bold">
										{
											projects.filter(
												(p) => p.status === "ACTIVE"
											).length
										}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card
						onClick={() => setStatusFilter("IN_PROGRESS")}
						className={`cursor-pointer hover:bg-gray-100 ${statusFilter === "IN_PROGRESS"
							? "bg-blue-100 rounded-md border-b-2 border-b-blue-600"
							: ""
							}`}
					>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-secondary/10 p-2 rounded-lg">
									<Hammer className="w-5 h-5 text-secondary" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">
										Đang Thi Công
									</p>
									<p className="text-xl sm:text-2xl font-bold">
										{
											projects.filter(
												(p) => p.status === "IN_PROGRESS"
											).length
										}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card
						onClick={() => setStatusFilter("COMPLETED")}
						className={`cursor-pointer hover:bg-gray-100 ${statusFilter === "COMPLETED"
							? "bg-blue-100 rounded-md border-b-2 border-b-blue-600"
							: ""
							}`}
					>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-status-completed/10 p-2 rounded-lg">
									<CheckCircle className="w-5 h-5 text-status-completed" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">
										Hoàn Thành
									</p>
									<p className="text-xl sm:text-2xl font-bold">
										{
											projects.filter(
												(p) => p.status === "COMPLETED"
											).length
										}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card
						onClick={() => setStatusFilter("DELAYED")}
						className={`cursor-pointer hover:bg-gray-100 ${statusFilter === "DELAYED"
							? "bg-blue-100 rounded-md border-b-2 border-b-blue-600"
							: ""
							}`}
					>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-status-delayed/10 p-2 rounded-lg">
									<AlertTriangle className="w-5 h-5 text-status-delayed" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">
										Bị trễ
									</p>
									<p className="text-xl sm:text-2xl font-bold">
										{
											projects.filter((p) =>
												p.endDate
													? new Date(p.endDate) < new Date() && p.status !== "COMPLETED"
													: false
											).length
										}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-destructive/10 p-2 rounded-lg">
									<DollarSign className="w-5 h-5 text-destructive" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">
										Tổng Ngân Sách
									</p>
									<p className="text-xl sm:text-2xl font-bold">
										{(
											projects.reduce(
												(sum, p) =>
													sum + (Number(p.budget) || 0),
												0
											) / 1_000_000
										).toFixed(1)}
										M
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Project List */}
				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
					{isLoading
						? [...Array(6)].map((_, i) => (
							<div
								key={i}
								className="border rounded-xl p-4 space-y-3 animate-pulse bg-muted/30"
							>
								<div className="h-5 w-32 bg-muted rounded" />
								<div className="h-4 w-24 bg-muted rounded" />
								<div className="h-32 w-full bg-muted rounded" />
							</div>
						))
						: filteredProjects
							.sort(
								(a, b) =>
									new Date(b.createdAt).getTime() -
									new Date(a.createdAt).getTime()
							)
							.map((project) => (
								<ProjectCard
									key={project.id}
									project={project}
									onView={handleViewProject}
									onEdit={
										hasPermission(
											PERMISSIONS.PROJECT_EDIT
										)
											? handleEditProject
											: undefined
									}
									onCopy={
										hasPermission(
											PERMISSIONS.PROJECT_CREATE
										)
											? handleCopyProject
											: undefined
									}
									onDelete={
										hasPermission(
											PERMISSIONS.PROJECT_DELETE
										)
											? handleDeleteProject
											: undefined
									}
								/>
							))}
				</div>

				{/* Empty State */}
				{!isLoading && filteredProjects.length === 0 && (
					<div className="text-center py-12">
						<p className="text-muted-foreground">
							Không tìm thấy dự án nào phù hợp với bộ lọc của bạn.
						</p>
					</div>
				)}
			</div>

			{/* Confirm Dialog */}
			<ConfirmDialog
				open={confirmState.isOpen}
				onOpenChange={(open) =>
					setConfirmState((prev) => ({ ...prev, isOpen: open }))
				}
				onConfirm={confirmState.onConfirm}
				title={confirmState.title}
				description={confirmState.description}
				isLoading={confirmState.isLoading}
				variant="destructive"
				confirmText="Vẫn Xóa"
			/>
		</>
	);
}
