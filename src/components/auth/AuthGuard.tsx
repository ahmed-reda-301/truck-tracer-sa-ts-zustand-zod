import React, { useState } from 'react';
import { useAuthSelectors } from '../../store/authStore';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const isAuthenticated = useAuthSelectors.isAuthenticated();
  const [showRegister, setShowRegister] = useState(false);

  if (!isAuthenticated) {
    if (showRegister) {
      return <RegisterPage onSwitchToLogin={() => setShowRegister(false)} />;
    }
    return <LoginPage onSwitchToRegister={() => setShowRegister(true)} />;
  }

  return <>{children}</>;
};