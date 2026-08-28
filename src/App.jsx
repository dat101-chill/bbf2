import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import PublicOnlyRoute from '@/components/PublicOnlyRoute';
import ScrollToTop from './components/ScrollToTop';
import Layout from '@/components/Layout';
import { StoreProvider } from '@/lib/store';
import Dashboard from '@/pages/Dashboard';
import Orders from '@/pages/Orders';
import OrderDetail from '@/pages/OrderDetail';
import Containers from '@/pages/Containers';
import ContainerAllocation from '@/pages/ContainerAllocation';
import LoadingPlan from '@/pages/LoadingPlan';
import PackingRules from '@/pages/PackingRules';
import History from '@/pages/History';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <AuthProvider>
          <ScrollToTop />
          <StoreProvider>
            <Routes>
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/orders/:orderId" element={<OrderDetail />} />
                  <Route path="/containers" element={<Containers />} />
                  <Route path="/containers/:orderId" element={<ContainerAllocation />} />
                  <Route path="/containers/:containerId/plan" element={<LoadingPlan />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/packing-rules" element={<PackingRules />} />
                </Route>
              </Route>

              <Route path="*" element={<PageNotFound />} />
            </Routes>
            <Toaster />
          </StoreProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  )
}

export default App
