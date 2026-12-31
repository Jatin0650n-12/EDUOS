import InfoPage from "./pages/InfoPage";
import { Navigate, Route, Routes, Outlet, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import ForecastResult from './pages/ForecastResult';
import RecommendResult from './pages/RecommendResult';
import GapResult from './pages/GapResult';
import RoleSelection from './pages/RoleSelection';
import Quiz from './pages/Quiz';
import Result from './pages/Result';
import Roadmap from './pages/Roadmap';
import Copilot from './pages/Copilot';
import ViewBestResources from './pages/ViewBestResources';
import ErrorPage from './pages/ErrorPage';

function AccountRequired() {
  const { checking, isAuthenticated } = useAuth();
  const location = useLocation();
  if (checking) return <p role="status">Checking session…</p>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" state={{from:location.pathname}} replace />;
}

export default function App() {
  const { checking, isAuthenticated } = useAuth();
  const {state} = useLocation();
  const next = typeof state?.from === 'string' && /^\/[a-z-]+$/.test(state.from) ? state.from : '/dashboard';
  const authPage = (page: React.ReactNode) => checking ? null : isAuthenticated ? <Navigate to={next} replace /> : page;
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={authPage(<Login />)} />
        <Route path="/signup" element={authPage(<Signup />)} />
        <Route element={<AccountRequired />}>
          <Route path="/upload" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forecast-result" element={<ForecastResult />} />
          <Route path="/recommend-result" element={<RecommendResult />} />
          <Route path="/gap-result" element={<GapResult />} />
          <Route path="/roles" element={<RoleSelection />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/copilot" element={<Copilot />} />
          <Route path="/view-best" element={<ViewBestResources />} />
        </Route>
        <Route path="/about" element={<InfoPage page="about" />} />
        <Route path="/privacy" element={<InfoPage page="privacy" />} />
        <Route path="/contact" element={<InfoPage page="contact" />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </>
  );
}
