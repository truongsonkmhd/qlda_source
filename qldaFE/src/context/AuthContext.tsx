import { LoginPayload, User } from '@/types/auth';
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import authService from '@/services/authService';
import { ROLE_PERMISSIONS, type Permission } from '@/config/permissions';

interface AuthContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  forgot: () => void;
  signUp: () => Promise<void>;
  isLoading: boolean;
  hasRole: (allowedRoles: string[]) => boolean;
  hasPermission: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      }
    } catch (error) {
      console.error('Không thể lấy thông tin người dùng:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (payload: LoginPayload) => {
    const response = await authService.login(payload);
    setUser(response.user);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const forgot = () => {
    authService.logout();
    setUser(null);
  };

  const signUp = async () => {
    authService.signUp();
  };

  const hasRole = (allowedRoles: string[]): boolean => {
    if (!user || !user.role || !user.role.code) return false;
    return allowedRoles.includes(user.role.code);
  };

  const hasPermission = (permission: Permission): boolean => {
    const userRole = user?.role?.code;
    if (!userRole) return false;
    const userPermissions = ROLE_PERMISSIONS[userRole as keyof typeof ROLE_PERMISSIONS] || [];
    return userPermissions.includes(permission);
  };

  const value = {
    user,
    setUser, // ✅ thêm vào đây
    isAuthenticated: !!user,
    login,
    logout,
    forgot,
    signUp,
    isLoading,
    hasRole,
    hasPermission,
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth phải được sử dụng bên trong một AuthProvider');
  }
  return context;
};
