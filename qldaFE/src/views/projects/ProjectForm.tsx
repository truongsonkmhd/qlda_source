import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BaseDocument, DocumentFolder, ProjectPhaseCategory, ProjectPhaseDocument, ProjectTask, toFileExt } from "@/types/project";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { CapitalProject, ConstructionLevelField, DesignStepsField, FieldProject, ProjectGroupField } from "@/components/ui/CreatableSelectFieldProps";
import { ProjectStatus, projectStatusConfig } from "@/config/projectStatusConfig";
import { buildDownloadUrl } from "@/helpers/buildDownloadUrl";
import { useProjectPhasesCategory } from "@/hooks/project/useProjectPhasesCategory";
import { Project, ProjectPhase } from "@/types/project";
import locale from "antd/es/date-picker/locale/vi_VN";
import { format } from "date-fns";
import dayjs from "dayjs";
import "dayjs/locale/vi";

const RichTextEditor = lazy(() => import('@/components/shared/RichTextEditor'));

import {
	Building,
	ChevronDown,
	ChevronRight,
	DollarSign,
	FileText,
	Library,
	MapPin,
	Plus,
	PlusCircle,
	Save,
	Trash2,
	Users,
	X
} from "lucide-react";

import folderIcon from "@/assets/img/ic_folder.png";
import pocketbaseService from "@/services/PocketBaseService";
import { DatePicker, Transfer } from "antd";

import FileViewerDialog from "@/components/file-viewer/FileViewerDialog";
import { useUsers } from "@/hooks/project/useUsers";
import { closestCenter, DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { SortablePhaseCard } from "./SortablePhaseCard";

import { GenericMultiSelect } from "@/components/shared/GenericMultiSelect";
import { GenericSingleSelect } from "@/components/shared/GenericSingleSelect";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { ROLES } from "@/constants/roles";
import { useDisbursementPlanOnlyProject } from "@/hooks/disbursement/useDisbursementPlanOnlyPoject";
import { useDisbursementRequests } from "@/hooks/disbursement/useDisbursementRequests";
import { useProjects } from "@/hooks/project/useProjects";
import { DisbursementPlanOnlyProject } from "@/types/disbursement";
import { User } from "@/types/user";
import { calcDisbursement } from "@/utils/calcDisbursement";
import { normalizePeriod } from "@/utils/period";
import { PhaseTemplateSelectionDialog } from "../phases-category/PhaseTemplateSelectionDialog";
import { PhaseCreateEditDialog } from "../phases/PhaseCreateEditDialog";
import { makePlanFromRequests } from "./ProjectDetail";
import { ProjectPhaseDialog } from "./ProjectPhaseDialog";
import DifficultyTable from "./tabs/DifficultyTable";
import DisbursementTabContent from "./tabs/DisbursementTabContent";
import { contractorTypeOptions } from "../config/contractorTypeConfig";

interface ProjectFormProps {
	project?: Partial<Project>;
	onSave: (projectData: Partial<Project>) => void;
	onCancel: () => void;
	mode: "create" | "edit" | "copy";
}

export function ProjectForm({ project, onSave, onCancel, mode }: ProjectFormProps) {
	const { projectPhasesCategory, loading } = useProjectPhasesCategory();
	const { users } = useUsers();
	const [expandedPhases, setExpandedPhases] = useState<string[]>([]);
	const [activeTab, setActiveTab] = useState("basic");
	const [isPhaseDialogOpen, setIsPhaseDialogOpen] = useState(false);
	const [isPhaseCreateEditDialogOpen, setIsPhaseCreateEditDialogOpen] = useState(false);
	const [currentPhaseId, setCurrentPhaseId] = useState<string | null>(null);
	const [editingPhase, setEditingPhase] = useState<ProjectPhase | null>(null);
	const [newCompanyName, setNewCompanyName] = useState("");
	const [isPhaseTemplateDialogOpen, setIsPhaseTemplateDialogOpen] = useState(false);
	const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>([]);

	const [newPhase, setNewPhase] = useState<Partial<ProjectPhase>>({
		name: "",
		description: "",
		order: 1,
		status: "NOT_STARTED",
		startDate: new Date().toISOString().split("T")[0],
		endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
		legalBasis: "",
		tasks: [],
		documentProjectPhase: [],
	});
	const [isViewerOpen, setIsViewerOpen] = useState(false);
	const [currentFile, setCurrentFile] = useState<{
		id: string | number;
		url: string;
		name: string;
		type: string;
	} | null>(null);

	const [formData, setFormData] = useState<Partial<Project>>({
		name: "",
		description: "",
		status: "PLANNING",
		progress: 0,
		startDate: new Date().toISOString().split("T")[0],
		endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
		teamSize: 1,
		budget: 0,
		manager: "",
		location: "",
		category: "",
		phases: [],
		investmentLevel: "",
		investmentApproval: "",
		projectGroup: "",
		investor: "",
		investmentType: "",
		managementType: "",
		projectScale: "",
		designStepCount: 1,
		designCapacity: "",
		approvalDate: "",
		legalDocuments: [],
		constructionLevel: "",
		constructionType: "",
		designStandards: "",
		goals: "",
		syntheticMethod: "",
		notes: "",
		numberTBMT: "",
		timeExecution: "",
		contractor: "",
		contractorPrice: 0,
		contractorType: "",
		relatedDocuments: [],
		roleExecutor: "",
		capitalProject: "",
		field: "",
		documentFolder: [],
		milestones: [],
		userManager: null,
		userMembers: [],
	});
	const [expandedFolders, setExpandedFolders] = useState<string[]>([]);
	const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
	const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
	const [newFolderName, setNewFolderName] = useState("");

	const [targetKeys, setTargetKeys] = useState<string[]>([]);

	const [phaseOrderMap, setPhaseOrderMap] = useState<Record<string, number>>({});

	const [leftSelectionOrder, setLeftSelectionOrder] = useState<Record<string, number>>({});

	const status = projectStatusConfig[formData.status as keyof typeof projectStatusConfig] || projectStatusConfig.PLANNING;
	const StatusIcon = status.icon;

	const formatDate = (dateString: string) => {
		if (!dateString) return "N/A";
		return new Date(dateString).toLocaleDateString("vi-VN");
	};

	const removeFolderById = (folders: DocumentFolder[], targetId: string): DocumentFolder[] => {
		return folders
			.filter((f) => f.id !== targetId)
			.map((f) => ({
				...f,
				subfolders: removeFolderById(f.subfolders, targetId),
			}));
	};

	const toggleFolder = (folderId: string) => {
		setExpandedFolders((prev) => (prev.includes(folderId) ? prev.filter((id) => id !== folderId) : [...prev, folderId]));
	};

	const removeFileInFolder = (folders: DocumentFolder[], folderId: string, fileId: string): DocumentFolder[] => {
		return folders.map((f) => {
			if (f.id === folderId) {
				return { ...f, files: f.files.filter((fl) => fl.id !== fileId) };
			}
			return {
				...f,
				subfolders: removeFileInFolder(f.subfolders, folderId, fileId),
			};
		});
	};

	useEffect(() => {
		if (project) {
			const newFormData = {
				...project,
				phases: project.phases?.map((phase) => ({
					...phase,
					id: mode === "copy" ? undefined : phase.id,
					tasks: phase.tasks.map((task) => ({
						...task,
						id: mode === "copy" ? undefined : task.id,
					})),
				})),
				tasks: project.tasks?.map((task) => ({
					...task,
					id: mode === "copy" ? undefined : task.id,
				})),
				id: mode === "edit" ? project.id : undefined,
				documentFolder: project.documentFolder || [],
				userManager: project.userManager,
				userMembers: project.userMembers || [],
			};
			setFormData(newFormData);
			setSelectedTeamMembers(project.userMembers?.map((member) => member.id) || []);
			setActiveTab("basic");
		}
	}, [project, mode]);

	useEffect(() => {
		const managerExists = formData.userManager ? 1 : 0;
		const teamMemberCount = selectedTeamMembers.length;
		handleInputChange("teamSize", managerExists + teamMemberCount);
	}, [selectedTeamMembers, formData.userManager]);

	const transferData = projectPhasesCategory.map((phase) => ({
		key: String(phase.id),
		title: phase.name,
		...phase,
	}));

	const getDownloadUrl = (fileUrl: string, fileName?: string) => buildDownloadUrl(fileUrl, fileName);

	const handleInputChange = (field: keyof Project, value: any) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const togglePhaseTasks = (phaseId: string) => {
		setExpandedPhases((prev) => (prev.includes(phaseId) ? prev.filter((id) => id !== phaseId) : [...prev, phaseId]));
	};

	// const handleSaveTask = (taskData: ProjectTask, phaseId: string) => {
	// 	console.log("task", taskData);
	// 	const isEditing = !!taskData.id;

	// 	if (isEditing) {
	// 		const updatedPhases = formData.phases?.map((p) =>
	// 			p.id === phaseId ? { ...p, tasks: p.tasks.map((t) => (t.id === taskData.id ? taskData : t)) } : p
	// 		);

	// 		const updatedTasks = formData.tasks?.map((t) => (t.id === taskData.id ? taskData : t));

	// 		setFormData((prev) => ({
	// 			...prev,
	// 			phases: updatedPhases,
	// 			tasks: updatedTasks,
	// 		}));
	// 	} else {
	// 		const newTask: ProjectTask = {
	// 			...taskData,
	// 			id: `new-task-${Date.now()}-${Math.random()}`,
	// 		};

	// 		const updatedPhases = formData.phases?.map((phase) => {
	// 			if (phase.id === phaseId) {
	// 				return { ...phase, tasks: [...phase.tasks, newTask] };
	// 			}
	// 			return phase;
	// 		});

	// 		const updatedTasks = [...(formData.tasks || []), newTask];

	// 		setFormData((prev) => ({
	// 			...prev,
	// 			phases: updatedPhases,
	// 			tasks: updatedTasks,
	// 		}));
	// 	}
	// };

	const handleSaveTask = (savedTask: ProjectTask, phaseId: string) => {
		setFormData((prev) => {
			if (!prev || !prev.phases) return prev;
			const updatedPhases = prev.phases.map(phase => {

				if (phase.id === phaseId) {
					const tasks = phase.tasks || [];
					const taskIndex = tasks.findIndex(t => t.id === savedTask.id);

					let updatedTasks;

					if (taskIndex > -1) {
						updatedTasks = [
							...tasks.slice(0, taskIndex),
							savedTask,
							...tasks.slice(taskIndex + 1),
						];
					} else {
						updatedTasks = [...tasks, savedTask];
					}

					return { ...phase, tasks: updatedTasks };
				}
				return phase;
			});

			return {
				...prev,
				phases: updatedPhases,
				tasks: updatedPhases.flatMap(p => p.tasks),
			};
		});
	};

	const resetPhaseForm = () => {
		setNewPhase({
			name: "",
			description: "",
			order: (formData.phases?.length || 0) + 1,
			status: "NOT_STARTED",
			startDate: new Date().toISOString().split("T")[0],
			endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
			legalBasis: "",
			tasks: [],
			documentProjectPhase: [],
		});
		setEditingPhase(null);
	};

	const handleEditPhase = (phase: ProjectPhase) => {
		setEditingPhase(phase);
		setNewPhase({
			name: phase.name,
			description: phase.description,
			order: phase.order,
			status: phase.status,
			startDate: phase.startDate,
			endDate: phase.endDate,
			legalBasis: phase.legalBasis,
			tasks: phase.tasks,
			documentProjectPhase: phase.documentProjectPhase,
		});
		setIsPhaseDialogOpen(true);
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		console.log("formData", formData)

		const processedPhases = formData.phases?.map((phase) => {
			const { id, tasks, ...restOfPhase } = phase;

			const finalPhasePayload: Partial<ProjectPhase> =
				String(id).startsWith("new-phase-") || String(id).startsWith("phase-") ? restOfPhase : { id, ...restOfPhase };

			const processedTasks = tasks.map((task) => {
				const { id: taskId, phaseId: phaseId, ...restOfTask } = task;
				if (String(taskId).startsWith("new-task-") || String(taskId).startsWith("task-")) {
					return restOfTask;
				}
				if (String(phaseId).startsWith("new-phase-") || String(phaseId).startsWith("phase-")) {
					return restOfTask;
				}
				return task;
			});

			return { ...finalPhasePayload, tasks: processedTasks } as ProjectPhase;
		});

		const cleanFormData: Partial<Project> = {
			...formData,
			phases: processedPhases,
			userMembers: users.filter((user) => selectedTeamMembers.includes(user.id)),
		};

		if (mode !== "edit") {
			delete cleanFormData.id;
		}

		console.log("cleanFormData", cleanFormData)

		onSave(cleanFormData);
	};

	const handleAddFolder = () => {
		const folder: DocumentFolder = {
			id: `folder-${Date.now()}-${Math.random()}`,
			name: newFolderName,
			subfolders: [],
			files: [],
		};

		setFormData((prev) => {
			const currentFolders = prev.documentFolder || [];
			const nextFolders = currentFolderId ? updateFolder(currentFolders, currentFolderId, folder) : [...currentFolders, folder];

			return { ...prev, documentFolder: nextFolders };
		});
		setNewFolderName("");
		setIsFolderDialogOpen(false);
	};

	const updateFolder = (folders: DocumentFolder[], parentId: string, newFolder: DocumentFolder): DocumentFolder[] => {
		return folders.map((folder) => {
			if (folder.id === parentId) {
				return { ...folder, subfolders: [...folder.subfolders, newFolder] };
			}
			return {
				...folder,
				subfolders: updateFolder(folder.subfolders, parentId, newFolder),
			};
		});
	};

	const handleAddFile = async (folderId: string, files: FileList) => {
		const newFiles: BaseDocument[] = await Promise.all(
			Array.from(files).map(async (file) => {
				const attachmentFile = await pocketbaseService.uploadFile(file, file.name);
				return {
					id: attachmentFile.id,
					name: file.name,
					url: pocketbaseService.getFileUrl(attachmentFile),
					type: toFileExt(file.name.split(".").pop()),
					uploadedAt: new Date().toISOString(),
					uploadedBy: "Bạn",
				} as BaseDocument;
			})
		);

		setFormData((prev) => {
			const currentFolders = prev.documentFolder || [];
			const nextFolders = updateFolderWithFiles(currentFolders, folderId, newFiles);
			return { ...prev, documentFolder: nextFolders };
		});
	};

	const updateFolderWithFiles = (folders: DocumentFolder[], folderId: string, newFiles: BaseDocument[]): DocumentFolder[] => {
		let changed = false;
		const next = folders.map((folder) => {
			if (folder.id === folderId) {
				changed = true;
				return { ...folder, files: [...folder.files, ...newFiles] };
			}
			const updatedSubs = updateFolderWithFiles(folder.subfolders, folderId, newFiles);
			if (updatedSubs !== folder.subfolders) {
				changed = true;
				return { ...folder, subfolders: updatedSubs };
			}
			return folder;
		});
		return changed ? next : folders;
	};

	const renderFolderTree = (folders: DocumentFolder[], parentId: string | null = null) => {
		return folders.map((folder) => {
			const isExpanded = expandedFolders.includes(folder.id);

			return (
				<div key={folder.id} className="ml-4">
					<div className="flex items-center gap-2 mb-2">
						<button type="button" className="flex items-center gap-1" onClick={() => toggleFolder(folder.id)}>
							{isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
							<img src={folderIcon} alt="" className="w-6 h-6" />

							<span className="font-medium">{folder.name}</span>
						</button>

						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								setCurrentFolderId(folder.id);
								setIsFolderDialogOpen(true);
							}}
						>
							<Plus className="w-4 h-4" />
						</Button>

						<Button type="button" variant="ghost" size="sm" asChild>
							<label>
								<FileText className="w-4 h-4" />
								<input
									type="file"
									multiple
									accept=".pdf,.doc,.docx,.xls,.xlsx"
									className="hidden"
									onChange={(e) => handleAddFile(folder.id, e.target.files!)}
								/>
							</label>
						</Button>

						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={() => {
								setFormData((prev) => ({
									...prev,
									documentFolder: removeFolderById(prev.documentFolder || [], folder.id),
								}));
							}}
						>
							<Trash2 className="w-4 h-4" />
						</Button>
					</div>

					{isExpanded && (
						<>
							{folder.files.length > 0 && (
								<div className="ml-6 space-y-2">
									{folder.files.map((file) => (
										<div key={file.id} className="flex items-center gap-2">
											<a href={getDownloadUrl(file.url, file.name)} download={file.name} target="_blank" rel="noopener noreferrer">
												{file.name}
											</a>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => {
													setCurrentFile({
														id: file.id,
														url: file.url,
														name: file.name,
														type: file.type,
													});
													setIsViewerOpen(true);
												}}
											>
												Xem
											</Button>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												onClick={() => {
													setFormData((prev) => ({
														...prev,
														documentFolder: removeFileInFolder(prev.documentFolder || [], folder.id, file.id),
													}));
												}}
											>
												<Trash2 className="w-4 h-4" />
											</Button>
										</div>
									))}
								</div>
							)}

							{folder.subfolders.length > 0 && renderFolderTree(folder.subfolders, folder.id)}
						</>
					)}
				</div>
			);
		});
	};

	const { projects, isLoading: isProjectsLoading, getById } = useProjects();

	const handlePhaseChange = (nextKeys: string[], direction: "left" | "right", moveKeys: string[]) => {
		setTargetKeys(nextKeys.map(String));

		const newOrderMap: Record<string, number> = {};
		nextKeys.forEach((k, idx) => {
			newOrderMap[String(k)] = idx + 1;
		});
		setPhaseOrderMap(newOrderMap);

		const selectedPhases: ProjectPhase[] = nextKeys.map((key, idx) => {
			const phase = projectPhasesCategory.find((p) => p.id === key)!;

			return {
				...phase,
				order: idx + 1,
				status: "NOT_STARTED" as const,
				tasks: (phase.tasks || []).map((task, tIdx) => ({
					id: task.id || undefined,
					name: task.name,
					description: task.description || "",
					taskStatus: task.taskStatus || "NOT_STARTED",
					priority: task.priority || "MEDIUM",
					progress: task.progress || 0,
					legalBasis: task.legalBasis || "",
					documentsTask: task.documentsTask || [],
					assignUsers: task.assignUsers || [],
					assignee: task.assignee || "",
					startDate: task.startDate || null,
					endDate: task.endDate || null,
					dependencies: task.dependencies || [],
					documentChecklist: task.documentChecklist || [],
					templateId: task.templateId || "",
				})),
				documentProjectPhase: phase.documentProjectPhase || [],
			};
		});

		setFormData((prev) => ({
			...prev,
			phases: selectedPhases,
			tasks: selectedPhases.flatMap((p) => p.tasks),
		}));
	};

	const phaseIds = useMemo(() => formData.phases?.map((p: any) => p.id) || [], [formData.phases]);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: {
				distance: 8,
			},
		})
	);

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;

		if (over && active.id !== over.id) {
			setFormData((prev) => {
				if (!prev.phases) {
					return prev;
				}

				const oldIndex = prev.phases.findIndex((p) => p.id === active.id);
				const newIndex = prev.phases.findIndex((p) => p.id === over.id);

				const reorderedPhases = arrayMove(prev.phases, oldIndex, newIndex);

				const updatedPhasesWithOrder = reorderedPhases.map((phase, index) => ({
					...phase,
					order: index + 1,
				}));

				return {
					...prev,
					phases: updatedPhasesWithOrder,
				};
			});
		}
	}

	const handlePhaseFileUpload = async (phaseId: string, files: File[]) => {
		const newDocs: ProjectPhaseDocument[] = await Promise.all(
			files.map(async (file) => {
				const attachmentFile = await pocketbaseService.uploadFile(file, file.name);

				return {
					id: attachmentFile.id,
					name: file.name,
					url: pocketbaseService.getFileUrl(attachmentFile),
					type: "other",
					uploadedAt: new Date().toISOString(),
					uploadedBy: "Bạn",
				};
			})
		);

		const updatedPhases = formData.phases?.map((p) =>
			p.id === phaseId
				? {
					...p,
					documentProjectPhase: [...(p.documentProjectPhase || []), ...newDocs],
				}
				: p
		);

		setFormData((prev: Partial<Project>) => ({
			...prev,
			phases: updatedPhases,
		}));
	};

	const handleDeleteFile = (phaseId: string, docId: string) => {
		const updatedPhases = formData.phases?.map((p) =>
			p.id === phaseId
				? {
					...p,
					documentProjectPhase: p.documentProjectPhase?.filter((d) => d.id !== docId),
				}
				: p
		);
		setFormData((prev) => ({ ...prev, phases: updatedPhases }));
	};

	const handleDeletePhase = (phaseId: string) => {
		const updatedPhases = formData.phases?.filter((p) => p.id !== phaseId);
		setFormData((prev) => ({ ...prev, phases: updatedPhases }));
	};

	const handleDeleteTask = (taskId: string, phaseId: string) => {
		const newTasks = formData.tasks?.filter((t) => t.id !== taskId);
		const updatedPhases = formData.phases?.map((p) => (p.id === phaseId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p));
		setFormData((prev) => ({
			...prev,
			tasks: newTasks,
			phases: updatedPhases,
		}));
	};

	const handleFilterOption = (inputValue: string, option: any) => {
		return option.name.toLowerCase().includes(inputValue.toLowerCase());
	};

	const { requests, update: updateRequest, remove: removeRequest, isLoading: isRequestsLoading } = useDisbursementRequests();
	const { plans, add: addPlanOnlyProject, update: updatePlanOnlyProject, isLoading: isPlansLoading } = useDisbursementPlanOnlyProject();

	const filteredPlans = useMemo(() => {
		if (!project?.id) return [];
		return plans.filter((p) => p.projectId === project.id);
	}, [plans, project?.id]);

	const requestPeriods = useMemo(() => {
		const set = new Set<string>();
		requests.forEach((r) => set.add(normalizePeriod(r.period)));
		return Array.from(set);
	}, [requests]);

	const effectivePlan = useMemo(() => {
		if (!project?.id) return null;

		const planFromDb = filteredPlans.length > 0 ? filteredPlans[0] : null;

		if (planFromDb) {
			return {
				...planFromDb,
				items: planFromDb.items.map((item) => ({
					...item,
					period: normalizePeriod(item.period),
				})),
			};
		}

		if (requestPeriods.length > 0) {
			return makePlanFromRequests(project.id, requestPeriods);
		}

		const d = new Date();
		const ym = (off: number) => normalizePeriod(format(new Date(d.getFullYear(), d.getMonth() + off, 1), "yyyy-MM"));

		return {
			id: Math.random().toString(36).slice(2),
			projectId: project.id,
			items: [
				{ period: ym(0), plannedAmount: 300_000_000 },
				{ period: ym(1), plannedAmount: 400_000_000 },
				{ period: ym(2), plannedAmount: 300_000_000 },
			],
		} as DisbursementPlanOnlyProject;
	}, [filteredPlans, project?.id, requestPeriods]);

	const filteredRequests = useMemo(() => {
		if (!project?.id) return [];
		return requests.filter((r) => r.projectId === project.id);
	}, [requests, project?.id]);

	const LoadingSpinner = () => (
		<Card>
			<CardContent className="p-8 text-center">
				<div className="flex items-center justify-center gap-2 text-muted-foreground">
					<svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
						<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
					<p>Đang tải dữ liệu...</p>
				</div>
			</CardContent>
		</Card>
	);

	const actualByPeriod = useMemo(() => {
		const map: Record<string, number> = {};
		filteredRequests.forEach((r) => {
			const totals = calcDisbursement(r.items, r.advanceDeduction);
			map[r.period] = (map[r.period] || 0) + totals.payable * (r.completionPct / 100);
		});
		return map;
	}, [filteredRequests]);

	const handleAddPhasesFromTemplate = (selectedTemplates: ProjectPhaseCategory[]) => {
		const highestOrder = Math.max(0, ...(formData.phases?.map((p) => p.order || 0) || []));

		const newPhasesToAdd: ProjectPhase[] = selectedTemplates.map((template, index) => {
			const newPhase: ProjectPhase & { templateId?: string } = {
				...template,
				id: `new-phase-${Date.now()}-${index}`,
				templateId: template.id,
				order: highestOrder + 1 + index,
				status: "NOT_STARTED",
				startDate: new Date().toISOString().split("T")[0],
				endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
				tasks: template.tasks.map((taskTemplate, taskIndex) => ({
					...taskTemplate,
					id: `new-task-${Date.now()}-${index}-${taskIndex}`,
					taskStatus: "NOT_STARTED",
				})),
				documentProjectPhase: template.documentProjectPhase || [],
			};
			return newPhase;
		});

		setFormData((prev) => ({
			...prev,
			phases: [...(prev.phases || []), ...newPhasesToAdd],
			tasks: [...(prev.tasks || []), ...newPhasesToAdd.flatMap((p) => p.tasks)],
		}));
	};

	const existingTemplateIds = useMemo(() => {
		return formData.phases?.map((p) => (p as any).templateId).filter(Boolean) || [];
	}, [formData.phases]);

	const handleSavePhase = (phaseDataFromDialog: Partial<ProjectPhase>) => {
		if (phaseDataFromDialog.id) {
			setFormData((prev) => ({
				...prev,
				phases: prev.phases?.map((p) => (p.id === phaseDataFromDialog.id ? { ...p, ...phaseDataFromDialog } : p)),
			}));
		} else {
			const highestOrder = Math.max(0, ...(formData.phases?.map((p) => p.order || 0) || []));
			const newPhase: ProjectPhase = {
				id: `new-phase-${Date.now()}`,
				name: phaseDataFromDialog.name || "",
				description: phaseDataFromDialog.description || "",
				status: phaseDataFromDialog.status || "NOT_STARTED",
				startDate: phaseDataFromDialog.startDate,
				endDate: phaseDataFromDialog.endDate,
				legalBasis: phaseDataFromDialog.legalBasis,
				order: highestOrder + 1,
				tasks: [],
				documentProjectPhase: [],
			};

			setFormData((prev) => ({
				...prev,
				phases: [...(prev.phases || []), newPhase],
			}));
		}
	};

	const resetSelect = (field) => {
		handleInputChange(field, "");
	};

	const EditorFallback = () => (
		<div className="w-full min-h-[200px] border rounded-md bg-muted/50 flex items-center justify-center">
			<p className="text-sm text-muted-foreground">Đang tải trình soạn thảo...</p>
		</div>
	);

	return (
		<div >
			<form onSubmit={handleSubmit} className="space-y-6">
				<div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
					<div className="space-y-2 sm:max-w-3xl">
						<div className="flex items-center gap-3 flex-wrap">
							<h1 className="text-3xl font-bold text-foreground break-words">
								{mode === "create" && "Tạo Dự Án Mới"}
								{mode === "edit" && "Chỉnh Sửa Dự Án"}
								{mode === "copy" && "Sao Chép Dự Án"}
							</h1>
							<Badge className={status.className}>
								<StatusIcon className="w-3 h-3 mr-1" />
								{status.label}
							</Badge>
						</div>
						<p className="text-muted-foreground">
							{mode === "create" && "Điền thông tin dưới đây để tạo một dự án mới."}
							{mode === "edit" && `Bạn đang chỉnh sửa dự án: ${project?.name || ""}`}
							{mode === "copy" && `Tạo một bản sao từ dự án: ${project?.name || ""}`}
						</p>
					</div>
					<div className="flex items-center gap-2 flex-shrink-0">
						<Button type="button" variant="outline" onClick={onCancel}>
							<X className="w-4 h-4 mr-2" />
							Hủy
						</Button>
						<Button type="submit">
							<Save className="w-4 h-4 mr-2" />
							{mode === "edit" ? "Lưu Thay Đổi" : "Tạo Dự Án"}
						</Button>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
					<Card>
						<CardContent className="p-4 space-y-3">
							<Label htmlFor="progress" className="text-sm text-muted-foreground">
								Tiến độ tổng (%)
							</Label>
							<Slider
								id="progress"
								min={0}
								max={100}
								step={1}
								value={[formData.progress ?? 0]}
								onValueChange={([value]) => handleInputChange("progress", value)}
								className="[&>[data-orientation=horizontal]]:bg-muted [&>[data-orientation=horizontal]>div]:bg-secondary w-full"
							/>
							<div className="flex items-center gap-2">
								<Input
									type="text"
									value={formData.progress ?? ''}
									onChange={(e) => {
										const value = e.target.value;

										if (value === "") {
											handleInputChange("progress", null);
											return;
										}

										const regex = /^[0-9]+$/;
										if (regex.test(value)) {
											const numberValue = parseInt(value, 10);

											if (numberValue >= 0 && numberValue <= 100) {
												handleInputChange("progress", numberValue);
											}
										}
									}}
									className="w-20 text-center font-semibold"
									placeholder="0"
								/>
								<span className="text-muted-foreground text-sm">%</span>
							</div>
						</CardContent>
					</Card>
					<Card>
						<CardContent className="p-4">
							<Label className="text-sm text-muted-foreground">Thời Hạn</Label>
							<div className="space-y-2">
								<DatePicker
									id="endDate"
									className="w-full"
									locale={locale}
									format="DD/MM/YYYY"
									value={formData.endDate ? dayjs(formData.endDate) : null}
									onChange={(date) => {
										handleInputChange("endDate", date ? date.toDate().toISOString() : null);
									}}
								/>
							</div>
						</CardContent>
					</Card>
					<Card>
						<CardContent className="p-4">
							<Label htmlFor="teamSize" className="text-sm text-muted-foreground">
								Nhóm (thành viên)
							</Label>
							<Input
								id="teamSize"
								type="number"
								min="1"
								value={formData.teamSize || 1}
								readOnly
							/>
						</CardContent>
					</Card>
					<Card>
						<CardContent className="p-4">
							<Label htmlFor="budget" className="text-sm text-muted-foreground">
								Ngân Sách (VNĐ)
							</Label>
							<Input
								id="budget"
								type="text"
								value={formData.budget !== null && formData.budget !== undefined ? new Intl.NumberFormat('vi-VN').format(formData.budget) : ''}
								onChange={(e) => {
									const value = e.target.value;
									const cleanedValue = value.replace(/[^0-9]/g, '');

									if (cleanedValue === '') {
										handleInputChange("budget", null);
									} else {
										const numberValue = parseInt(cleanedValue, 10);
										handleInputChange("budget", numberValue);
									}
								}}
							/>
						</CardContent>
					</Card>
				</div>

				<Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
					<TabsList
						className={`flex w-full flex-nowrap overflow-x-auto gap-2 p-1 sm:grid ${mode === "create" ? "sm:grid-cols-3" : "sm:grid-cols-5"} sm:gap-0 sm:p-1 `}
					>
						<TabsTrigger className="shrink-0" value="basic">
							Thông Tin Cơ Bản
						</TabsTrigger>
						<TabsTrigger className="shrink-0" value="phases">
							Giai Đoạn
						</TabsTrigger>
						{/* <TabsTrigger className="shrink-0" value="bidding">
						Gói Thầu
					</TabsTrigger> */}
						{mode !== "create" && (
							<>
								<TabsTrigger className="shrink-0" value="disbursement">
									Giải ngân
								</TabsTrigger>
								<TabsTrigger className="shrink-0" value="problem">
									Vướng mắc
								</TabsTrigger>
							</>
						)}

						<TabsTrigger className="shrink-0" value="documents">
							Tài Liệu
						</TabsTrigger>
					</TabsList>

					<TabsContent value="basic" className="space-y-4">
						<div className="grid grid-cols-1 gap-6">
							<Card>
								<CardHeader>
									<CardTitle className="flex items-center gap-2">
										<Building className="w-5 h-5" />
										Thông Tin Dự Án
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor="name">Tên Dự Án *</Label>
										<Input
											id="name"
											value={formData.name || ""}
											onChange={(e) => handleInputChange("name", e.target.value)}
											placeholder="Nhập tên dự án"
											required
										/>
									</div>

									<div className="space-y-2">
										<Label htmlFor="description">Mô Tả</Label>
										{/* <Textarea
											id="description"
											value={formData.description || ""}
											onChange={(e) => handleInputChange("description", e.target.value)}
											placeholder="Mô tả chi tiết về dự án"
											rows={3}
										/> */}
										<Suspense fallback={<EditorFallback />}>
											<RichTextEditor
												value={formData.description || ""}
												onChange={(value) => handleInputChange("description", value === '<p><br></p>' ? '' : value)}
												placeholder="Mô tả chi tiết về dự án..."
											/>
										</Suspense>
									</div>

									<div className="space-y-2">
										<Label htmlFor="location">Địa Điểm</Label>
										<div className="relative">
											<MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
											<Input
												id="location"
												value={formData.location || ""}
												onChange={(e) => handleInputChange("location", e.target.value)}
												placeholder="Địa điểm thực hiện dự án"
												className="pl-10"
											/>
										</div>
									</div>

									<div className="relative space-y-2">
										<Label htmlFor="status">Trạng Thái</Label>
										<Select value={formData.status} onValueChange={(value) => handleInputChange("status", value as ProjectStatus)}>
											<SelectTrigger
											>
												<SelectValue placeholder="Chọn trạng thái" />
											</SelectTrigger>
											<SelectContent>
												{Object.entries(projectStatusConfig).map(([key, config]) => (
													<SelectItem key={key} value={key} className="focus:bg-primary focus:text-primary-foreground">
														{config.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>

										{/* Nút X để reset */}
										{formData.status && (
											<button
												type="button"
												onClick={() => resetSelect("status")}
												className="absolute right-8 top-11 -translate-y-1/2 text-gray-500 hover:text-gray-700"
											>
												<X size={16} />
											</button>
										)}
									</div>

									<div className="space-y-2">
										<CapitalProject value={formData.capitalProject} onChange={(v) => handleInputChange("capitalProject", v)} />
									</div>

									<div className="space-y-2">
										<FieldProject value={formData.field} onChange={(v) => handleInputChange("field", v)} />
									</div>

									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div className="grid grid-cols-1 md:grid-cols-3 gap-4 col-span-2">
											<div className="space-y-2">
												<ConstructionLevelField value={formData.constructionLevel} onChange={(v) => handleInputChange("constructionLevel", v)} />
											</div>

											<div className="space-y-2">
												<ProjectGroupField value={formData.projectGroup} onChange={(v) => handleInputChange("projectGroup", v)} />
											</div>

											<div className="space-y-2">
												<DesignStepsField value={formData.designStepCount || 1} onChange={(v) => handleInputChange("designStepCount", v)} />
											</div>
										</div>

										<div className="space-y-2">
											<Label>Cấp QD Chủ Trương Đầu Tư</Label>
											<Input value={formData.investmentLevel || ""} onChange={(e) => handleInputChange("investmentLevel", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Phê Duyệt Quyết Định Đầu Tư</Label>
											<Input
												value={formData.investmentApproval || ""}
												onChange={(e) => handleInputChange("investmentApproval", e.target.value)}
											/>
										</div>

										<div className="space-y-2">
											<Label>Chủ Đầu Tư</Label>
											<Input value={formData.investor || ""} onChange={(e) => handleInputChange("investor", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Hình Thức Đầu Tư</Label>
											<Input value={formData.investmentType || ""} onChange={(e) => handleInputChange("investmentType", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Loại Hình Quản Lý</Label>
											<Input value={formData.managementType || ""} onChange={(e) => handleInputChange("managementType", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Quy Mô Dự Án</Label>
											<Input value={formData.projectScale || ""} onChange={(e) => handleInputChange("projectScale", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Đơn Vị Thiết Kế</Label>
											<Input value={formData.designCapacity || ""} onChange={(e) => handleInputChange("designCapacity", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Ngày Lập Quyết Toán</Label>
											<DatePicker
												id="approvalDate"
												className="w-full"
												locale={locale}
												format="DD/MM/YYYY"
												value={formData.approvalDate ? dayjs(formData.approvalDate) : null}
												onChange={(date) => {
													handleInputChange("approvalDate", date ? date.toDate().toISOString() : null);
												}}
											/>
										</div>

										<div className="space-y-2">
											<Label>Loại Công Trình</Label>
											<Input
												value={formData.constructionType || ""}
												onChange={(e) => handleInputChange("constructionType", e.target.value)}
											/>
										</div>

										<div className="relative space-y-2 col-span-2">
											<Label>Phương Pháp Tổng Hợp</Label>

											<Select
												value={formData.syntheticMethod || ""}
												onValueChange={(e) => {
													handleInputChange("syntheticMethod", e);
												}}
											>
												<SelectTrigger className="w-full">
													<SelectValue placeholder="-- Chọn phương pháp --" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Tự tổng hợp">Tự tổng hợp</SelectItem>
													<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Tổng hợp từ hệ thống">Tổng hợp từ hệ thống</SelectItem>
													<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Tổng hợp từ báo cáo định kỳ">Tổng hợp từ báo cáo định kỳ</SelectItem>
													<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Kế thừa dự án trước">Kế thừa dự án trước</SelectItem>
													<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Tổng hợp từ nhà thầu">Tổng hợp từ nhà thầu</SelectItem>
													<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Tổng hợp từ đơn vị tư vấn">Tổng hợp từ đơn vị tư vấn</SelectItem>
												</SelectContent>
											</Select>

											{/* Nút X để reset */}
											{formData.syntheticMethod && (
												<button
													type="button"
													onClick={() => resetSelect("syntheticMethod")}
													className="absolute right-8 top-11 -translate-y-1/2 text-gray-400 hover:text-gray-600"
												>
													<X size={16} />
												</button>
											)}
										</div>

										<div className="space-y-2 col-span-2">
											<Label>Tiêu Chuẩn Thiết Kế</Label>
											<Input value={formData.designStandards || ""} onChange={(e) => handleInputChange("designStandards", e.target.value)} />
										</div>

										<div className="space-y-2 col-span-2">
											<Label>Mục Tiêu</Label>
											<Textarea value={formData.goals || ""} onChange={(e) => handleInputChange("goals", e.target.value)} rows={2} />
										</div>
									</div>
								</CardContent>
							</Card>

							<Card>
								<CardHeader>
									<CardTitle>Thông Tin Gói Thầu</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="grid grid-cols-2 gap-4">
										<div className="space-y-4">
											<div className="space-y-2">
												<Label>Số TBMT</Label>
												<Input value={formData.numberTBMT || ""} onChange={(e) => handleInputChange("numberTBMT", e.target.value)} />
											</div>

											<div className="space-y-2">
												<Label>Thời Gian Thực Hiện</Label>
												<Input value={formData.timeExecution || ""} onChange={(e) => handleInputChange("timeExecution", e.target.value)} />
											</div>

											<div className="space-y-2">
												<Label>
													Giá Trúng Thầu (VNĐ) <span className="text-red-500">*</span>
												</Label>
												<div className="relative">
													<DollarSign className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
													<Input
														id="contractorPrice"
														type="text"
														value={formData.contractorPrice !== null && formData.contractorPrice !== undefined ? new Intl.NumberFormat('vi-VN').format(formData.contractorPrice) : ''}
														onChange={(e) => {
															const value = e.target.value;
															const cleanedValue = value.replace(/[^0-9]/g, '');

															if (cleanedValue === '') {
																handleInputChange("contractorPrice", null);
															} else {
																const numberValue = parseInt(cleanedValue, 10);
																handleInputChange("contractorPrice", numberValue);
															}
														}}
														className="pl-10"
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label>Vai Trò Thực Hiện</Label>
												<Input value={formData.roleExecutor || ""} onChange={(e) => handleInputChange("roleExecutor", e.target.value)} />
											</div>

											<div className="space-y-2">
												<Label>Văn Bản Liên Quan</Label>
												<Input
													id="file-vblq"
													type="file"
													multiple
													accept=".pdf,.doc,.docx,.xls,.xlsx"
													onChange={(e) => {
														const files = Array.from(e.target.files || []);
														const newDocs = files.map((file) => ({
															id: globalThis.crypto?.randomUUID?.() ?? `file-${Date.now()}-${Math.random()}`,
															name: file.name,
															url: URL.createObjectURL(file),
															type: toFileExt(file.name.split(".").pop()),
															uploadedAt: new Date().toISOString(),
															uploadedBy: "Bạn",
														}));
														setFormData((prev) => ({
															...prev,
															relatedDocuments: [...(prev.relatedDocuments || []), ...newDocs],
														}));
													}}
													className="hidden"
												/>

												<Label
													htmlFor="file-vblq"
													className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer ml-2"
												>
													<Plus className="w-4 h-4 mr-2" />
													Chọn tệp để tải lên...
												</Label>
												{formData.relatedDocuments && formData.relatedDocuments.length > 0 && (
													<div className="flex flex-wrap gap-2 pt-2">
														{formData.relatedDocuments.map((doc, index) => {
															let fileUrl: string;
															let fileName: string;
															let docId: string | undefined;

															if ("url" in doc) {
																fileUrl = doc.url;
																fileName = doc.name;
																docId = doc.id;
															} else {
																fileUrl = URL.createObjectURL(doc);
																fileName = doc.name;
																docId = `${doc.name}-${index}`;
															}

															const key = docId || index;
															const href = getDownloadUrl(fileUrl, fileName);

															return (
																<div key={key} className="inline-flex items-center gap-2">
																	<a
																		href={href}
																		download={doc.name}
																		target="_blank"
																		rel="noopener noreferrer"
																		className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-md hover:bg-blue-50 hover:border-blue-400 transition-colors text-sm text-blue-700 max-w-[200px]"
																		title="Tải về để xem"
																	>
																		<FileText className="w-4 h-4" />
																		<span className="truncate">{doc.name}</span>
																	</a>
																	<Button
																		type="button"
																		variant="outline"
																		size="sm"
																		onClick={() => {
																			setCurrentFile({
																				id: key,
																				url: fileUrl,
																				name: doc.name,
																				type: doc.name.split(".").pop()?.toLowerCase() || "",
																			});
																			setIsViewerOpen(true);
																		}}
																	>
																		Xem
																	</Button>
																	<Button
																		type="button"
																		variant="ghost"
																		size="icon"
																		onClick={() => {
																			setFormData((prev) => ({
																				...prev,
																				relatedDocuments: prev.relatedDocuments?.filter((d) => {
																					if ("id" in d) {
																						return d.id !== docId;
																					}
																					return d !== doc;
																				}),
																			}));
																		}}
																		aria-label="Xóa"
																	>
																		<Trash2 className="w-4 h-4 text-red-500" />
																	</Button>
																</div>
															);
														})}
													</div>
												)}
											</div>
										</div>

										<div className="space-y-4">
											<div className="relative space-y-2">
												<Label>Hình thức Thầu</Label>
												<Select
													value={formData.contractorType || ""}
													onValueChange={(e) => {
														handleInputChange("contractorType", e);
													}}
												>
													<SelectTrigger className="w-full">
														<SelectValue placeholder="-- Chọn hình thức thầu --" />
													</SelectTrigger>
													<SelectContent>
														{contractorTypeOptions.map((opt) => (
															<SelectItem key={opt.value} value={opt.value} className="focus:bg-primary focus:text-primary-foreground">
																{opt.label}
															</SelectItem>
														))}
													</SelectContent>
												</Select>

												{/* Nút X để reset */}
												{formData.contractorType && (
													<button
														type="button"
														onClick={() => resetSelect("contractorType")}
														className="absolute right-8 top-11 -translate-y-1/2 text-gray-400 hover:text-gray-600"
													>
														<X size={16} />
													</button>
												)}
											</div>

											<div className="relative space-y-2">
												<Label>Nhà Thầu</Label>

												<Select
													value={formData.contractor || ""}
													onValueChange={(e) => {
														handleInputChange("contractor", e);
														setFormData((prev) => ({
															...prev,
															contractorCompanyName:
																e === "Độc lập"
																	? [prev.contractorCompanyName?.[0] || ""]
																	: Array.isArray(prev.contractorCompanyName)
																		? prev.contractorCompanyName.filter(Boolean)
																		: [],
														}));
													}}
												>
													<SelectTrigger className="w-full">
														<SelectValue placeholder="-- Chọn nhà thầu --" />
													</SelectTrigger>
													<SelectContent>
														<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Độc lập">Độc lập</SelectItem>
														<SelectItem className="focus:bg-primary focus:text-primary-foreground" value="Liên danh">Liên danh</SelectItem>
													</SelectContent>
												</Select>

												{/* Nút X để reset */}
												{formData.contractor && (
													<button
														type="button"
														onClick={() => resetSelect("contractor")}
														className="absolute right-8 top-11 -translate-y-1/2 text-gray-400 hover:text-gray-600"
													>
														<X size={16} />
													</button>
												)}
											</div>

											{formData.contractor === "Liên danh" ? (
												<div className="space-y-2">
													<Label>Các Công Ty Liên Danh</Label>
													<div className="flex gap-2">
														<Input
															value={newCompanyName}
															onChange={(e) => setNewCompanyName(e.target.value)}
															placeholder="Nhập tên công ty và nhấn Thêm"
														/>
														<Button
															type="button"
															onClick={() => {
																const name = newCompanyName.trim();
																if (!name) return;
																setFormData((prev) => ({
																	...prev,
																	contractorCompanyName: [...(prev.contractorCompanyName || []), name],
																}));
																setNewCompanyName("");
															}}
														>
															<Plus className="w-4 h-4 mr-1" /> Thêm
														</Button>
													</div>

													{(formData.contractorCompanyName?.length ?? 0) > 0 && (
														<div className="flex flex-wrap gap-2 pt-2">
															{formData.contractorCompanyName!.map((name, idx) => (
																<Badge key={`${name}-${idx}`} variant="secondary" className="gap-1">
																	{name}
																	<button
																		type="button"
																		onClick={() =>
																			setFormData((prev) => ({
																				...prev,
																				contractorCompanyName: (prev.contractorCompanyName || []).filter(
																					(_, i) => i !== idx
																				),
																			}))
																		}
																		aria-label="Xóa công ty"
																		title="Xóa"
																		className="inline-flex"
																	>
																		<X className="w-3 h-3 ml-1" />
																	</button>
																</Badge>
															))}
														</div>
													)}
												</div>
											) : (
												<div className="space-y-2">
													<Label>Tên Công Ty Trúng Thầu</Label>
													<Input
														value={formData.contractorCompanyName?.[0] || ""}
														onChange={(e) =>
															setFormData((prev) => ({
																...prev,
																contractorCompanyName: [e.target.value],
															}))
														}
														placeholder="Nhập tên công ty"
													/>
												</div>
											)}
										</div>
									</div>
								</CardContent>
							</Card>

							<Card>
								<CardHeader>
									<CardTitle>Chi Tiết Thực Hiện</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="grid grid-cols-2 gap-4">
										<div className="space-y-2">
											<Label htmlFor="startDate">Ngày Bắt Đầu</Label>
											<DatePicker
												id="startDate"
												className="w-full"
												locale={locale}
												format="DD/MM/YYYY"
												value={formData.startDate ? dayjs(formData.startDate) : null}
												onChange={(date) => {
													handleInputChange("startDate", date ? date.toDate().toISOString() : null);
												}}
											/>
										</div>

										<div className="space-y-2">
											<Label htmlFor="endDate">Ngày Kết Thúc</Label>
											<DatePicker
												id="endDate"
												className="w-full"
												locale={locale}
												format="DD/MM/YYYY"
												value={formData.endDate ? dayjs(formData.endDate) : null}
												onChange={(date) => {
													handleInputChange("endDate", date ? date.toDate().toISOString() : null);
												}}
											/>
										</div>
									</div>

									<div className="space-y-2">
										{/* <Label>Người quản lý</Label>
										<div className="relative">
											<Select
												key={formData.userManager?.id || "no-manager"}
												value={formData.userManager?.id || ""}
												onValueChange={(value) => {
													const selectedUser = users.find((u) => u.id === value);
													handleInputChange("userManager", selectedUser || null);
												}}
											>
												<SelectTrigger className="pl-10 w-full justify-start">
													<UserCircle2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
													<SelectValue
														placeholder="Chọn người quản lý dự án"
													>
														{formData.userManager
															? formData.userManager.fullName
															: "Chọn người quản lý dự án"}
													</SelectValue>
												</SelectTrigger>
												<SelectContent>
													{users
														.filter((user) =>
															[ROLES.PROJECT_MANAGER, ROLES.ADMIN].includes(user.roleCode as any)
														)
														.map((user) => (
															<SelectItem key={user.id} value={user.id}>
																{user.fullName}
															</SelectItem>
														))}
												</SelectContent>
											</Select>
										</div> */}
									</div>

									<div className="space-y-2">
										<Label>Người quản lý</Label>
										<GenericSingleSelect
											options={users.filter((user) =>
												[ROLES.PROJECT_MANAGER, ROLES.ADMIN].includes(user.roleCode as any)
											)}
											valueKey="id"
											labelKey="fullName"
											value={formData.userManager?.id}
											onChange={(userId) => {
												const selectedUser = users.find((u) => u.id === userId);
												handleInputChange("userManager", selectedUser || null);
											}}
											placeholder="Tìm kiếm người quản lý (tên hoặc email)..."
											searchFields={['fullName', 'email']} // Tìm kiếm theo cả tên và email
											renderOption={(user) => (
												<div>
													<span className="font-medium text-sm">{user.fullName}</span>
													{user.email && <span className="text-xs text-gray-500 ml-2">({user.email})</span>}
												</div>
											)}
										/>
									</div>
									<div className="space-y-2">
										<Label>Thành viên</Label>
										<GenericMultiSelect
											options={users.filter(
												(user) => user.id !== formData.userManager?.id && user.roleCode !== ROLES.VIEWER
											)}
											valueKey="id"
											labelKey="fullName"
											value={selectedTeamMembers}
											onChange={setSelectedTeamMembers}
											placeholder="Tìm kiếm thành viên (tên hoặc email)..."
											searchFields={['fullName', 'email']} // Tìm kiếm theo cả tên và email
											maxTagCount={5} // Hiển thị tối đa 3 tag, còn lại sẽ hiện "+N"
											renderOption={(user) => (
												<div>
													<span className="font-medium text-sm">{user.fullName}</span>
													{user.email && (
														<span className="text-xs text-gray-500 ml-2">({user.email})</span>
													)}
												</div>
											)}
										/>
									</div>

									{/* <div className="space-y-2">
										<Label>Thành viên</Label>

										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button
													variant="outline"
													className="w-full justify-start h-auto flex flex-wrap gap-1"
												>
													{selectedTeamMembers.length > 0 ? (
														selectedTeamMembers.map((memberId) => {
															const member = users.find((u) => u.id === memberId);
															return (
																<Badge
																	key={memberId}
																	variant="outline"
																	className="flex items-center gap-1 text-foreground border-muted"
																>
																	<span>{member?.fullName}</span>
																	{member?.email && (
																		<span className="text-xs text-muted-foreground">
																			({member.email})
																		</span>
																	)}
																</Badge>
															);
														})
													) : (
														<span className="text-muted-foreground font-normal">
															Chọn thành viên...
														</span>
													)}
												</Button>
											</DropdownMenuTrigger>

											<DropdownMenuContent
												className="max-h-64 overflow-y-auto w-[--radix-dropdown-menu-trigger-width]"
												align="start"
											>
												{users
													.filter((user) => user.id !== formData.userManager?.id && user.roleCode !== ROLES.VIEWER)
													.map((user) => {
														const isSelected = selectedTeamMembers.includes(user.id);
														return (
															<DropdownMenuCheckboxItem
																key={user.id}
																checked={isSelected}
																onCheckedChange={(checked) => {
																	setSelectedTeamMembers((prev) =>
																		checked
																			? [...prev, user.id]
																			: prev.filter((id) => id !== user.id)
																	);
																}}
															>
																<div className="flex flex-col">
																	<span className="font-medium">{user.fullName}</span>
																	{user.email && (
																		<span className="text-xs text-muted-foreground">
																			{user.email}
																		</span>
																	)}
																</div>
															</DropdownMenuCheckboxItem>
														);
													})}
											</DropdownMenuContent>
										</DropdownMenu>

									</div> */}


									<div className="space-y-2">
										<Label htmlFor="teamSize">Quy Mô Nhóm</Label>
										<div className="relative">
											<Users className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
											<Input
												id="teamSize"
												type="number"
												min="1"
												value={formData.teamSize || 1}
												readOnly // Make this read-only as it's calculated
												className="pl-10"
											/>
										</div>
									</div>

									<div className="space-y-2">
										<Label htmlFor="budget">Ngân Sách (VNĐ)</Label>
										<div className="relative">
											<DollarSign className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
											<Input
												id="budget"
												type="text"
												value={formData.budget !== null && formData.budget !== undefined ? new Intl.NumberFormat('vi-VN').format(formData.budget) : ''}
												onChange={(e) => {
													const value = e.target.value;
													const cleanedValue = value.replace(/[^0-9]/g, '');

													if (cleanedValue === '') {
														handleInputChange("budget", null);
													} else {
														const numberValue = parseInt(cleanedValue, 10);
														handleInputChange("budget", numberValue);
													}
												}}
												className="pl-10"
											/>
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
					</TabsContent>

					<TabsContent value="bidding">
						<Card>
							<CardHeader>
								<CardTitle>Thông Tin Gói Thầu</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="space-y-4">
										<div className="space-y-2">
											<Label>Số TBMT</Label>
											<Input value={formData.numberTBMT || ""} onChange={(e) => handleInputChange("numberTBMT", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Thời Gian Thực Hiện</Label>
											<Input value={formData.timeExecution || ""} onChange={(e) => handleInputChange("timeExecution", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>
												Giá Trúng Thầu (VNĐ) <span className="text-red-500">*</span>
											</Label>
											<div className="relative">
												<DollarSign className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
												<Input
													id="contractorPrice"
													type="number"
													min="0"
													value={formData.contractorPrice || 0}
													onChange={(e) => handleInputChange("contractorPrice", parseInt(e.target.value))}
													className="pl-10"
												/>
											</div>
										</div>

										<div className="space-y-2">
											<Label>Vai Trò Thực Hiện</Label>
											<Input value={formData.roleExecutor || ""} onChange={(e) => handleInputChange("roleExecutor", e.target.value)} />
										</div>

										<div className="space-y-2">
											<Label>Văn Bản Liên Quan</Label>
											<Input
												type="file"
												multiple
												accept=".pdf,.doc,.docx,.xls,.xlsx"
												onChange={(e) => {
													const files = Array.from(e.target.files || []);
													const newDocs = files.map((file) => ({
														id: globalThis.crypto?.randomUUID?.() ?? `file-${Date.now()}-${Math.random()}`,
														name: file.name,
														url: URL.createObjectURL(file),
														type: toFileExt(file.name.split(".").pop()),
														uploadedAt: new Date().toISOString(),
														uploadedBy: "Bạn",
													}));
													setFormData((prev) => ({
														...prev,
														relatedDocuments: [...(prev.relatedDocuments || []), ...newDocs],
													}));
												}}
											/>
											{formData.relatedDocuments && formData.relatedDocuments.length > 0 && (
												<div className="flex flex-wrap gap-2 pt-2">
													{formData.relatedDocuments.map((doc, index) => {
														let fileUrl: string;
														let fileName: string;
														let docId: string | undefined;

														if ("url" in doc) {
															fileUrl = doc.url;
															fileName = doc.name;
															docId = doc.id;
														} else {
															fileUrl = URL.createObjectURL(doc);
															fileName = doc.name;
															docId = `${doc.name}-${index}`;
														}

														const key = docId || index;
														const href = getDownloadUrl(fileUrl, fileName);

														return (
															<div key={key} className="inline-flex items-center gap-2">
																<a
																	href={href}
																	download={doc.name}
																	target="_blank"
																	rel="noopener noreferrer"
																	className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-md hover:bg-muted/50 transition-colors text-sm text-primary max-w-[200px]"
																	title="Tải về để xem"
																>
																	<FileText className="w-4 h-4" />
																	<span className="truncate">{doc.name}</span>
																</a>
																<Button
																	type="button"
																	variant="outline"
																	size="sm"
																	onClick={() => {
																		setCurrentFile({
																			id: key,
																			url: fileUrl,
																			name: doc.name,
																			type: doc.name.split(".").pop()?.toLowerCase() || "",
																		});
																		setIsViewerOpen(true);
																	}}
																>
																	Xem
																</Button>
																<Button
																	type="button"
																	variant="ghost"
																	size="icon"
																	onClick={() => {
																		setFormData((prev) => ({
																			...prev,
																			relatedDocuments: prev.relatedDocuments?.filter((d) => {
																				if ("id" in d) {
																					return d.id !== docId;
																				}
																				return d !== doc;
																			}),
																		}));
																	}}
																	aria-label="Xóa"
																>
																	<Trash2 className="w-4 h-4 text-red-500" />
																</Button>
															</div>
														);
													})}
												</div>
											)}
										</div>
									</div>

									<div className="space-y-4">
										<div className="space-y-2">
											<Label>Nhà Thầu</Label>
											<Select
												value={formData.contractor || ""}
												onValueChange={(v) => {
													handleInputChange("contractor", v);
													setFormData((prev) => ({
														...prev,
														contractorCompanyName:
															v === "Độc lập"
																? [prev.contractorCompanyName?.[0] || ""]
																: Array.isArray(prev.contractorCompanyName)
																	? prev.contractorCompanyName.filter(Boolean)
																	: [],
													}));
												}}
											>
												<SelectTrigger>
													<SelectValue placeholder="-- Chọn nhà thầu --" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="Độc lập">Độc lập</SelectItem>
													<SelectItem value="Liên danh">Liên danh</SelectItem>
												</SelectContent>
											</Select>
										</div>

										{formData.contractor === "Liên danh" ? (
											<div className="space-y-2">
												<Label>Các Công Ty Liên Danh</Label>
												<div className="flex gap-2">
													<Input
														value={newCompanyName}
														onChange={(e) => setNewCompanyName(e.target.value)}
														placeholder="Nhập tên công ty và nhấn Thêm"
													/>
													<Button
														type="button"
														onClick={() => {
															const name = newCompanyName.trim();
															if (!name) return;
															setFormData((prev) => ({
																...prev,
																contractorCompanyName: [...(prev.contractorCompanyName || []), name],
															}));
															setNewCompanyName("");
														}}
													>
														<Plus className="w-4 h-4 mr-1" /> Thêm
													</Button>
												</div>

												{(formData.contractorCompanyName?.length ?? 0) > 0 && (
													<div className="flex flex-wrap gap-2 pt-2">
														{formData.contractorCompanyName!.map((name, idx) => (
															<Badge key={`${name}-${idx}`} variant="secondary" className="gap-1">
																{name}
																<button
																	type="button"
																	onClick={() =>
																		setFormData((prev) => ({
																			...prev,
																			contractorCompanyName: (prev.contractorCompanyName || []).filter((_, i) => i !== idx),
																		}))
																	}
																	aria-label="Xóa công ty"
																	title="Xóa"
																	className="inline-flex"
																>
																	<X className="w-3 h-3 ml-1" />
																</button>
															</Badge>
														))}
													</div>
												)}
											</div>
										) : (
											<div className="space-y-2">
												<Label>Tên Công Ty Trúng Thầu</Label>
												<Input
													value={formData.contractorCompanyName?.[0] || ""}
													onChange={(e) =>
														setFormData((prev) => ({
															...prev,
															contractorCompanyName: [e.target.value],
														}))
													}
													placeholder="Nhập tên công ty"
												/>
											</div>
										)}
									</div>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="phases" className="space-y-4">
						<Card>
							<CardHeader className="flex flex-row items-center justify-between">
								<CardTitle>Giai Đoạn Dự Án</CardTitle>
								{formData.phases && formData.phases.length > 0 && mode !== "create" && (
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button type="button" variant="outline">
												<Plus className="w-4 h-4 mr-2" />
												Thêm Giai Đoạn
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent>
											<DropdownMenuItem
												onClick={() => {
													setEditingPhase(null);
													setIsPhaseCreateEditDialogOpen(true);
												}}
											>
												<PlusCircle className="mr-2 h-4 w-4" />
												<span>Tạo giai đoạn mới</span>
											</DropdownMenuItem>

											<DropdownMenuItem onClick={() => setIsPhaseTemplateDialogOpen(true)}>
												<Library className="mr-2 h-4 w-4" />
												<span>Thêm từ giai đoạn mẫu</span>
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								)}
							</CardHeader>

							<CardContent>
								{formData.phases && formData.phases.length > 0 && mode !== "create" ? (
									<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
										<SortableContext items={phaseIds} strategy={verticalListSortingStrategy}>
											<div className="space-y-4">
												{formData.phases.map((phase) => (
													<SortablePhaseCard
														key={phase.id}
														phase={phase}
														project={formData}
														projects={projects}
														expandedPhases={expandedPhases}
														onToggleTasks={togglePhaseTasks}
														onDeleteTask={handleDeleteTask}
														onEditPhase={(phaseToEdit) => {
															setEditingPhase(phaseToEdit);
															setIsPhaseCreateEditDialogOpen(true);
														}}
														onDeletePhase={handleDeletePhase}
														onFileUpload={handlePhaseFileUpload}
														onDeleteFile={handleDeleteFile}
														onViewFile={(file) => {
															setCurrentFile(file);
															setIsViewerOpen(true);
														}}
														getDownloadUrl={getDownloadUrl}
														onTaskSave={handleSaveTask}
													/>
												))}
											</div>
										</SortableContext>
									</DndContext>
								) : !(formData.phases && formData.phases.length > 0) && mode !== "create" ? (
									<div className="text-center py-8 border-2 border-dashed rounded-lg">
										<FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
										<p className="text-muted-foreground mb-4">Chưa có giai đoạn nào được tạo cho dự án này.</p>
										<p className="text-sm text-muted-foreground">Bắt đầu bằng cách tạo một giai đoạn mới hoặc thêm từ danh sách mẫu có sẵn.</p>

										<div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
											<Button
												type="button"
												onClick={() => {
													setEditingPhase(null);
													setIsPhaseCreateEditDialogOpen(true);
												}}
												className="w-full sm:w-auto"
											>
												<PlusCircle className="w-4 h-4 mr-2" />
												Tạo Giai Đoạn Mới
											</Button>

											<Button
												type="button"
												variant="outline"
												onClick={() => {
													setIsPhaseTemplateDialogOpen(true);
												}}
												className="w-full sm:w-auto"
											>
												<Library className="w-4 h-4 mr-2" />
												Thêm từ Giai Đoạn Mẫu
											</Button>
										</div>
									</div>
								) : null}

								{mode === "create" && (
									<div className="antd-transfer-responsive-wrapper">
										<Transfer
											dataSource={transferData}
											targetKeys={targetKeys}
											onChange={handlePhaseChange}
											showSearch
											filterOption={handleFilterOption}
											onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
												setLeftSelectionOrder(() => {
													const newMap: Record<string, number> = {};
													sourceSelectedKeys.forEach((k, idx) => {
														newMap[String(k)] = idx + 1;
													});
													return newMap;
												});
											}}
											listStyle={(direction) => ({
												width: "100%",
												height: "550px",

												"@media (min-width: 768px)": {
													width: "300px",
													height: "600px",
												},
											})}
											render={(item) => {
												const phase = projectPhasesCategory.find((t) => t.id === item.id);
												if (!phase) return item.name;

												const isLeft = !targetKeys.includes(item.id as string);
												const order = isLeft ? leftSelectionOrder[item.id] : null;

												return (
													<div className="relative flex flex-col gap-1 p-2 border rounded-md bg-white shadow-sm w-full">
														<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 w-full">
															<span className="font-medium text-sm sm:text-base whitespace-normal break-words flex-1">
																{phase.name}
															</span>
															<Button
																type="button"
																size="sm"
																className="px-1 py-0 text-xs h-6 flex-shrink-0"
																variant="outline"
																onClick={(e) => {
																	e.stopPropagation();
																	setCurrentPhaseId(item.id);
																	setIsPhaseDialogOpen(true);
																}}
															>
																Xem chi tiết
															</Button>
														</div>

														{phase.description && (
															<p className="text-xs text-muted-foreground break-words whitespace-normal">{phase.description}</p>
														)}
														{phase.legalBasis && (
															<p className="text-xs text-blue-600 break-words whitespace-normal">{phase.legalBasis}</p>
														)}

														{order && (
															<span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center shadow absolute bottom-2 right-2">
																{order}
															</span>
														)}
													</div>
												);
											}}
											titles={["Giai đoạn khả dụng", "Giai đoạn đã chọn"]}
											className="flex-col md:flex-row"
										/>
									</div>
								)}
							</CardContent>
						</Card>
					</TabsContent>

					{mode !== "create" && mode !== "copy" && (
						<>
							<TabsContent value="disbursement">
								<DisbursementTabContent
									project={project}
									effectivePlan={effectivePlan}
									actualByPeriod={actualByPeriod}
									filteredRequests={filteredRequests}
									updateRequest={updateRequest}
									removeRequest={removeRequest}
									addPlanOnlyProject={addPlanOnlyProject}
									updatePlanOnlyProject={updatePlanOnlyProject}
									filteredPlans={filteredPlans}
									isRequestsLoading={isRequestsLoading}
									isPlansLoading={isPlansLoading}
									isProjectsLoading={isProjectsLoading}
									LoadingSpinner={LoadingSpinner}
								/>
							</TabsContent>

							<TabsContent value="problem" className="space-y-4">
								<DifficultyTable projectId={project.id} />
							</TabsContent>
						</>
					)}

					<TabsContent value="documents" className="space-y-4">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">Quản lý tài liệu dự án</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="mb-4">
									<Button
										type="button"
										variant="outline"
										onClick={() => {
											setCurrentFolderId(null);
											setIsFolderDialogOpen(true);
										}}
									>
										<Plus className="w-4 h-4 mr-2" />
										Thêm Thư Mục Gốc
									</Button>
								</div>
								{(formData.documentFolder?.length || 0) > 0 ? (
									<div>{renderFolderTree(formData.documentFolder!)}</div>
								) : (
									<div className="text-center py-8 border-2 border-dashed rounded-lg">
										<FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
										<p className="text-muted-foreground mb-4">Chưa có thư mục hay tài liệu nào.</p>
									</div>
								)}
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>

				<ProjectPhaseDialog
					open={isPhaseDialogOpen}
					onClose={() => setIsPhaseDialogOpen(false)}
					onViewFile={(file) => {
						setCurrentFile(file);
						setIsViewerOpen(true);
					}}
					phase={
						transferData?.find((p) => {
							return p.id === currentPhaseId;
						}) || null
					}
				/>

				<Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Thêm Thư Mục</DialogTitle>
						</DialogHeader>
						<div className="space-y-4 py-4">
							<div className="space-y-2">
								<Label htmlFor="folderName">Tên Thư Mục *</Label>
								<Input
									id="folderName"
									value={newFolderName}
									onChange={(e) => setNewFolderName(e.target.value)}
									placeholder="Nhập tên thư mục"
									required
								/>
							</div>
						</div>
						<DialogFooter>
							<Button type="button" variant="outline" onClick={() => setIsFolderDialogOpen(false)}>
								Hủy
							</Button>
							<Button type="button" onClick={handleAddFolder} disabled={!newFolderName}>
								Thêm
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>

				<FileViewerDialog editable={true} open={isViewerOpen} onOpenChange={setIsViewerOpen} file={currentFile} />

				<PhaseTemplateSelectionDialog
					open={isPhaseTemplateDialogOpen}
					onOpenChange={setIsPhaseTemplateDialogOpen}
					templates={projectPhasesCategory}
					existingTemplateIds={existingTemplateIds}
					onAddPhases={handleAddPhasesFromTemplate}
				/>

				<PhaseCreateEditDialog
					open={isPhaseCreateEditDialogOpen}
					onOpenChange={setIsPhaseCreateEditDialogOpen}
					initialData={editingPhase}
					onSave={handleSavePhase}
				/>
			</form>
		</div>
	);
}
