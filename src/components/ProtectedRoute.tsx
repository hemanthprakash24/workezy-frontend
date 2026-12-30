import React from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getAiChiefsLoginPath } from '../utils/aiChiefsNavigation';
import { ShieldAlert, ArrowLeft, LogOut, UserCheck } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: Array<'candidate' | 'agency_admin' | 'super_admin' | 'recruiter'>;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const aiChiefsLoginPath = getAiChiefsLoginPath(location.pathname);

  // 1. Unauthenticated Redirection
  if (!isAuthenticated || !user) {
    if (allowedRoles && allowedRoles.length === 1 && allowedRoles[0] === 'super_admin') {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    if (allowedRoles && allowedRoles.includes('agency_admin')) {
      return <Navigate to={aiChiefsLoginPath || "/agency/login"} state={{ from: location }} replace />;
    }
    if (allowedRoles && allowedRoles.includes('candidate')) {
      return <Navigate to="/candidate/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if(user.productAccountType==='ai_chiefs_only'&&location.pathname.startsWith('/agency')&&!aiChiefsLoginPath){
    return <Navigate to='/my-products' replace />;
  }

  // 2. Role-Based Access Enforcement
  if (allowedRoles && !allowedRoles.includes(user.role as any)) {
    const userDashboard =
      user.role === 'super_admin'
        ? '/admin'
        : user.role === 'agency_admin' || user.role === 'recruiter'
        ? '/agency'
        : '/candidate';

    const portalName =
      user.role === 'super_admin'
        ? 'Admin Console'
        : user.role === 'agency_admin' || user.role === 'recruiter'
        ? 'Agency Portal'
        : 'Candidate Portal';

    const targetLoginPath =
      allowedRoles.includes('candidate')
        ? '/candidate/login'
        : allowedRoles.includes('agency_admin')
        ? (aiChiefsLoginPath || '/agency/login')
        : '/admin/login';

    const targetRoleName =
      allowedRoles.includes('candidate')
        ? 'Candidate'
        : allowedRoles.includes('agency_admin')
        ? (aiChiefsLoginPath ? 'Business Account' : 'Agency Recruiter')
        : 'Super Admin';

    const handleSwitchRole = () => {
      logout();
      navigate(targetLoginPath);
    };

    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-8 shadow-xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 mb-4">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            403 Access Denied
          </h2>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-rose-600">
            Unauthorized Portal Access
          </p>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            You are currently signed in as <strong className="text-slate-900">{user.fullName}</strong> with the{' '}
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
              {user.role}
            </span>{' '}
            role. This section requires{' '}
            <span className="font-semibold text-slate-800">{allowedRoles.join(' or ')}</span> authorization.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={userDashboard}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to {portalName}
            </Link>
            <button
              onClick={handleSwitchRole}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-emerald-700"
            >
              <UserCheck className="h-3.5 w-3.5" /> Sign In as {targetRoleName}
            </button>
            <button
              onClick={() => logout()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};
