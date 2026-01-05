// import { User } from './user';
export interface RoleResponse {
  id?: string;
  name: string;
  code: string;
  description?: string;
}

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  gender: "male" | "female" | "other";
  birthday: string;
  isFistLogin: boolean
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  roleId: string;
  roleName: string;
  roleCode: string;
}


export type Gender = "male" | "female" | "other";

export interface UserDTO {
  id?: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  isFistLogin?: boolean
  gender: Gender;
  birthday: string | Date;
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  role: RoleResponse;
}

export interface UserRequest {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  gender: Gender;
  birthday: string;
  password: string;
  roleId: string;
}

export interface UserUpdateRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  gender?: Gender;
  birthday?: string;
  isFistLogin?: boolean;
  status?: "ACTIVE" | "INACTIVE" | "BLOCKED";
  roleId?: string;
}

// Đổi mật khẩu
export interface UserPasswordRequest {
  id: string;
  password: string;
  confirmPassword: string;
}


export interface UserPageResponse {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalElemeUsernts: number;
  users: UserDTO[];
}

export type UserPayload = Omit<User, "id" | "roleName"> & {
};

export interface UserActivity {
  id: string;
  fullName: string;
  action: string;
  createdAt: string;
}

export interface UserHistoryActivity extends Omit<UserActivity, "id">{
  id: {
    timestamp: number;
    date: string;
  };
}

export interface UserHistoryActivityPageResponse {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalElements: number;
  users: UserHistoryActivity[];
}