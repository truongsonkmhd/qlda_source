import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { priorityConfig } from "@/config/priorityConfig";
import { taskStatusConfig } from "@/config/taskStatusConfig";
import { ProjectTask } from "@/types/project";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { Flag, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import { Button } from "@/components/ui/button";

export function TaskCard({
	task,
	onEdit,
	onAskDelete,
	onViewDetails,
	onViewDetails2,
}: {
	task: ProjectTask;
	onEdit?: (t: ProjectTask) => void;
	onAskDelete?: (t: ProjectTask) => void;
	onViewDetails: (t: ProjectTask) => void;
	onViewDetails2: (t: ProjectTask) => void;
}) {
	let status;

	if (task.projectDTO?.status === "ON_HOLD") {
		status = {
			label: "DỰ ÁN TẠM DỪNG",
			className: "bg-status-delayed text-white",
		};
	} else if (task.projectDTO?.status === "CANCELLED") {
		status = {
			label: "DỰ ÁN ĐÃ HỦY",
			className: "bg-status-blocked text-white",
		};
	} else {
		// Mặc định lấy theo trạng thái task
		status =
			taskStatusConfig[task.taskStatus as keyof typeof taskStatusConfig] ?? {
				label: task.taskStatus,
				className: "bg-muted text-muted-foreground",
			};
	}

	const priority = priorityConfig[task.priority as keyof typeof priorityConfig] ?? {
		label: task.priority,
		className: "bg-muted text-muted-foreground",
	};

	const isCompleted = task.taskStatus === "COMPLETED";
	const isOverdue = task.endDate && new Date(task.endDate) < new Date() && !isCompleted;

	const getInitials = (name: string) => {
		const names = name.split(" ");
		if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
		return (names[0][0] + names[names.length - 1][0]).toUpperCase();
	};

	let calculatedProgress = task.progress || 0;
	const hasChecklist = task.documentChecklist && task.documentChecklist.length > 0;
	if (hasChecklist) {
		const total = task.documentChecklist.length;
		const completed = task.documentChecklist.filter((item) => item.isCompleted).length;
		calculatedProgress = Math.round((completed / total) * 100);
	}

	return (
		<div onClick={() => onViewDetails2(task)} className="cursor-pointer">
			<Card className="hover:shadow-construction transition-shadow">
				<CardContent className="pt-4">
					<div className="flex items-start gap-3">
						<Checkbox checked={isCompleted} className="mt-1" />
						<div className="flex-1 min-w-0">
							{/* Header: Tên + Menu */}
							<div className="flex items-start justify-between gap-2">
								<div
									className={`text-sm sm:text-base font-semibold line-clamp-2 ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"
										}`}
								>
									{task.name}
								</div>
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button aria-label="Mở menu" variant="ghost" size="icon" className="h-8 w-8">
											<MoreHorizontal className="w-4 h-4" />
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent align="end" className="w-44">
										<DropdownMenuItem
											onClick={(e) => {
												e.stopPropagation();
												onViewDetails(task);
											}}
										>
											Xem Chi Tiết
										</DropdownMenuItem>

										{onEdit && (
											<DropdownMenuItem
												onClick={(e) => {
													e.stopPropagation();
													onEdit(task);
												}}
											>
												Chỉnh Sửa
											</DropdownMenuItem>
										)}

										{onAskDelete && (
											<DropdownMenuItem
												onClick={(e) => {
													e.stopPropagation();
													if (onAskDelete) onAskDelete(task);
												}}
												className="text-destructive"
											>
												Xóa
											</DropdownMenuItem>
										)}
									</DropdownMenuContent>
								</DropdownMenu>
							</div>

							{/* Badge */}
							<div className="flex flex-wrap items-center gap-2 mt-2">
								<Badge className={`text-[10px] sm:text-xs ${status.className}`} variant="secondary">
									{status.label}
								</Badge>
								<Badge className={`text-[10px] sm:text-xs ${priority.className}`} variant="secondary">
									<Flag className="w-3 h-3 mr-1 hidden sm:inline" />
									{priority.label}
								</Badge>
								{isOverdue && (
									<Badge className="text-[10px] sm:text-xs" variant="destructive">
										Quá Hạn
									</Badge>
								)}
							</div>
							{/* Hiển thị Dự án & Giai đoạn */}
							{(task.projectDTO || task.projectPhaseDTO) && (
								<div className="mt-3 space-y-1">
									{task.projectDTO?.name && (
										<p className="text-xs sm:text-sm text-muted-foreground">
											<span className="font-medium text-foreground">Dự án:</span>{" "}
											{task.projectDTO.name}
										</p>
									)}
									{task.projectPhaseDTO?.name && (
										<p className="text-xs sm:text-sm text-muted-foreground">
											<span className="font-medium text-foreground">Giai đoạn:</span>{" "}
											{task.projectPhaseDTO.name}
										</p>
									)}
								</div>
							)}

							{/* Tiến độ */}
							<div className="mt-3">
								<div className="flex items-center justify-between text-[11px] sm:text-xs mb-1">
									<span className="text-muted-foreground">Tiến độ</span>
									<span className="font-medium">{calculatedProgress}%</span>
								</div>
								<div className="w-full h-2 rounded-full bg-muted">
									<div className="h-full rounded-full bg-primary" style={{ width: `${calculatedProgress || 0}%` }} />
								</div>
							</div>

							{/* Tài liệu pháp quy (Checklist) */}
							<div className="mt-4">
								<h5 className="font-medium mb-2">Tài liệu pháp quy</h5>
								<div className="pl-2">
									{task.documentChecklist?.length ? (
										<div className="space-y-2">
											{task.documentChecklist.slice(0, 1).map((item, index) => (
												<div key={index} className="flex items-center gap-2 p-2 border rounded-md bg-muted/20">
													<Checkbox checked={item.isCompleted} disabled />
													<span className={`text-sm ${item.isCompleted ? "line-through text-muted-foreground" : ""}`}>
														{item.name}
													</span>
												</div>
											))}
											{/* Dòng "xem thêm..." dạng text */}
											{task.documentChecklist.length > 1 && (
												<p
													className="text-primary text-sm mt-2 cursor-pointer select-none hover:underline"
												>
													{`Xem thêm (${task.documentChecklist.length - 1}) tài liệu nữa`}
												</p>
											)}
										</div>
									) : (
										<p className="mt-4 text-sm text-muted-foreground italic">Không có tài liệu pháp quy</p>
									)}
								</div>
							</div>

							<div className="mt-3 space-y-3 text-xs sm:text-sm">
								<div className="flex items-center justify-between">
									<span className="text-muted-foreground">Người thực hiện :</span>
									<div className="flex items-center gap-2">
										{task.assignUsers && task.assignUsers.length > 0 ? (
											<div className="flex space-x-2">
												<TooltipProvider delayDuration={200}>
													{task.assignUsers.slice(0, 3).map((user) => (
														<Tooltip key={user.id}>
															<TooltipTrigger asChild>
																<Avatar className="h-6 w-6 border-2 border-background">
																	<AvatarFallback className="text-[10px]">{getInitials(user.fullName)}</AvatarFallback>
																</Avatar>
															</TooltipTrigger>
															<TooltipContent>
																<p>{user.fullName}</p>
															</TooltipContent>
														</Tooltip>
													))}
												</TooltipProvider>

												{/* Hiển thị số người còn lại nếu có hơn 3 người */}
												{task.assignUsers.length > 3 && (
													<Tooltip>
														<TooltipTrigger asChild>
															<Avatar className="h-6 w-6 border-2 border-background">
																<AvatarFallback>+{task.assignUsers.length - 3}</AvatarFallback>
															</Avatar>
														</TooltipTrigger>
														<TooltipContent>
															<p>
																{task.assignUsers
																	.slice(3)
																	.map((user) => user.fullName)
																	.join(", ")}
															</p>
														</TooltipContent>
													</Tooltip>
												)}
											</div>
										) : (
											<span className="font-medium text-muted-foreground">Chưa gán</span>
										)}
									</div>
								</div>

								<div className="flex items-center justify-between">
									<span className="text-muted-foreground">Hạn chót:</span>
									<span className={`font-medium ${isOverdue ? "text-destructive" : "text-foreground"}`}>
										{task.endDate ? new Date(task.endDate).toLocaleDateString("vi-VN") : "Chưa đặt"}
									</span>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
