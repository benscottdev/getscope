import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { signUp, signIn, user, profile, profileLoaded, initializing } = useAuth()
  const navigate = useNavigate()

  // Redirect if already logged in - but wait for profile to load first
  useEffect(() => {
    if (user && profileLoaded && !initializing) {
      // Navigate based on onboarding status
      if (profile && profile.onboarding_completed) {
        navigate('/dashboard')
      } else {
        navigate('/onboarding')
      }
    }
  }, [user, profile, profileLoaded, initializing, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (isSignUp) {
        // Validation for sign up
        if (password.length < 6) {
          setError('Password must be at least 6 characters')
          setLoading(false)
          return
        }

        if (password !== confirmPassword) {
          setError('Passwords do not match')
          setLoading(false)
          return
        }

        if (!fullName.trim()) {
          setError('Full name is required')
          setLoading(false)
          return
        }

        // Sign up
        const { data, error: signUpError } = await signUp(email, password, {
          full_name: fullName,
        })

        if (signUpError) {
          setError(signUpError.message)
        } else {
          setMessage('Account created successfully! Please check your email for verification.')
          // Clear form
          setEmail('')
          setPassword('')
          setConfirmPassword('')
          setFullName('')
          // Switch to sign in after 2 seconds
          setTimeout(() => {
            setIsSignUp(false)
            setMessage('')
          }, 2000)
        }
      } else {
        // Sign in
        const { data, error: signInError } = await signIn(email, password)

        if (signInError) {
          setError(signInError.message)
        }
        // Navigation handled automatically by useEffect when user state changes
      }
    } catch (err) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setIsSignUp(!isSignUp)
    setError('')
    setMessage('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setFullName('')
  }

  // Show loading screen if user is logged in but profile hasn't loaded yet
  if (user && !profileLoaded) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'white',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
        border: '4px solid #e0e0e0',
        borderTop: '4px solid black',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}></div>
        <p style={{
          color: 'white',
          fontSize: '18px',
          fontWeight: '600'
        }}>
          Loading your workspace...
        </p>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'white',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        maxWidth: '440px',
        width: '100%',
        padding: '40px'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '8px',
          textAlign: 'center',
          color: '#1a202c'
        }}>
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </h1>
        
        <p style={{
          textAlign: 'center',
          color: '#718096',
          marginBottom: '32px',
          fontSize: '14px'
        }}>
          {isSignUp ? 'Sign up to get started' : 'Sign in to your account'}
        </p>

        {/* Tab Toggle */}
        <div style={{
          display: 'flex',
          background: '#f5f5f5',
          padding: '4px',
          marginBottom: '24px'
        }}>
          <button
            type="button"
            onClick={() => !isSignUp && toggleMode()}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
            background: isSignUp ? 'black' : 'transparent',
            color: isSignUp ? 'white' : '#666',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontSize: '14px'
            }}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => isSignUp && toggleMode()}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
            background: !isSignUp ? 'black' : 'transparent',
            color: !isSignUp ? 'white' : '#666',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontSize: '14px'
            }}
          >
            Sign In
          </button>
        </div>

        {error && (
          <div style={{
            padding: '12px',
            background: '#f5f5f5',
            color: 'black',
            border: '1px solid #e0e0e0',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{
            padding: '12px',
            background: 'black',
            color: 'white',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ccc',
                  fontSize: '14px',
                  transition: 'border-color 0.2s',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#2d3748'
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ccc',
                fontSize: '14px',
                transition: 'border-color 0.2s',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = 'black'}
              onBlur={(e) => e.target.style.borderColor = '#ccc'}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#2d3748'
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ccc',
                fontSize: '14px',
                transition: 'border-color 0.2s',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = 'black'}
              onBlur={(e) => e.target.style.borderColor = '#ccc'}
            />
          </div>

          {isSignUp && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ccc',
                  fontSize: '14px',
                  transition: 'border-color 0.2s',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              background: loading ? '#999' : 'black',
              color: 'white',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '8px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.background = '#333')}
            onMouseLeave={(e) => !loading && (e.target.style.background = 'black')}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        {!isSignUp && (
          <div style={{
            textAlign: 'center',
            marginTop: '16px'
          }}>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: 'black',
                fontSize: '14px',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
              onClick={() => alert('Password reset functionality coming soon!')}
            >
              Forgot password?
            </button>
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default Login
