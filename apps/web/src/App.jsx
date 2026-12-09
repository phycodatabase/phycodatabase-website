import React from 'react';
import RenderErrorBoundary from '@/components/RenderErrorBoundary.jsx';
import { Route, Routes, BrowserRouter as Router, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import ScrollToTop from './components/ScrollToTop.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import AlgaeDetailPage from './pages/AlgaeDetailPage.jsx';
import ReferencesPage from './pages/ReferencesPage.jsx';
import TeamPage from './pages/TeamPage.jsx';
import ImagesPage from './pages/ImagesPage.jsx';
import PhotoDetailPage from './pages/PhotoDetailPage.jsx';
import AboutUsPage from './pages/AboutUsPage.jsx';
import SupportPage from './pages/SupportPage.jsx';
import HowToAccessDataPage from './pages/HowToAccessDataPage.jsx';
import ContributeDataPage from './pages/ContributeDataPage.jsx';
import StatisticsPage from './pages/StatisticsPage.jsx';
import IndonesianEndemicsDetailPage from './pages/IndonesianEndemicsDetailPage.jsx';
import TopTaxaDetailsPage from './pages/TopTaxaDetailsPage.jsx';
import RecordsByClassDetailsPage from './pages/RecordsByClassDetailsPage.jsx';
import TopGeneraDetailsPage from './pages/TopGeneraDetailsPage.jsx';
import RecordsByIslandDetailsPage from './pages/RecordsByIslandDetailsPage.jsx';
import RecordsByProvinceDetailsPage from './pages/RecordsByProvinceDetailsPage.jsx';
import TopCountiesDetailsPage from './pages/TopCountiesDetailsPage.jsx';
import HeaderManagePage from './pages/HeaderManagePage.jsx';
import BlogPage from './pages/BlogPage.jsx';
import BlogDetailPage from './pages/BlogDetailPage.jsx';
import BlogManagePage from './pages/BlogManagePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AdminProtectedRoute from '@/components/AdminProtectedRoute.jsx';
import ProtectedRoute from '@/components/ProtectedRoute.jsx';

function AppRoutes() {
  const location = useLocation();
  return (
    <>
      <ScrollToTop />
      <RenderErrorBoundary name="halaman" key={location.pathname} fallback={<main className="min-h-screen bg-background p-8 text-foreground"><h1 className="text-2xl font-bold">Halaman belum dapat ditampilkan</h1><p className="my-4">Silakan muat ulang atau kembali ke beranda. Data tidak berubah.</p><a className="underline text-primary" href="/">Buka beranda</a><button className="ml-6 underline text-primary" onClick={() => window.location.reload()}>Muat ulang</button></main>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/algae/:id" element={<AlgaeDetailPage />} />
        <Route path="/images" element={<ImagesPage />} />
        <Route path="/images/:id" element={<PhotoDetailPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/statistics/indonesian-endemics-details" element={<IndonesianEndemicsDetailPage />} />
        <Route path="/statistics/top-taxa-details" element={<TopTaxaDetailsPage />} />
        <Route path="/statistics/records-by-class-details" element={<RecordsByClassDetailsPage />} />
        <Route path="/statistics/top-genera-details" element={<TopGeneraDetailsPage />} />
        <Route path="/statistics/records-by-island-details" element={<RecordsByIslandDetailsPage />} />
        <Route path="/statistics/records-by-province-details" element={<RecordsByProvinceDetailsPage />} />
        <Route path="/statistics/top-counties-details" element={<TopCountiesDetailsPage />} />
        <Route path="/references" element={<ReferencesPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/about-us" element={<AboutUsPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/how-to-access-our-data" element={<HowToAccessDataPage />} />
        <Route path="/contribute" element={<ContributeDataPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected Admin Routes */}
        <Route 
          path="/manage-header" 
          element={
            <AdminProtectedRoute>
              <HeaderManagePage />
            </AdminProtectedRoute>
          } 
        />
        
        {/* Blog Routes */}
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route 
          path="/manage-blog" 
          element={
            <ProtectedRoute>
              <BlogManagePage />
            </ProtectedRoute>
          } 
        />
      </Routes>
      </RenderErrorBoundary>
      <Toaster />
    </>
  );
}

function App() {
  return <Router><AppRoutes /></Router>;
}

export default App;