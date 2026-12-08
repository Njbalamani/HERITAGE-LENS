import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ArtifactListPage from './pages/ArtifactListPage';
import ArtifactDetailPage from './pages/ArtifactDetailPage';
import ArtifactCreatePage from './pages/ArtifactCreatePage';
import AIClassificationPage from './pages/AIClassificationPage';
import DocumentsPage from './pages/DocumentsPage';
import ProvenancePage from './pages/ProvenancePage';
import ConservationPage from './pages/ConservationPage';
import ExhibitionsPage from './pages/ExhibitionsPage';
import PublicPortalPage from './pages/PublicPortalPage';
import ResearchPage from './pages/ResearchPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/portal" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/portal" element={<PublicPortalPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="artifacts" element={<ArtifactListPage />} />
          <Route path="artifacts/new" element={<ArtifactCreatePage />} />
          <Route path="artifacts/:id" element={<ArtifactDetailPage />} />
          <Route path="ai" element={<AIClassificationPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="provenance" element={<ProvenancePage />} />
          <Route path="conservation" element={<ConservationPage />} />
          <Route path="exhibitions" element={<ExhibitionsPage />} />
          <Route path="public" element={<PublicPortalPage embedded />} />
          <Route path="research" element={<ResearchPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="audit" element={<AuditLogsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/portal" replace />} />
    </Routes>
  );
}
