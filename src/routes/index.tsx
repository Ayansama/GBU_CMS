import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootLayout } from '../layouts/RootLayout'
import { LoginPage } from '../features/auth/LoginPage'
import { LandingPage } from '../features/public/LandingPage'
import { DocumentationPage } from '../features/public/DocumentationPage'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { UserDashboard } from '../features/complaints/UserDashboard'
import { RegisterComplaint } from '../features/complaints/RegisterComplaint'
import { ComplaintsHistory } from '../features/complaints/ComplaintsHistory'
import { ComplaintDetail } from '../features/complaints/ComplaintDetail'
import { OfficerLayout } from '../layouts/OfficerLayout'
import { OfficerDashboard } from '../features/workOrders/OfficerDashboard'
import { StaffLayout } from '../layouts/StaffLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { TechnicianLayout } from '../layouts/TechnicianLayout'
import { TechnicianDashboard } from '../features/workOrders/TechnicianDashboard'
import { TechnicianDirectory } from '../features/workOrders/TechnicianDirectory'
import { AdminDashboard, AdminLogsPage } from '../features/admin/AdminDashboard'
import { AdminMasterData } from '../features/admin/AdminMasterData'
import { AdminUsers } from '../features/admin/AdminUsers'
import { StaffDashboard } from '../features/staff/StaffDashboard'
import { ProfileSettings } from '../features/profile/ProfileSettings'
import { RequireAuth } from '../components/RequireAuth'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'docs', element: <DocumentationPage /> },
      {
        path: 'dashboard',
        element: <RequireAuth roles={['USER']}><DashboardLayout /></RequireAuth>,
        children: [
          { index: true, element: <UserDashboard /> },
          { path: 'register', element: <RegisterComplaint /> },
          { path: 'history', element: <ComplaintsHistory /> },
          { path: 'complaints/:id', element: <ComplaintDetail /> },
        ],
      },
      {
        path: 'officer',
        element: <RequireAuth roles={['OFFICER', 'ADMIN']}><OfficerLayout /></RequireAuth>,
        children: [
          { index: true, element: <OfficerDashboard /> },
          { path: 'complaints', element: <OfficerDashboard /> },
          { path: 'complaints/:id', element: <ComplaintDetail /> },
          { path: 'technicians', element: <TechnicianDirectory /> },
          { path: 'settings', element: <ProfileSettings /> },
        ],
      },
      {
        path: 'technician',
        element: <RequireAuth roles={['TECHNICIAN', 'ADMIN']}><TechnicianLayout /></RequireAuth>,
        children: [
          { index: true, element: <TechnicianDashboard /> },
          { path: 'tasks/:id', element: <ComplaintDetail /> },
        ],
      },
      {
        path: 'staff',
        element: <RequireAuth roles={['USER']}><StaffLayout /></RequireAuth>,
        children: [
          { index: true, element: <StaffDashboard /> },
          { path: 'register', element: <RegisterComplaint /> },
          { path: 'history', element: <ComplaintsHistory /> },
          { path: 'complaints/:id', element: <ComplaintDetail /> },
          { path: 'settings', element: <ProfileSettings /> },
        ],
      },
      {
        path: 'admin',
        element: <RequireAuth roles={['ADMIN']}><AdminLayout /></RequireAuth>,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: 'logs', element: <AdminLogsPage /> },
          { path: 'settings', element: <ProfileSettings /> },
          { path: 'users', element: <AdminUsers /> },
          { path: 'master-data', element: <AdminMasterData /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])