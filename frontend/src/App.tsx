import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { WebSocketProvider } from './context/WebSocketContext'

// Layouts
import MobileLayout from './layouts/MobileLayout.tsx'

// Pages
import HomePage from './pages/HomePage.tsx'
import SearchPage from './pages/SearchPage.tsx'
import ReportPage from './pages/ReportPage.tsx'
import MessagesPage from './pages/MessagesPage.tsx'
import ProfilePage from './pages/ProfilePage.tsx'
import MyItemsPage from './pages/MyItemsPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import RegisterPage from './pages/RegisterPage.tsx'
import ItemDetailPage from './pages/ItemDetailPage.tsx'
import MatchDetailPage from './pages/MatchDetailPage.tsx'
import MatchesPage from './pages/MatchesPage.tsx'
import ConversationPage from './pages/ConversationPage.tsx'
import NotificationsPage from './pages/NotificationsPage.tsx'
import AdminDashboardPage from './pages/AdminDashboardPage.tsx'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><div className="skeleton w-12 h-12 rounded-full" /></div>
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />
  
  return <>{children}</>
}

function HomeOrAdminRoute() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><div className="skeleton w-12 h-12 rounded-full" /></div>
  
  if (user && user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }
  return <HomePage />
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes */}
      {/* Main navigation routes */}
      <Route element={<ProtectedRoute><MobileLayout /></ProtectedRoute>}>
        <Route path="/" element={<HomeOrAdminRoute />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>

      {/* Full-screen protected routes (no bottom nav) */}
      <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
        <Route path="/report" element={<ReportPage />} />
        <Route path="/messages/:id" element={<ConversationPage />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/matches/:id" element={<MatchDetailPage />} />
        <Route path="/profile/items" element={<MyItemsPage />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <NotificationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </NotificationProvider>
      </WebSocketProvider>
    </AuthProvider>
  )
}
