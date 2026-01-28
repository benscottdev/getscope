import { Navigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

const ProtectedRoute = ({ children }) => {
  const { user, profile, profileLoaded, initializing } = useAuth()

  // Wait for initial auth to complete
  if (initializing) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'white',
        color: 'black'
      }}>
        Loading...
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Wait for profile to load if user exists
  if (user && !profileLoaded) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'white',
        color: 'black'
      }}>
        Loading profile...
      </div>
    )
  }

  // If profile doesn't exist, redirect to onboarding to create it
  if (user && profileLoaded && !profile) {
    return <Navigate to="/onboarding" replace />
  }

  // Redirect to onboarding if not completed
  if (profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding" replace />
  }

  // Render children if authenticated and onboarding completed
  return children
}

export default ProtectedRoute
