import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './Context/AuthContext'
import { DataProvider } from './Context/DataContext'
import ProtectedRoute from './Components/ProtectedRoute'
import OnboardingRoute from './Components/OnboardingRoute'
import Layout from './Components/Layout'
import Login from './Components/Login'
import Onboarding from './Components/Onboarding'
import Dashboard from './Components/Dashboard'
import ClientList from './Components/ClientList'
import ClientForm from './Components/ClientForm'
import InvoiceList from './Components/InvoiceList'
import InvoiceForm from './Components/InvoiceForm'
import './style.scss'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Onboarding route - authenticated but not completed */}
            <Route 
              path="/onboarding" 
              element={
                <OnboardingRoute>
                  <Onboarding />
                </OnboardingRoute>
              } 
            />
            
            {/* Protected routes - require auth AND completed onboarding */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* Clients routes */}
              <Route path="clients" element={<ClientList />} />
              <Route path="clients/new" element={<ClientForm />} />
              <Route path="clients/:id/edit" element={<ClientForm />} />
              
              {/* Invoices routes */}
              <Route path="invoices" element={<InvoiceList />} />
              <Route path="invoices/new" element={<InvoiceForm />} />
              <Route path="invoices/:id/edit" element={<InvoiceForm />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App