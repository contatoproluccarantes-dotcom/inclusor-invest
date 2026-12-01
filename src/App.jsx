import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Carteira from './pages/Carteira';
import Descobrir from './pages/Descobrir';
import ComoFunciona from './pages/ComoFunciona';
import Perfil from './pages/Perfil';
import Historico from './pages/Historico';
import Conquistas from './pages/Conquistas';
import AssetDetail from './pages/AssetDetail';
import Impacto from './pages/Impacto';
import Configuracoes from './pages/Configuracoes';
import ExcluirConta from './pages/ExcluirConta';
import AppLayout from './components/layout/AppLayout';
import AndroidBackHandler from './components/mobile/AndroidBackHandler';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/carteira" element={<Carteira />} />
          <Route path="/descobrir" element={<Descobrir />} />
          <Route path="/como-funciona" element={<ComoFunciona />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/conquistas" element={<Conquistas />} />
          <Route path="/ativo/:id" element={<AssetDetail />} />
          <Route path="/impacto" element={<Impacto />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
          <Route path="/excluir-conta" element={<ExcluirConta />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <LanguageProvider>
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AndroidBackHandler />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
    </LanguageProvider>
  )
}

export default App