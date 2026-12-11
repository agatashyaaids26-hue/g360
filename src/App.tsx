import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { StaffRouteGuard, StudentRouteGuard } from '@/components/common/RouteGuards';
import { Growth360Provider } from '@/context/Growth360Context';
import { StaffLayout } from '@/layouts/StaffLayout';
import { StudentLayout } from '@/layouts/StudentLayout';
import { AboutUsContent, AboutUsPage } from '@/pages/AboutUsPage';
import { PersonalAiAgentPage } from '@/pages/common/PersonalAiAgentPage';
import { LandingPage } from '@/pages/LandingPage';
import { StaffAuthPage } from '@/pages/auth/StaffAuthPage';
import { StudentAuthPage } from '@/pages/auth/StudentAuthPage';
import { StaffCarePage } from '@/pages/staff/StaffCarePage';
import { StaffConnectPage } from '@/pages/staff/StaffConnectPage';
import { StaffDashboardPage } from '@/pages/staff/StaffDashboardPage';
import { StaffLearnPage } from '@/pages/staff/StaffLearnPage';
import { StaffProfilePage } from '@/pages/staff/StaffProfilePage';
import { StaffStudentProfilePage } from '@/pages/staff/StaffStudentProfilePage';
import { StaffTicketsPage } from '@/pages/staff/StaffTicketsPage';
import { StudentCarePage } from '@/pages/student/StudentCarePage';
import { StudentConnectPage } from '@/pages/student/StudentConnectPage';
import { StudentHomePage } from '@/pages/student/StudentHomePage';
import { StudentLearnPage } from '@/pages/student/StudentLearnPage';
import { StudentProfilePage } from '@/pages/student/StudentProfilePage';
import { StudentTicketsPage } from '@/pages/student/StudentTicketsPage';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Growth360Provider>
        <BrowserRouter>
          <Routes>
            {/* Public Landing & Auth Gateways */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/auth/student" element={<StudentAuthPage />} />
            <Route path="/auth/staff" element={<StaffAuthPage />} />

            {/* Student Portal */}
            <Route
              path="/student"
              element={
                <StudentRouteGuard>
                  <StudentLayout />
                </StudentRouteGuard>
              }
            >
              <Route index element={<StudentHomePage />} />
              <Route path="learn" element={<StudentLearnPage />} />
              <Route path="care" element={<StudentCarePage />} />
              <Route path="connect" element={<StudentConnectPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="ai-agent" element={<PersonalAiAgentPage />} />
              <Route path="tickets" element={<StudentTicketsPage />} />
              <Route path="about" element={<AboutUsContent insidePortal />} />
            </Route>

            {/* Staff Portal */}
            <Route
              path="/staff"
              element={
                <StaffRouteGuard>
                  <StaffLayout />
                </StaffRouteGuard>
              }
            >
              <Route index element={<StaffDashboardPage />} />
              <Route path="students/:id" element={<StaffStudentProfilePage />} />
              <Route path="learn" element={<StaffLearnPage />} />
              <Route path="care" element={<StaffCarePage />} />
              <Route path="connect" element={<StaffConnectPage />} />
              <Route path="profile" element={<StaffProfilePage />} />
              <Route path="ai-agent" element={<PersonalAiAgentPage />} />
              <Route path="tickets" element={<StaffTicketsPage />} />
              <Route path="about" element={<AboutUsContent insidePortal />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </Growth360Provider>
    </ErrorBoundary>
  );
};

export default App;
