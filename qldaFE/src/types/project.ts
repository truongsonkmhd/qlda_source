// import { ProjectPhase } from '@/types/project';
// import { Project } from '@/types/project';
const EXTENSIONS = ["pdf", "docx", "jpg", "png", "xlsx"] as const;
type FileExt = (typeof EXTENSIONS)[number] | "other";

import { PhaseStatus } from "@/config/phaseStatusConfig";
import { TaskStatus } from "@/config/taskStatusConfig";
import { Priority } from "@/config/priorityConfig";
import { ProjectStatus } from "@/config/projectStatusConfig";
import { User } from "./user";

export const toFileExt = (extRaw?: string): FileExt => {
  const ext = (extRaw ?? "").toLowerCase();
  return (EXTENSIONS as readonly string[]).includes(ext)
    ? (ext as FileExt)
    : "other";
};
// export interface Project {
//   id: string;
//   name: string;
//   description: string;
//   status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
//   progress: number;
//   startDate: string;
//   endDate: string;
//   teamSize: number;
//   budget: number;
//   manager: string;
//   category?: string;
//   location?: string;

//   //  Các trường mở rộng cho quản lý pháp lý đầu tư
//   investmentLevel?: string; // Cấp quyết định chủ trương đầu tư (e.g. "Trung ương", "Tỉnh", "Huyện")
//   investmentApproval?: string; // Cấp phê duyệt quyết định đầu tư
//   projectGroup?: string; // Nhóm dự án (A, B, C,...)
//   investor?: string; // Chủ đầu tư
//   investmentType?: string; // Hình thức đầu tư (BT, BOT, PPP, ngân sách,...)
//   managementType?: string; // Loại hình quản lý dự án
//   projectScale?: string; // Quy mô dự án (Số căn, diện tích, quy mô tài chính...)
//   designStepCount?: number; // Số bước thiết kế (1 bước, 2 bước...)
//   designCapacity?: string; // Năng lực thiết kế (có thể chọn tên đơn vị/tổ chức)
//   approvalDate?: string; // Ngày lập quyết toán
//   legalDocuments?: string[]; // Danh sách tài liệu pháp lý đính kèm URL

//   //  Các trường mở rộng cho thông tin xây dựng
//   constructionLevel?: string; // Cấp công trình (1, 2, 3,...)
//   constructionType?: string; // Loại công trình (nhà ở, công nghiệp,...)
//   constructionLocation?: string; // Địa điểm xây dựng
//   designStandards?: string; // Tiêu chuẩn áp dụng (TCVN, QCVN...)

//   //  Quản lý hồ sơ và mục tiêu
//   goals?: string; // Mục tiêu dự án
//   syntheticMethod?: string; // Phương pháp tổng hợp / tiếp cận / thực hiện
//   notes?: string; // Ghi chú khác

//   //  Trường sẵn có
//   phases?: ProjectPhase[];
//   tasks?: ProjectTask[];
//   createdAt?: string;
//   updatedAt?: string;

//   //thông tin gói thầu
//   numberTBMT?: string; // Số TBMT
//   timeExceution?: string; // Thời gian thực hiện
//   contractorCompanyName?: string[]; // Tên công ty trúng thầu
//   contrator: string; // Nhà thầu
//   contractorPrice?: number; // Giá trúng thầu
//   relatedDocuments?: BaseDocument[]; // Văn bản liên quan (có thể là danh sách URL
//   roleExecutor?: string; // Vai trò thực hiện (có thể là tên người hoặc nhóm)

//   // Nguồn vốn
//   capitalProject?: string; // Nguồn vốn (có thể là tên nguồn vốn hoặc mã nguồn vốn)

//   //Lĩnh vực
//   field?: string; // Lĩnh vực (có thể là tên lĩnh vực hoặc mã lĩnh vực)

//   //Tài liệu dự án
//   documentFolder?: DocumentFolder[];

//   // Các mốc quan trọng của dự án
//   milestones?: milestone[];
// }

export interface milestone {
  id: string;
  milestioneName?: string;
}

export interface DocumentFolder {
  id: string;
  name: string;
  subfolders: DocumentFolder[];
  files: BaseDocument[];
}

export interface ProjectPhaseTemplate {
  id: string;
  projectPhase: ProjectPhase[];
}

export interface ProjectPhase {
  id?: string;
  name: string;
  phaseCode?: string;
  description: string;
  order: number;
  status: PhaseStatus;
  startDate?: string;
  endDate?: string;
  documentProjectPhase?: ProjectPhaseDocument[];
  tasks: ProjectTask[];
  legalBasis?: string;
  progress?: number;
}

export interface ProjectPhaseCategory extends ProjectPhase {
  createdAt?: string;
  updatedAt?: string;
}
export interface ProjectTask {
  id?: string;
  templateId?: string;
  name: string;
  description?: string;
  taskStatus: TaskStatus;
  priority: Priority;
  progress: number;

  // Optional fields
  assignee?: string;
  startDate?: string;
  endDate?: string;
  assignUsers?: User[];
  dependencies?: string[];
  documentsTask?: BaseDocument[];
  legalBasis?: string;
  documentChecklist?: DocumentChecklistItem[];

  // refs
  projectDTO?: Project;
  projectPhaseDTO?: ProjectPhase;

  phaseId?: string;
}

export interface ProjectTaskPayLoadForAdd extends ProjectTask {
  phaseId: string;
}

export interface BaseDocument {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
  type: FileExt;
}

export interface ProjectPhaseDocument extends BaseDocument {
  description?: string;
}

export interface ProjectTaskDocument extends BaseDocument {
  description?: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  phases: ProjectPhase[];
}

export interface RelatedDocument {
  id?: string;
  name: string;
  url: string;
  type: string;
}

export interface DocumentFile {
  name: string;
  url: string;
  type: string;
}

export interface PageResponse<T> {
  page: number;
  size: number;
  total: number;
  data: T[];
}

export interface ProjectPayload {
  name: string;
  description?: string;
  status: ProjectStatus;
  progress?: number;

  startDate?: string;
  endDate?: string;
  teamSize?: number;
  budget?: number;

  manager?: string;
  category?: string;
  location?: string;

  investmentLevel?: string;
  investmentApproval?: string;
  projectGroup?: string;
  investor?: string;
  investmentType?: string;
  managementType?: string;
  projectScale?: string;

  designStepCount?: number;
  designCapacity?: string;
  approvalDate?: string;
  legalDocuments?: string[];

  constructionLevel?: string;
  constructionType?: string;
  constructionLocation?: string;
  designStandards?: string;

  goals?: string;
  syntheticMethod?: string;
  notes?: string;

  phases?: ProjectPhase[];
  tasks?: ProjectTask[];

  difficulties?: Difficulty[];

  numberTBMT?: string;
  timeExecution?: string;
  contractorCompanyName?: string[];
  contractor?: string;
  contractorPrice?: number;
  contractorType?: string;
  relatedDocuments?: (RelatedDocument | File)[];

  roleExecutor?: string;
  capitalProject?: string;
  field?: string;

  documentFolder?: DocumentFolder[];
  milestones?: string[];

  userManager?: User;
  userMembers?: User[]
}

export interface Project extends ProjectPayload {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentChecklistItem {
  id?: string;
  name: string;
  isCompleted: boolean;
  linkedDocumentIds: string[] | null;
}

export interface ProjectForReport extends Project {
  progress: number;
  teamSize: number;
  budget: number;
}

export type Difficulty = {
  id: string;
  name: string;
  description?: string;
  isProcessed?: boolean;
  difficultTask?: string;
  difficultPhase?: string;
  occurredAt?: string;
}

export interface ProjectTaskSearchAdvancedParams {
  mode: "advanced";
  taskStatus?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
  progressMin?: number;
  progressMax?: number;
  page?: number;
  size?: number;
  sort?: string;
}

export interface ProjectTaskSearchNormalParams {
  
  mode: "normal";
  keyword?: string;
  taskStatus?: string;
}

export interface DiscussTask {
  id?: string;
  userId: string;
  fullName: string;
  text: string;
  parentId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserTaskActivity {
  id?: string;
  fullName: string;
  action: string;
  createdAt?: string;
}

export type Filters = ProjectTaskSearchAdvancedParams | ProjectTaskSearchNormalParams;
