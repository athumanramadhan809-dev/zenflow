import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  NotificationProvider,
  useNotification,
} from './context/NotificationContext';
import { api, setStoredToken } from './services/Api';
import DashboardLayout from './layouts/DashboardLayout';

import WelcomePage from './pages/Auth/WelcomePage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';

import DashboardPage from './pages/workspace/DashboardPage';
import ProjectsPage from './pages/workspace/ProjectsPage';
import ProjectDetailsPage from './pages/workspace/ProjectDetailsPage';
import MyTasksPage from './pages/workspace/MyTasksPage';
import ChatPage from './pages/workspace/ChatPage';

import TeamPage from './pages/management/TeamPage';
import RolesPermissionsPage from './pages/management/RolesPermissionsPage';
import SettingsPage from './pages/management/SettingsPage';

function ZenFlowAppContent() {
  const { isAuthenticated, loginUser, logoutUser } = useAuth();
  const { showToast } = useNotification();

  const [authView, setAuthView] = useState('welcome');
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!window.location.pathname.includes('/auth/google/callback')) return;

    const hashParams = new URLSearchParams(
      window.location.hash.replace(/^#/, '')
    );
    const idToken = hashParams.get('id_token');

    window.history.replaceState({}, document.title, '/');

    if (!idToken) {
      showToast('Google sign-in was cancelled or incomplete.', 'error');
      setAuthView('login');
      return;
    }

    api
      .post('/auth/google', { idToken })
      .then((data) => {
        if (data?.token) {
          setStoredToken(data.token);
        }
        loginUser(data.user, data.token);
        setActivePage('dashboard');
        showToast(data?.message || 'Signed in with Google.', 'success');
      })
      .catch((err) => {
        showToast(
          err?.message || 'Unable to complete Google sign-in.',
          'error'
        );
        setAuthView('login');
      });
  }, [loginUser, showToast]);

  const handleLoginSuccess = (userData, authToken) => {
    loginUser(userData, authToken);
    setActivePage('dashboard');
  };

  const handleLogout = () => {
    setStoredToken('');
    logoutUser();
    setSelectedProject(null);
    setAuthView('welcome');
  };

  if (!isAuthenticated) {
    if (authView === 'login') {
      return (
        <LoginPage
          onBackToWelcome={() => setAuthView('welcome')}
          onSwitchToSignup={() => setAuthView('signup')}
          onForgotPassword={() => setAuthView('forgot')}
          onLoginSuccess={handleLoginSuccess}
        />
      );
    }

    if (authView === 'signup') {
      return (
        <RegisterPage
          onBackToWelcome={() => setAuthView('welcome')}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }

    if (authView === 'forgot') {
      return <ForgotPasswordPage onBackToLogin={() => setAuthView('login')} />;
    }

    return (
      <WelcomePage
        onGoToLogin={() => setAuthView('login')}
        onGoToSignup={() => setAuthView('signup')}
      />
    );
  }

  return (
    <DashboardLayout
      activePage={activePage}
      onSelectPage={(pageId) => {
        setActivePage(pageId);
        if (pageId !== 'project-details') {
          setSelectedProject(null);
        }
      }}
      onLogout={handleLogout}
    >
      {activePage === 'dashboard' && (
        <DashboardPage onNavigate={(pageId) => setActivePage(pageId)} />
      )}

      {activePage === 'projects' && (
        <ProjectsPage
          onOpenProject={(project) => {
            setSelectedProject(project);
            setActivePage('project-details');
          }}
        />
      )}

      {activePage === 'project-details' && (
        <ProjectDetailsPage
          project={selectedProject}
          onBackToProjects={() => setActivePage('projects')}
        />
      )}

      {activePage === 'my-tasks' && <MyTasksPage />}

      {activePage === 'team' && <TeamPage />}

      {activePage === 'roles' && (
        <RolesPermissionsPage
          onBackToDashboard={() => setActivePage('dashboard')}
        />
      )}

      {activePage === 'chat' && <ChatPage />}

      {activePage === 'settings' && <SettingsPage />}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <ZenFlowAppContent />
      </AuthProvider>
    </NotificationProvider>
  );
}