import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import { useData } from '../Context/DataContext'

const Dashboard = () => {
  const navigate = useNavigate()
  const { user, profile, signOut } = useAuth()
  const { clients, invoices } = useData()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
    } catch (error) {
      console.error('Sign out error:', error)
      setSigningOut(false)
    }
  }
  
  const handleAddClient = () => {
    navigate('/clients/new')
  }
  
  const handleCreateInvoice = () => {
    navigate('/invoices/new')
  }
  
  // Calculate total revenue from invoices
  const calculateTotalRevenue = () => {
    if (!invoices || invoices.length === 0) return 0
    return invoices.reduce((sum, invoice) => sum + (parseFloat(invoice.amount_paid) || 0), 0)
  }

  return (
    <div style={{
      padding: '40px',
      maxWidth: '1200px',
      margin: '0 auto'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        padding: '32px',
        marginBottom: '32px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#1a202c',
              marginBottom: '8px'
            }}>
              Welcome back{profile?.full_name ? `, ${profile.full_name}` : ''}!
            </h1>
            <p style={{
              color: '#718096',
              fontSize: '14px'
            }}>
              {user?.email}
            </p>
          </div>
          
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            style={{
              padding: '12px 24px',
              background: 'white',
              color: 'black',
              border: '1px solid black',
              fontSize: '14px',
              fontWeight: '600',
              cursor: signingOut ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              opacity: signingOut ? 0.5 : 1
            }}
            onMouseEnter={(e) => {
              if (!signingOut) {
                e.target.style.background = 'black'
                e.target.style.color = 'white'
              }
            }}
            onMouseLeave={(e) => {
              if (!signingOut) {
                e.target.style.background = 'white'
                e.target.style.color = 'black'
              }
            }}
          >
            {signingOut ? (
              <>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid white',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite'
                }}></div>
                Signing out...
              </>
            ) : (
              <>
                <span>🚪</span>
                Sign Out
              </>
            )}
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        padding: '32px',
        marginBottom: '32px'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#2d3748',
          marginBottom: '20px'
        }}>
          Profile Information
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px'
        }}>
          <div>
            <p style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#718096',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Full Name
            </p>
            <p style={{
              fontSize: '16px',
              color: '#2d3748'
            }}>
              {profile?.full_name || 'Not set'}
            </p>
          </div>
          
          <div>
            <p style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#718096',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Email
            </p>
            <p style={{
              fontSize: '16px',
              color: '#2d3748'
            }}>
              {profile?.email || user?.email}
            </p>
          </div>
          
          <div>
            <p style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#718096',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Company
            </p>
            <p style={{
              fontSize: '16px',
              color: '#2d3748'
            }}>
              {profile?.company_name || 'Not set'}
            </p>
          </div>
          
          <div>
            <p style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#718096',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Phone
            </p>
            <p style={{
              fontSize: '16px',
              color: '#2d3748'
            }}>
              {profile?.phone || 'Not set'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div 
          onClick={() => navigate('/clients')}
          style={{
            background: 'black',
            border: '1px solid black',
            padding: '24px',
            color: 'white',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#333'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'black'
          }}
        >
          <p style={{
            fontSize: '14px',
            opacity: 0.9,
            marginBottom: '8px'
          }}>
            Clients
          </p>
          <p style={{
            fontSize: '32px',
            fontWeight: '700'
          }}>
            {clients.length}
          </p>
        </div>
        
        <div 
          onClick={() => navigate('/invoices')}
          style={{
            background: '#666',
            border: '1px solid #666',
            padding: '24px',
            color: 'white',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#444'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#666'
          }}
        >
          <p style={{
            fontSize: '14px',
            opacity: 0.9,
            marginBottom: '8px'
          }}>
            Invoices
          </p>
          <p style={{
            fontSize: '32px',
            fontWeight: '700'
          }}>
            {invoices.length}
          </p>
        </div>
        
        <div style={{
          background: '#999',
          border: '1px solid #999',
          padding: '24px',
          color: 'white'
        }}>
          <p style={{
            fontSize: '14px',
            opacity: 0.9,
            marginBottom: '8px'
          }}>
            Total Revenue
          </p>
          <p style={{
            fontSize: '32px',
            fontWeight: '700'
          }}>
            ${calculateTotalRevenue().toFixed(2)}
          </p>
        </div>
      </div>

      {/* Getting Started */}
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        padding: '32px'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#2d3748',
          marginBottom: '16px'
        }}>
          Getting Started
        </h2>
        
        <p style={{
          color: '#718096',
          marginBottom: '20px'
        }}>
          Welcome to your invoice management dashboard. Start by adding your first client!
        </p>
        
        <div style={{
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={handleAddClient}
            style={{
              padding: '12px 20px',
              background: 'black',
              color: 'white',
              border: '1px solid black',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.background = '#333'}
            onMouseLeave={(e) => e.target.style.background = 'black'}
          >
            Add Client
          </button>
          
          <button 
            onClick={handleCreateInvoice}
            style={{
              padding: '12px 20px',
              background: 'white',
              color: 'black',
              border: '1px solid black',
              fontSize: '14px',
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
            Create Invoice
          </button>
        </div>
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

export default Dashboard
