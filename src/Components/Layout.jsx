import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

const Layout = () => {
  const { profile, signOut } = useAuth()

  const navLinkStyle = {
    padding: '12px 20px',
    textDecoration: 'none',
    color: '#666',
    fontSize: '14px',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  }

  const activeNavLinkStyle = {
    ...navLinkStyle,
    background: 'black',
    color: 'white'
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'white'
    }}>
      {/* Top Navigation Bar */}
      <nav style={{
        background: 'white',
        borderBottom: '1px solid #e0e0e0',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '32px'
        }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: 'black',
            margin: 0
          }}>
            SCOPE
          </h1>
          
          <div style={{
            display: 'flex',
            gap: '8px'
          }}>
            <NavLink
              to="/dashboard"
              style={({ isActive }) => isActive ? activeNavLinkStyle : navLinkStyle}
            >
              <span>📊</span>
              Dashboard
            </NavLink>
            
            <NavLink
              to="/clients"
              style={({ isActive }) => isActive ? activeNavLinkStyle : navLinkStyle}
            >
              <span>👥</span>
              Clients
            </NavLink>
            
            <NavLink
              to="/invoices"
              style={({ isActive }) => isActive ? activeNavLinkStyle : navLinkStyle}
            >
              <span>📄</span>
              Invoices
            </NavLink>
          </div>
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            textAlign: 'right'
          }}>
            <p style={{
              fontSize: '14px',
              fontWeight: '600',
              color: 'black',
              marginBottom: '2px'
            }}>
              {profile?.full_name || 'User'}
            </p>
            <p style={{
              fontSize: '12px',
              color: '#666'
            }}>
              {profile?.email}
            </p>
          </div>
          
          <button
            onClick={signOut}
            style={{
              padding: '8px 16px',
              background: 'white',
              color: 'black',
              border: '1px solid black',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'black'
              e.target.style.color = 'white'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'white'
              e.target.style.color = 'black'
            }}
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main style={{
        minHeight: 'calc(100vh - 73px)'
      }}>
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
