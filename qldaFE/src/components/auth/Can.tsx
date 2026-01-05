// src/components/auth/Can.tsx (Tạo file mới)

import React from 'react';
import { useAuth } from '@/context/AuthContext'; // Đảm bảo đúng đường dẫn
import type { Permission } from '@/config/permissions';

interface CanProps {
  children: React.ReactNode;
  requiredPermission: Permission;
}

const Can: React.FC<CanProps> = ({ children, requiredPermission }) => {
  const { hasPermission } = useAuth();

  if (hasPermission(requiredPermission)) {
    return <>{children}</>;
  }

  return null;
};

export default Can;
