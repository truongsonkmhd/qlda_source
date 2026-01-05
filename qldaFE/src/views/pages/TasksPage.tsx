import { Button } from "@/components/ui/button";

import { CalendarIcon, CheckCircle, Clock, Filter, Loader2, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

import projectTaskService, { TaskCountDTO } from "@/services/projectTaskService";
import { Filters, Project, ProjectTask, ProjectTaskPayLoadForAdd } from "@/types/project";

import Can from "@/components/auth/Can";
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
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PERMISSIONS } from "@/config/permissions";
import { priorityConfig } from "@/config/priorityConfig";
import { taskStatusConfig } from "@/config/taskStatusConfig";
import { useAuth } from "@/context/AuthContext";
import { useProjectTaskList } from "@/hooks/projectTask/useProjectTaskList";
import { useProjectTasks } from "@/hooks/projectTask/useProjectTasks";
import projectService from "@/services/ProjectService";
import { format } from "date-fns";
import { TaskCard } from "../tasks/TaskCard";
import { TaskDialog } from "../tasks/TaskDialog";

export default function TasksPage() {
	const [inputValue, setInputValue] = useState<string>("");
	const [activeTab, setActiveTab] = useState("all");

	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [editingTask, setEditingTask] = useState<Partial<ProjectTask> | null>(null);

	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [taskToDelete, setTaskToDelete] = useState<ProjectTask | null>(null);
	const [showAdvanced, setShowAdvanced] = useState(false);
	const [dialogMode, setDialogMode] = useState<"add" | "edit" | "view">("add");
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoaded, setIsLoaded] = useState(false);
	const [selectedProject, setSelectedProject] = useState<string>("");

	const handleClear = () => {
		setSelectedProject("");
	};

	const { handleViewTask } = useProjectTaskList();

	const { user, hasPermission } = useAuth();

	// mặc định search thường
	const [filters, setFilters] = useState<Filters>({
		mode: "normal",
		keyword: "",
		taskStatus: "all",
	});

	const { tasks, isLoading, addTask, updateTask, deleteTask, isLoadingMore, hasNextPage, fetchNextPage } = useProjectTasks(
		filters,
		activeTab,
		selectedProject
	);

	const { ref, inView } = useInView({
		threshold: 0,
		triggerOnce: false, // Quan sát liên tục
	});

	// Tự động tải trang tiếp theo khi phần tử `ref` xuất hiện trong viewport
	useEffect(() => {
		if (inView && hasNextPage && !isLoadingMore) {
			fetchNextPage();
		}
	}, [inView, hasNextPage, isLoadingMore, fetchNextPage]);

	// Khai báo state với [] mặc định
	const [countTask, setCountTask] = useState<TaskCountDTO[]>([]);
	const [total, setTotal] = useState<number>(0);

	useEffect(() => {
		const fetchStats = async () => {
			try {
				const res = await projectTaskService.countTask();
				setCountTask(res || []);

				// Cập nhật total từ ALL_TASK
				const totalCount = res.find((s) => s.id === "ALL_TASK")?.count || 0;
				setTotal(totalCount);
			} catch (err) {
				console.error("Lỗi lấy thống kê trạng thái:", err);
				setCountTask([]);
				setTotal(0);
			}
		};

		fetchStats();
	}, [editingTask, filters]);

	const loadProjects = async () => {
		if (isLoaded) return; // tránh gọi lại nếu đã load
		try {
			const data = await projectService.getAll();
			setProjects(data);
			setIsLoaded(true);
		} catch {
			setProjects([]);
		}
	};

	const getCount = (status: string) => countTask.find((s) => s.id === status)?.count || 0;
	const todoCount = getCount("NOT_STARTED");
	const inProgressCount = getCount("IN_PROGRESS");
	const completedCount = getCount("COMPLETED");
	const overdueCount = getCount("OVER_DUE");
	const myTaskAssigned = getCount("MY_TASK_ASSIGNED");

	const handleSubmitTask = async (taskData: Partial<ProjectTask>) => {
		let success = false;
		let result: ProjectTask;
		if (editingTask && editingTask.id) {
			result = await updateTask(editingTask.id, taskData);
			if (result) success = true;
		} else {
			result = await addTask(taskData as Omit<ProjectTaskPayLoadForAdd, "id">);
			if (result) success = true;
		}
		if (success && result) {
			setIsDialogOpen(false);
			setEditingTask({ id: result.id });
		}
	};

	const onAskDelete = (t: ProjectTask) => {
		setTaskToDelete(t);
		setDeleteDialogOpen(true);
	};

	const confirmDelete = async () => {
		if (!taskToDelete || !taskToDelete.id) return;
		const success = await deleteTask(taskToDelete.id, taskToDelete.name);

		if (success) {
			setTaskToDelete(null);
			setDeleteDialogOpen(false);
		}
	};

	const currentUserName = user?.username;

	const filteredTasks = tasks.filter((task) => {
		const isCompleted = task.taskStatus === "COMPLETED";

		// Lọc theo Keyword (normal mode)
		let matchesSearch = true;
		if (filters.mode === "normal" && filters.keyword) {
			const kw = filters.keyword.toLowerCase();
			matchesSearch =
				task.name.toLowerCase().includes(kw) ||
				task.description?.toLowerCase().includes(kw) ||
				(task.assignUsers || []).some((u) => u.fullName.toLowerCase().includes(kw));
		}

		// Lọc theo Tab đang hoạt động
		let matchesTab = true;
		if (activeTab === "overdue") {
			matchesTab = task.endDate && new Date(task.endDate) < new Date() && !isCompleted;
		} else if (activeTab === "my-tasks") {
			matchesTab = (task.assignUsers || []).some((u) => u.username === currentUserName);
		}

		// Công việc chỉ được hiển thị nếu nó vượt qua tất cả các điều kiện lọc.
		return matchesSearch && matchesTab;
	});

	// Stats

	return (
		<div className="space-y-6 px-3 sm:px-0">
			{/* Header */}
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
				<div>
					<h1 className="text-2xl sm:text-3xl font-bold">Công Việc</h1>
					<p className="text-sm sm:text-base text-muted-foreground mt-1">Quản lý và theo dõi tất cả các công việc trong dự án</p>
				</div>
				<div className="self-start sm:self-auto">
					<Can requiredPermission={PERMISSIONS.TASK_CREATE}>
						<Button
							variant="construction"
							onClick={() => {
								setEditingTask(null);
								setDialogMode("add");
								setIsDialogOpen(true);
							}}
						>
							<Plus className="w-4 h-4 mr-2" />
							Thêm công việc
						</Button>
					</Can>
				</div>
			</div>

			<div className="grid grid-cols-2 md:grid-cols-6 gap-3 sm:gap-4">
				{/* Tổng Công Việc */}
				<Card
					onClick={() => {
						setActiveTab("all");
						setFilters({
							mode: "normal",
							keyword: "",
							taskStatus: "all",
						});
						setSelectedProject("");
					}}
					className={`cursor-pointer hover:bg-gray-100 ${
						filters.taskStatus === "all" && activeTab === "all" ? "bg-blue-100 rounded-md border-b-2 border-b-blue-600" : ""
					}`}
				>
					<CardContent className="p-3 sm:p-4">
						<div className="flex items-center gap-3">
							<div className="bg-primary/10 p-2 rounded-lg">
								<CheckCircle className="w-5 h-5 text-primary" />
							</div>
							<div>
								<p className="text-xs sm:text-sm text-muted-foreground">
									{hasPermission(PERMISSIONS.IS_USER_HAVE_IN_PROJECT) ? "Tổng Công Việc Dự Án" : "Tổng Công Việc"}
								</p>
								<p className="text-xl sm:text-2xl font-bold">{total}</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Công Việc Của Tôi */}
				{hasPermission(PERMISSIONS.IS_USER_HAVE_IN_PROJECT) && (
					<Card
						onClick={() => {
							// Kích hoạt tab "my-tasks"
							setActiveTab("my-tasks");

							// Reset bộ lọc về mặc định
							setFilters({
								mode: "normal",
								keyword: "",
							});

							setSelectedProject("");
						}}
						className={`cursor-pointer hover:bg-gray-100 ${activeTab === "my-tasks" ? "bg-blue-100 rounded-md border-b-2 border-b-blue-600" : ""}`}
					>
						<CardContent className="p-3 sm:p-4">
							<div className="flex items-center gap-3">
								<div className="bg-blue-200/60 p-2 rounded-lg">
									<CalendarIcon className="w-5 h-5 text-blue-600" />
								</div>
								<div>
									<p className="text-xs sm:text-sm text-muted-foreground">Công Việc Của Tôi</p>
									<p className="text-xl sm:text-2xl font-bold">{myTaskAssigned}</p>
								</div>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Chưa Bắt Đầu */}
				<Card
					onClick={() => {
						setActiveTab("all");
						setFilters({
							mode: "advanced",
							taskStatus: "NOT_STARTED",
						});
						setSelectedProject("");
					}}
					className={`cursor-pointer hover:bg-gray-100 ${
						filters.taskStatus === "NOT_STARTED" ? "bg-blue-100 rounded-md border-b-2 border-b-blue-600" : ""
					}`}
				>
					<CardContent className="p-3 sm:p-4">
						<div className="flex items-center gap-3">
							<div className="bg-muted p-2 rounded-lg">
								<Clock className="w-5 h-5 text-muted-foreground" />
							</div>
							<div>
								<p className="text-xs sm:text-sm text-muted-foreground">Chưa Bắt Đầu</p>
								<p className="text-xl sm:text-2xl font-bold">{todoCount}</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Đang Thực Hiện */}
				<Card
					onClick={() => {
						setActiveTab("all");
						setFilters({
							mode: "advanced",
							taskStatus: "IN_PROGRESS",
						});
						setSelectedProject("");
					}}
					className={`cursor-pointer hover:bg-gray-100 ${
						filters.taskStatus === "IN_PROGRESS" ? "bg-blue-100 rounded-md border-b-2 border-b-blue-600" : ""
					}`}
				>
					<CardContent className="p-3 sm:p-4">
						<div className="flex items-center gap-3">
							<div className="bg-status-active/10 p-2 rounded-lg">
								<Clock className="w-5 h-5 text-status-active" />
							</div>
							<div>
								<p className="text-xs sm:text-sm text-muted-foreground">Đang Thực Hiện</p>
								<p className="text-xl sm:text-2xl font-bold">{inProgressCount}</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Hoàn Thành */}
				<Card
					onClick={() => {
						setActiveTab("all");
						setFilters({
							mode: "advanced",
							taskStatus: "COMPLETED",
						});
						setSelectedProject("");
					}}
					className={`cursor-pointer hover:bg-gray-100 ${
						filters.taskStatus === "COMPLETED" ? "bg-blue-100 rounded-md border-b-2 border-b-blue-600" : ""
					}`}
				>
					<CardContent className="p-3 sm:p-4">
						<div className="flex items-center gap-3">
							<div className="bg-status-completed/10 p-2 rounded-lg">
								<CheckCircle className="w-5 h-5 text-status-completed" />
							</div>
							<div>
								<p className="text-xs sm:text-sm text-muted-foreground">Hoàn Thành</p>
								<p className="text-xl sm:text-2xl font-bold">{completedCount}</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Quá Hạn */}
				<Card
					onClick={() => {
						setActiveTab("overdue");
						setFilters({
							mode: "normal",
							keyword: "",
						});
						setSelectedProject("");
					}}
					className={`cursor-pointer hover:bg-gray-100 ${activeTab === "overdue" ? "bg-blue-100 rounded-md border-b-2 border-b-blue-600" : ""}`}
				>
					<CardContent className="p-3 sm:p-4">
						<div className="flex items-center gap-3">
							<div className="bg-destructive/10 p-2 rounded-lg">
								<Clock className="w-5 h-5 text-destructive" />
							</div>
							<div>
								<p className="text-xs sm:text-sm text-muted-foreground">Quá Hạn</p>
								<p className="text-xl sm:text-2xl font-bold">{overdueCount}</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardContent className="p-3 sm:p-4">
					<div className="grid grid-cols-3 gap-3 sm:gap-4 items-center">
						{/* Input search */}
						<div className="col-span-2 min-w-0">
							<div className="relative">
								<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
								<Input
									disabled={showAdvanced}
									placeholder="Tìm kiếm công việc, mô tả hoặc người thực hiện..."
									value={inputValue}
									onChange={(e) => setInputValue(e.target.value)}
									onKeyUp={(e) => {
										if (e.key === "Enter") {
											// setSearchTerm(inputValue);
											setFilters({
												mode: "normal",
												keyword: inputValue.trim(),
											});
										}
									}}
									className="pl-9"
								/>
							</div>
						</div>

						<div className="flex items-center gap-2 relative justify-end">
							{/* Select project */}
							<div className="relative w-full">
								<Select
									value={selectedProject || ""}
									onValueChange={(val) => setSelectedProject(val)}
									onOpenChange={(open) => {
										if (open) loadProjects();
									}}
								>
									<SelectTrigger className="w-full border rounded-md px-3 py-2 hover:bg-gray-100 truncate">
										<SelectValue placeholder="-- Tìm theo dự án --" className="block truncate text-ellipsis overflow-hidden" />
									</SelectTrigger>

									<SelectContent className="w-full truncate">
										{projects.length > 0 ? (
											projects.map((project) => (
												<SelectItem
													className="block truncate text-ellipsis overflow-hidden"
													key={project.id}
													value={project.id}
													title={project.name}
												>
													{project.name}
												</SelectItem>
											))
										) : (
											<div className="pl-2 pr-4 py-1 text-sm text-gray-500">Không có dự án</div>
										)}
									</SelectContent>
								</Select>

								{selectedProject && (
									<button
										type="button"
										onClick={(e) => {
											e.stopPropagation();
											handleClear();
										}}
										className="text-gray-400 hover:text-red-600 absolute right-1 top-1/2 -translate-y-1/2"
									>
										<X size={16} />
									</button>
								)}
							</div>

							{/* Nút toggle advanced */}
							<Button variant="outline" size="icon" aria-label="Bộ lọc nâng cao" onClick={() => setShowAdvanced(!showAdvanced)}>
								<Filter className="w-4 h-4" />
							</Button>
						</div>
					</div>

					{/* Advanced filters xổ xuống */}
					{showAdvanced && (
						<>
							<div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
								{/* Status Filter */}
								<Select
									value={filters.mode === "advanced" ? filters.taskStatus ?? "" : ""}
									onValueChange={(val) =>
										setFilters((prev) => ({
											...prev,
											mode: "advanced",
											taskStatus: val,
										}))
									}
								>
									<SelectTrigger className="w-full text-muted-foreground">
										<SelectValue placeholder="Trạng thái" />
									</SelectTrigger>
									<SelectContent>
										{Object.entries(taskStatusConfig).map(([value, { label }]) => (
											<SelectItem key={value} value={value}>
												{label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>

								{/* Priority Filter */}
								<Select
									value={filters.mode === "advanced" ? filters.priority ?? "" : ""}
									onValueChange={(val) =>
										setFilters((prev) => ({
											...prev,
											mode: "advanced",
											priority: val,
										}))
									}
								>
									<SelectTrigger className="w-full text-muted-foreground">
										<SelectValue placeholder="Độ ưu tiên" />
									</SelectTrigger>
									<SelectContent>
										{Object.entries(priorityConfig).map(([value, { label }]) => (
											<SelectItem key={value} value={value}>
												{label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>

								{/* Date Range */}
								<div className="flex items-center gap-2">
									<Popover>
										<PopoverTrigger asChild>
											<Button
												variant="outline"
												className={`w-full justify-start text-left font-normal ${
													(filters.mode !== "advanced" || !filters.dateFrom) && "text-muted-foreground"
												}`}
											>
												<CalendarIcon className="mr-2 h-4 w-4" />
												{filters.mode === "advanced" && filters.dateFrom ? (
													format(new Date(filters.dateFrom), "dd/MM/yyyy")
												) : (
													<span>Ngày bắt đầu</span>
												)}
											</Button>
										</PopoverTrigger>
										<PopoverContent className="w-auto p-0" align="start">
											<Calendar
												mode="single"
												selected={
													filters.mode === "advanced" && filters.dateFrom
														? filters.dateFrom
															? new Date(filters.dateFrom)
															: undefined
														: undefined
												}
												onSelect={(date) =>
													setFilters((prev) => ({
														...prev,
														mode: "advanced",
														dateFrom: date ? format(date, "yyyy-MM-dd") : undefined,
													}))
												}
												initialFocus
											/>
										</PopoverContent>
									</Popover>
									<span>-</span>
									<Popover>
										<PopoverTrigger asChild>
											<Button
												variant="outline"
												className={`w-full justify-start text-left font-normal ${
													(filters.mode !== "advanced" || !filters.dateTo) && "text-muted-foreground"
												}`}
											>
												<CalendarIcon className="mr-2 h-4 w-4" />
												{filters.mode === "advanced" && filters.dateTo ? (
													format(new Date(filters.dateTo), "dd/MM/yyyy")
												) : (
													<span>Ngày kết thúc</span>
												)}
											</Button>
										</PopoverTrigger>
										<PopoverContent className="w-auto p-0" align="start">
											<Calendar
												mode="single"
												selected={
													filters.mode === "advanced" && filters.dateTo
														? filters.dateTo
															? new Date(filters.dateTo)
															: undefined
														: undefined
												}
												onSelect={(date) =>
													setFilters((prev) => ({
														...prev,
														mode: "advanced",
														dateTo: date ? format(date, "yyyy-MM-dd") : undefined,
													}))
												}
												initialFocus
											/>
										</PopoverContent>
									</Popover>
								</div>

								<div className="flex items-center gap-2">
									<Input
										type="number"
										className="w-full"
										placeholder="Tiến độ từ"
										value={filters.mode === "advanced" ? filters.progressMin ?? undefined : undefined}
										onChange={(p) =>
											setFilters((prev) => ({
												...prev,
												mode: "advanced",
												progressMin: Number(p.target.value),
											}))
										}
									/>
									<span>-</span>
									<Input
										type="number"
										className="w-full"
										placeholder="Tiến độ đến"
										value={filters.mode === "advanced" ? filters.progressMax ?? undefined : undefined}
										onChange={(p) =>
											setFilters((prev) => ({
												...prev,
												mode: "advanced",
												progressMax: Number(p.target.value),
											}))
										}
									/>
								</div>
							</div>
							{/* Reset button */}
							<div className="mt-4 flex justify-end">
								<Button
									type="button"
									variant="outline"
									onClick={() =>
										setFilters({
											mode: "advanced",
											taskStatus: "",
											priority: "",
											dateFrom: "",
											dateTo: "",
											progressMin: undefined,
											progressMax: undefined,
										})
									}
								>
									Bỏ lọc
								</Button>
							</div>
						</>
					)}
				</CardContent>
			</Card>
			<Tabs
				value={activeTab}
				onValueChange={(val) => {
					setActiveTab(val);

					// Khi đổi tab thì đồng bộ lại filters
					if (val === "overdue") {
						setFilters({ mode: "normal", keyword: "", taskStatus: "overdue" });
					} else {
						setFilters({ mode: "normal", keyword: "", taskStatus: "all" });
					}
				}}
			>
				<div className="flex items-center">
					<TabsList
						className="
					inline-flex w-fit 
					overflow-x-auto overflow-y-hidden   
					whitespace-nowrap 
					border rounded-lg
				"
					>
						<TabsTrigger value="all">Tất Cả</TabsTrigger>

						{hasPermission(PERMISSIONS.IS_MY_TASK) && <TabsTrigger value="my-tasks">Công Việc Của Tôi</TabsTrigger>}

						<TabsTrigger value="overdue">Quá Hạn</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value={activeTab} className="mt-6">
					<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
						{isLoading && filteredTasks.length === 0
							? [...Array(6)].map((_, i) => (
									<div key={i} className="border rounded-xl p-4 space-y-3 animate-pulse bg-muted/30">
										<div className="h-5 w-32 bg-muted rounded" />
										<div className="h-4 w-24 bg-muted rounded" />
										<div className="h-32 w-full bg-muted rounded" />
									</div>
							  ))
							: filteredTasks.map((task) => (
									<TaskCard
										key={task.id}
										task={task}
										onEdit={
											hasPermission(PERMISSIONS.TASK_EDIT)
												? (t) => {
														setEditingTask(t);
														setDialogMode("edit");
														setIsDialogOpen(true);
												  }
												: undefined
										}
										onAskDelete={hasPermission(PERMISSIONS.TASK_DELETE) ? onAskDelete : undefined}
										onViewDetails={(t) => {
											setEditingTask(t);
											setDialogMode("view");
											setIsDialogOpen(true);
										}}
										onViewDetails2={handleViewTask}
									/>
							  ))}
					</div>

					<div ref={ref} className="h-10 flex justify-center items-center">
						{isLoadingMore && <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />}
					</div>

					{filteredTasks.length === 0 && !isLoading && !isLoadingMore && (
						<div className="text-center py-12">
							<p className="text-muted-foreground">Không tìm thấy công việc nào.</p>
						</div>
					)}
				</TabsContent>
			</Tabs>

			<TaskDialog
				isStandalone={true}
				open={isDialogOpen}
				onOpenChange={setIsDialogOpen}
				editingTask={editingTask}
				onSubmit={handleSubmitTask}
				onReset={() => {
					setEditingTask(null);
				}}
				mode={dialogMode}
				projectContext={{
					userManager: editingTask?.projectDTO?.userManager,
					userMembers: editingTask?.projectDTO?.userMembers || [],
				}}
			/>

			{/* Dialog xác nhận xóa */}
			<AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Xóa công việc?</AlertDialogTitle>
						<AlertDialogDescription>
							Bạn có chắc muốn xóa công việc "{taskToDelete?.name}" không? Hành động này không thể hoàn tác.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Hủy</AlertDialogCancel>
						<AlertDialogAction onClick={confirmDelete} className="bg-destructive text-white">
							Xóa
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
