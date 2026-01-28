import { Navigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

const OnboardingRoute = ({ children }) => {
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

  // Redirect to dashboard if onboarding already completed
  if (profile && profile.onboarding_completed) {
    return <Navigate to="/dashboard" replace />
  }

  // Render onboarding form if authenticated but not completed (or profile doesn't exist yet)
  return children
}

export default OnboardingRoute
