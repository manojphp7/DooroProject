import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserList from './pages/users/UserList';
import UserForm from './pages/users/UserForm';
import PolicyList from './pages/policies/PolicyList';
import PolicyForm from './pages/policies/PolicyForm';
import ClaimList from './pages/claims/ClaimList';
import ClaimForm from './pages/claims/ClaimForm';
import FaqEditor from './pages/faq/FaqEditor';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<UserList />} />
        <Route path="users/new" element={<UserForm />} />
        <Route path="users/:id/edit" element={<UserForm />} />
        <Route path="policies" element={<PolicyList />} />
        <Route path="policies/:id/edit" element={<PolicyForm />} />
        <Route path="claims" element={<ClaimList />} />
        <Route path="claims/:id/edit" element={<ClaimForm />} />
        <Route path="faq" element={<FaqEditor />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
