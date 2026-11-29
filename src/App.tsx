import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PreloaderWrapper } from './components/Preloader';
import { LenisWrapper, ScrollToTop } from './components/LenisScroll';
import { ToastProvider } from './components/ToastProvider';
import PixelConfettiOverlay from './components/PixelConfetti';
const Home = lazy(() => import('./pages/Home'));
const Contact = lazy(() => import('./pages/Contact'));
const Faq = lazy(() => import('./pages/Faq'));
const Sponsors = lazy(() => import('./pages/Sponsors'));
const ProblemStatement = lazy(() => import('./pages/ProblemStatement'));
const Register = lazy(() => import('./pages/Register'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Admin = lazy(() => import('./pages/Admin'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const WebDevTeam = lazy(() => import('./pages/WebDevTeam'));
const Gallery = lazy(() => import('./pages/Gallery'));

export default function App() {
  return (
    <PreloaderWrapper>
      <ToastProvider>
        <BrowserRouter>
          <LenisWrapper>
            <ScrollToTop />
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<Faq />} />
                <Route path="/sponsors" element={<Sponsors />} />
                <Route path="/events" element={<ProblemStatement />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/problem-statement" element={<Navigate to="/events" replace />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/team" element={<WebDevTeam />} />
                <Route path="/webdev-team" element={<Navigate to="/team" replace />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/forgot-password" element={<Login initialFlipped />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </LenisWrapper>
        </BrowserRouter>
        <PixelConfettiOverlay />
      </ToastProvider>
    </PreloaderWrapper>
  );
}
