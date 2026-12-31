import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SkillProvider } from './context/SkillContext';
import App from './App';
import './index.css';

function Session() {
  const { isAuthenticated } = useAuth();
  return <SkillProvider key={String(isAuthenticated)}><App /></SkillProvider>;
}
window.addEventListener('storage', event => {
  if (event.key === 'auth_token' || event.key === null) window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Session />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
