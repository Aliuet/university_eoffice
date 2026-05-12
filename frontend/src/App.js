import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CasesList from './pages/CasesList';
import CaseDetail from './pages/CaseDetail';
import CreateCase from './pages/CreateCase';
import Inbox from './pages/Inbox';
import Outbox from './pages/Outbox';
import Users from './pages/Users';
import Departments from './pages/Departments';
import MyCases from './pages/MyCases';
import ActivityLog from './pages/ActivityLog'; // Add import




function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
        />
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/cases"
            element={
              <ProtectedRoute>
                <Layout>
                  <CasesList />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/cases/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <CreateCase />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/cases/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <CaseDetail />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/inbox"
            element={
              <ProtectedRoute allowedRoles={['department_user']}>
                <Layout>
                  <Inbox />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/outbox"
            element={
              <ProtectedRoute allowedRoles={['department_user']}>
                <Layout>
                  <Outbox />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <Users />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/departments"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <Departments />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/activity-log"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <ActivityLog />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/my-cases"
            element={
              <ProtectedRoute>
                <Layout>
                  <MyCases />
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;