import { documentID } from ".";

export interface LoginPayload {
  username: string;
  password: string;
  isRememberMe: boolean;
}

export interface RoleResponse {
  name: string;
  description: string;
  code: string;
}

export interface User {
  id: string;
  gender: 'male' | 'female' | 'other';
  birthday: Date;
  username: string;
  email: string;
  isFistLogin: boolean;
  phone: string;
  fullName: string;
  role: RoleResponse | null;
}


export interface LoginData {
  isAuthenticated: boolean;
  token: string;
  refreshToken: string;
  user: User;
}