import React, { useState, useEffect } from 'react';
import Sidebar from './components/common/Sidebar';
import HomePage from './components/home/HomePage';
import LoginPage from './components/auth/LoginPage';
import InstagramRegister from './components/auth/InstagramRegister';
import VerifyEmailPage from './components/auth/VerifyEmailPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import ResetPasswordPage from './components/auth/ResetPasswordPage';
import ProfilePage from './components/profile/ProfilePage';
import MessagesPage from './components/messages/MessagesPage';
import MiniChat from './components/messages/MiniChat';
import ExplorePage from './components/explore/ExplorePage'; 
import CreatePostModal from './components/create/CreatePostModal'; 

import { logoutApi } from './apis/auth';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('accessToken'));
  const [activePage, setActivePage] = useState(() => localStorage.getItem('activePage') || 'home');
  const [previousPage, setPreviousPage] = useState('home');
  const [profileRefreshKey, setProfileRefreshKey] = useState(0); 
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [resetPasswordToken, setResetPasswordToken] = useState<string | null>(null);
  const [miniChatUser, setMiniChatUser] = useState<any>(null);

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
      const root = window.document.documentElement;
      if (theme === 'dark') {
          root.classList.add('dark');
          root.style.colorScheme = 'dark';
      } else {
          root.classList.remove('dark');
          root.style.colorScheme = 'light';
      }
      localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    if (isAuthenticated) localStorage.setItem('activePage', activePage);
  }, [activePage, isAuthenticated]);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/verify-email/')) {
        setVerificationToken(path.split('/')[2]);
        window.history.replaceState(null, '', '/'); 
    }
    if (path.startsWith('/reset-password/')) {
        setResetPasswordToken(path.split('/')[2]);
        window.history.replaceState(null, '', '/');
    }
  }, []);

  const handleNavigate = (page: string) => {
      if (page === 'create') {
          setPreviousPage(activePage !== 'create' ? activePage : 'home');
      } else if (page === 'profile') {
          setProfileRefreshKey(prev => prev + 1);
      }
      setActivePage(page);
  };

  const handleCloseCreateModal = () => setActivePage(previousPage);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setIsRegistering(false);
    setIsForgotPassword(false);
    setActivePage('home'); 
  };

  const handleLogout = async () => {
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      if (accessToken && refreshToken) {
          try { await logoutApi(accessToken, refreshToken); } catch (e) {}
      }
      localStorage.clear();
      setIsAuthenticated(false);
      setActivePage('home');
      setIsRegistering(false);
      setIsForgotPassword(false);
      setMiniChatUser(null);
  };

  const handleOpenMiniChat = (targetUser: any) => setMiniChatUser(targetUser);
  
  const getCurrentUser = () => {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
  };

  if (verificationToken) return <VerifyEmailPage token={verificationToken} onVerifySuccess={() => { setVerificationToken(null); setIsRegistering(false); }} />;
  if (resetPasswordToken) return <ResetPasswordPage token={resetPasswordToken} onSuccess={() => { setResetPasswordToken(null); setIsForgotPassword(false); }} />;

  if (!isAuthenticated) {
      if (isForgotPassword) return <ForgotPasswordPage onBackToLogin={() => setIsForgotPassword(false)} />;
      if (isRegistering) return <InstagramRegister onSwitchToLogin={() => setIsRegistering(false)} />;
      return <LoginPage onLoginSuccess={handleLoginSuccess} onSwitchToRegister={() => setIsRegistering(true)} onForgotPassword={() => setIsForgotPassword(true)} />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white flex relative transition-colors duration-300">
      <Sidebar 
          activePage={activePage === 'create' ? 'create' : activePage}
          onLogout={handleLogout}
          theme={theme}
          toggleTheme={toggleTheme}
          onNavigate={(page) => {
              if (page === 'profile') localStorage.removeItem('currentProfileId');
              handleNavigate(page);
          }} 
      />
      
      <main className="flex-1 ml-[72px] md:ml-[245px] h-screen overflow-hidden bg-white dark:bg-black transition-colors duration-300">
          
          {/* 1. Trang Chủ - ĐÃ TRUYỀN onNavigate */}
          {(activePage === 'home' || (activePage === 'create' && previousPage === 'home')) && (
             <div className="overflow-y-auto h-full">
                <HomePage onNavigate={handleNavigate} />
             </div>
          )}
          
          {/* 2. Trang Tìm kiếm */}
          {(activePage === 'search' || (activePage === 'create' && previousPage === 'search')) && 
             <div className="flex items-center justify-center h-full">Trang Tìm kiếm</div>}
          
          {/* 3. Trang Khám phá - ĐÃ TÍCH HỢP ExplorePage */}
          {(activePage === 'explore' || (activePage === 'create' && previousPage === 'explore')) && (
             <div className="overflow-y-auto h-full">
                <ExplorePage />
             </div>
          )}
          
          {/* 4. Trang Reels */}
          {(activePage === 'reels' || (activePage === 'create' && previousPage === 'reels')) && 
             <div className="flex items-center justify-center h-full">Trang Reels</div>}
          
          {/* 5. Trang Tin nhắn */}
          {(activePage === 'messages' || (activePage === 'create' && previousPage === 'messages')) && 
             <MessagesPage onNavigate={handleNavigate} />}

          {/* 6. Trang Thông báo */}
          {(activePage === 'notifications' || (activePage === 'create' && previousPage === 'notifications')) && 
             <div className="flex items-center justify-center h-full">Trang Thông báo</div>}
          
          {/* 7. Trang Cá nhân */}
          {(activePage === 'profile' || (activePage === 'create' && previousPage === 'profile')) && (
              <div className="overflow-y-auto h-full">
                  <ProfilePage 
                      key={profileRefreshKey} 
                      onOpenChat={handleOpenMiniChat} 
                      onNavigate={handleNavigate} 
                  />
              </div>
          )}

          {/* MODAL TẠO BÀI VIẾT */}
          {activePage === 'create' && (
              <CreatePostModal onClose={handleCloseCreateModal} />
          )}

      </main>

      {miniChatUser && (
          <MiniChat recipientUser={miniChatUser} currentUser={getCurrentUser()} onClose={() => setMiniChatUser(null)} />
      )}
    </div>
  );
}