import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/auth.store';
import { cn } from './lib/utils';
import { AnimatePresence, motion } from 'motion/react';

// Pages
import { HomeFeed } from './pages/HomeFeed';
import { MapScreen } from './pages/MapScreen';
import { SearchScreen } from './pages/SearchScreen';
import { SavedScreen } from './pages/SavedScreen';
import { ProfileScreen } from './pages/ProfileScreen';
import { EventDetailScreen } from './pages/EventDetailScreen';
import { CreateEventScreen } from './pages/CreateEventScreen';
import { NotificationsScreen } from './pages/NotificationsScreen';
import { SettingsScreen } from './pages/SettingsScreen';
import { PhoneScreen } from './pages/auth/PhoneScreen';
import { OTPScreen } from './pages/auth/OTPScreen';
import { LocationStep } from './pages/auth/onboarding/LocationStep';
import { InterestsStep } from './pages/auth/onboarding/InterestsStep';
import { InstagramStep } from './pages/auth/onboarding/InstagramStep';

// Components
import { TabBar } from './components/layout/TabBar';
import { Sidebar } from './components/layout/Sidebar';

const queryClient = new QueryClient();

const BackgroundMesh = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-accent/5 blur-[120px]" />
    <div className="absolute bottom-[10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-brand-accent/3 blur-[150px]" />
    <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-brand-live/3 blur-[100px]" />
  </div>
);

const PageTransition = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    exit={{ opacity: 0, y: -10, filter: 'blur(10px)' }}
    transition={{ 
      type: 'spring', 
      damping: 20, 
      stiffness: 100,
      opacity: { duration: 0.4 },
      filter: { duration: 0.4 }
    }}
    className="min-h-screen"
  >
    {children}
  </motion.div>
);

const AppContent = () => {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, []);

  const isAuthPage = location.pathname.startsWith('/auth') || 
                    location.pathname.startsWith('/onboarding');
                    
  const hideNavigation = isAuthPage;

  return (
    <div className="flex min-h-screen bg-brand-background text-brand-text-primary overflow-x-hidden selection:bg-brand-accent selection:text-black">
      <BackgroundMesh />
      {isAuthenticated && !hideNavigation && <Sidebar />}
      
      <main className={cn(
        "flex-1 relative transition-all duration-700 ease-in-out",
        isAuthenticated && !hideNavigation ? "md:max-w-none" : "max-w-md mx-auto w-full shadow-2xl ring-1 ring-white/5"
      )}>
        <AnimatePresence mode="wait">
          <Routes location={location}>
            {/* Auth & Onboarding */}
            <Route path="/auth/phone" element={<PageTransition><PhoneScreen /></PageTransition>} />
            <Route path="/auth/otp" element={<PageTransition><OTPScreen /></PageTransition>} />
            <Route path="/onboarding/location" element={<PageTransition><LocationStep /></PageTransition>} />
            <Route path="/onboarding/interests" element={<PageTransition><InterestsStep /></PageTransition>} />
            <Route path="/onboarding/instagram" element={<PageTransition><InstagramStep /></PageTransition>} />

            {/* Main App */}
            <Route path="/" element={isAuthenticated ? <PageTransition><HomeFeed /></PageTransition> : <Navigate to="/auth/phone" />} />
            <Route path="/map" element={isAuthenticated ? <PageTransition><MapScreen /></PageTransition> : <Navigate to="/auth/phone" />} />
            <Route path="/search" element={isAuthenticated ? <PageTransition><SearchScreen /></PageTransition> : <Navigate to="/auth/phone" />} />
            <Route path="/saved" element={isAuthenticated ? <PageTransition><SavedScreen /></PageTransition> : <Navigate to="/auth/phone" />} />
            <Route path="/profile" element={isAuthenticated ? <PageTransition><ProfileScreen /></PageTransition> : <Navigate to="/auth/phone" />} />
            
            <Route path="/event/:id" element={<PageTransition><EventDetailScreen /></PageTransition>} />
            <Route path="/event/create" element={<PageTransition><CreateEventScreen /></PageTransition>} />
            <Route path="/notifications" element={isAuthenticated ? <PageTransition><NotificationsScreen /></PageTransition> : <Navigate to="/auth/phone" />} />
            <Route path="/settings" element={isAuthenticated ? <PageTransition><SettingsScreen /></PageTransition> : <Navigate to="/auth/phone" />} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AnimatePresence>
        
        {isAuthenticated && !hideNavigation && (
          <div className="md:hidden">
            <TabBar />
          </div>
        )}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
