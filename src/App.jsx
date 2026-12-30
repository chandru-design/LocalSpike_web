import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ToastContext';
import { sessionManager } from './services/session';

import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import HomePage from './pages/HomePage';
import TournamentsPage from './pages/TournamentsPage';
import PublicTournamentDetailsPage from './pages/PublicTournamentDetailsPage';
import MatchesPage from './pages/MatchesPage';
import MyTeamPage from './pages/MyTeamPage';
import CreateTeamPage from './pages/CreateTeamPage';
import FanVotePage from './pages/FanVotePage';
import GalleryPage from './pages/GalleryPage';
import SubscriptionPage from './pages/SubscriptionPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';

import AdminPanelPage from './pages/admin/AdminPanelPage';
import AllUsersPage from './pages/admin/AllUsersPage';
import AllTeamsPage from './pages/admin/AllTeamsPage';
import AllTournamentsPage from './pages/admin/AllTournamentsPage';
import AdminTournamentDetailsPage from './pages/admin/AdminTournamentDetailsPage';
import RegisteredTeamsPage from './pages/admin/RegisteredTeamsPage';
import AdminMatchManagementPage from './pages/admin/AdminMatchManagementPage';
import RevenuePage from './pages/admin/RevenuePage';

function RequireAuth({ children, requiredRole }) {
  const token = sessionManager.getToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (requiredRole && sessionManager.getRole() !== requiredRole) {
    return <Navigate to={sessionManager.getRole() === 'admin' ? '/admin' : '/home'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />

          {/* User Routes */}
          <Route
            path="/home"
            element={
              <RequireAuth>
                <HomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/tournaments"
            element={
              <RequireAuth>
                <TournamentsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/tournaments/details"
            element={
              <RequireAuth>
                <PublicTournamentDetailsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/matches"
            element={
              <RequireAuth>
                <MatchesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-team"
            element={
              <RequireAuth>
                <MyTeamPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-team/create"
            element={
              <RequireAuth>
                <CreateTeamPage />
              </RequireAuth>
            }
          />
          <Route
            path="/fan-vote"
            element={
              <RequireAuth>
                <FanVotePage />
              </RequireAuth>
            }
          />
          <Route
            path="/gallery"
            element={
              <RequireAuth>
                <GalleryPage />
              </RequireAuth>
            }
          />
          <Route
            path="/subscription"
            element={
              <RequireAuth>
                <SubscriptionPage />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <RequireAuth>
                <EditProfilePage />
              </RequireAuth>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <RequireAuth requiredRole="admin">
                <AdminPanelPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAuth requiredRole="admin">
                <AllUsersPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/teams"
            element={
              <RequireAuth requiredRole="admin">
                <AllTeamsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/tournaments"
            element={
              <RequireAuth requiredRole="admin">
                <AllTournamentsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/tournaments/details"
            element={
              <RequireAuth requiredRole="admin">
                <AdminTournamentDetailsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/registered-teams"
            element={
              <RequireAuth requiredRole="admin">
                <RegisteredTeamsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/matches"
            element={
              <RequireAuth requiredRole="admin">
                <AdminMatchManagementPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/revenue"
            element={
              <RequireAuth requiredRole="admin">
                <RevenuePage />
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
