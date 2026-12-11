import React from 'react';
import { Navigate } from 'react-router-dom';
import { useGrowth360 } from '@/context/Growth360Context';
import { accessControl } from '@/services/accessControl';

export const StudentRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, authLoading } = useGrowth360();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600 text-sm">
        Verifying student session...
      </div>
    );
  }
  if (!accessControl.canAccessStudentPortal(session)) {
    return <Navigate to="/auth/student" replace />;
  }
  return <>{children}</>;
};

export const StaffRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, authLoading } = useGrowth360();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600 text-sm">
        Verifying staff credentials...
      </div>
    );
  }
  if (!accessControl.canAccessStaffPortal(session)) {
    return <Navigate to="/auth/staff" replace />;
  }
  return <>{children}</>;
};
