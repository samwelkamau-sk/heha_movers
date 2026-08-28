import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import SignInGateway from './pages/SignInGateway'
import ClientLogin from './pages/ClientLogin'
import ClientRegister from './pages/ClientRegister'
import PartnerLogin from './pages/PartnerLogin'
import ResetPassword from './pages/ResetPassword'
import QuoteEstimator from './pages/QuoteEstimator'
import InventoryChecklist from './pages/InventoryChecklist'
import LiveMoveTracking from './pages/LiveMoveTracking'
import MoverJobBoard from './pages/MoverJobBoard'
import MoverMarketplace from './pages/MoverMarketplace'
import ProfileCoverage from './pages/ProfileCoverage'
import ClientProfile from './pages/ClientProfile'
import AdminAnalytics from './pages/AdminAnalytics'
import DesignSystem from './pages/DesignSystem'
import LandingPage from './pages/LandingPage'
import Messages from './pages/Messages'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/welcome" element={<SignInGateway />} />
        <Route path="/client-login" element={<ClientLogin />} />
        <Route path="/login/client" element={<ClientLogin />} />
        <Route path="/register/client" element={<ClientRegister />} />
        <Route path="/register" element={<ClientRegister />} />
        <Route path="/partner-login" element={<PartnerLogin />} />
        <Route path="/login/partner" element={<PartnerLogin />} />
        <Route path="/admin-login" element={<Navigate to="/login/client" replace />} />
        <Route path="/login/admin" element={<Navigate to="/login/client" replace />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/quote" element={<QuoteEstimator />} />
        <Route path="/quotes" element={<QuoteEstimator />} />
        <Route path="/inventory" element={<InventoryChecklist />} />
        <Route path="/tracking" element={<LiveMoveTracking />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:bookingId" element={<Messages />} />
        <Route path="/moves" element={<LiveMoveTracking />} />
        <Route path="/jobs" element={<MoverJobBoard />} />
        <Route path="/mover/jobs" element={<MoverJobBoard />} />
        <Route path="/marketplace" element={<MoverMarketplace />} />
        <Route path="/profile" element={<ClientProfile />} />
        <Route path="/profile/coverage" element={<ProfileCoverage />} />
        <Route path="/account" element={<ClientProfile />} />
        <Route path="/analytics" element={<AdminAnalytics />} />
        <Route path="/admin" element={<AdminAnalytics />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
