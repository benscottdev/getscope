import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../Context/DataContext'

const ClientList = () => {
  const navigate = useNavigate()
  const { clients, loading, deleteClient } = useData()
  const [deletingId, setDeletingId] = useState(null)

  const handleAddClient = () => {
    navigate('/clients/new')
  }

  const handleEditClient = (id) => {
    navigate(`/clients/${id}/edit`)
  }

  const handleDeleteClient = async (id, clientName) => {
    if (window.confirm(`Are you sure you want to delete "${clientName}"? This will also delete all associated invoices, receipts, and notes.`)) {
      setDeletingId(id)
      const result = await deleteClient(id)
      if (result.error) {
        alert(`Error deleting client: ${result.error.message}`)
      }
      setDeletingId(null)
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      current: { bg: 'black', color: 'white', text: 'Current' },
      potential: { bg: '#666', color: 'white', text: 'Potential' },
      ex: { bg: '#e0e0e0', color: '#333', text: 'Ex-Client' }
    }
    
    const style = styles[status] || styles.potential
    
    return (
      <span style={{
        display: 'inline-block',
        padding: '4px 12px',
        background: style.bg,
        color: style.color,
        fontSize: '12px',
        fontWeight: '600',
        textTransform: 'capitalize'
      }}>
        {style.text}
      </span>
    )
  }

  const formatCurrency = (amount) => {
    if (!amount) return '-'
    return `$${parseFloat(amount).toFixed(2)}/hr`
  }

  return (
    <div style={{
      padding: '40px 20px',
      maxWidth: '1400px',
      margin: '0 auto'
    }}>
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        padding: '32px'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#1a202c',
              marginBottom: '4px'
            }}>
              Clients
            </h1>
            <p style={{
              color: '#718096',
              fontSize: '14px'
            }}>
              {clients.length} {clients.length === 1 ? 'client' : 'clients'} total
            </p>
          </div>

          <button
            onClick={handleAddClient}
            style={{
              padding: '12px 24px',
              background: 'black',
              color: 'white',
              border: '1px solid black',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#333'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'black'
            }}
          >
            <span style={{ fontSize: '18px' }}>+</span>
            Add Client
          </button>
        </div>

        {/* Loading State */}
        {loading && clients.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#718096'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid #e0e0e0',
              borderTop: '4px solid black',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px'
            }}></div>
            Loading clients...
          </div>
        )}

        {/* Empty State */}
        {!loading && clients.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px'
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              👥
            </div>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '8px'
            }}>
              No clients yet
            </h3>
            <p style={{
              color: '#718096',
              marginBottom: '24px'
            }}>
              Get started by adding your first client
            </p>
            <button
              onClick={handleAddClient}
              style={{
                padding: '12px 24px',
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
              Add Your First Client
            </button>
          </div>
        )}

        {/* Clients Table */}
        {clients.length > 0 && (
          <div>
            {/* Background refresh indicator */}
            {loading && (
              <div style={{
                padding: '8px 16px',
                background: '#f5f5f5',
                border: '1px solid #e0e0e0',
                marginBottom: '16px',
                fontSize: '13px',
                color: '#666',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid #e0e0e0',
                  borderTop: '2px solid black',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite'
                }}></div>
                Refreshing clients...
              </div>
            )}

            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                opacity: loading ? 0.7 : 1,
                transition: 'opacity 0.2s'
              }}>
                <thead>
                  <tr style={{
                    borderBottom: '2px solid #e2e8f0'
                  }}>
                    <th style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Name
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Company
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Email
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Phone
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Hourly Rate
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Status
                    </th>
                    <th style={{
                      textAlign: 'right',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#718096',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr
                      key={client.id}
                    style={{
                      borderBottom: '1px solid #e0e0e0'
                    }}
                    >
                      <td style={{
                        padding: '16px',
                        fontSize: '14px',
                        color: '#2d3748',
                        fontWeight: '600'
                      }}>
                        {client.name}
                      </td>
                      <td style={{
                        padding: '16px',
                        fontSize: '14px',
                        color: '#718096'
                      }}>
                        {client.company_name || '-'}
                      </td>
                      <td style={{
                        padding: '16px',
                        fontSize: '14px',
                        color: '#718096'
                      }}>
                        {client.email}
                      </td>
                      <td style={{
                        padding: '16px',
                        fontSize: '14px',
                        color: '#718096'
                      }}>
                        {client.phone || '-'}
                      </td>
                      <td style={{
                        padding: '16px',
                        fontSize: '14px',
                        color: '#718096'
                      }}>
                        {formatCurrency(client.default_hourly_rate)}
                      </td>
                      <td style={{
                        padding: '16px'
                      }}>
                        {getStatusBadge(client.status)}
                      </td>
                      <td style={{
                        padding: '16px',
                        textAlign: 'right'
                      }}>
                        <div style={{
                          display: 'flex',
                          gap: '8px',
                          justifyContent: 'flex-end'
                        }}>
                        <button
                          onClick={() => handleEditClient(client.id)}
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
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClient(client.id, client.name)}
                          disabled={deletingId === client.id}
                          style={{
                            padding: '8px 16px',
                            background: 'white',
                            color: deletingId === client.id ? '#999' : 'black',
                            border: '1px solid ' + (deletingId === client.id ? '#ccc' : 'black'),
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: deletingId === client.id ? 'not-allowed' : 'pointer'
                          }}
                          onMouseEnter={(e) => {
                            if (deletingId !== client.id) {
                              e.target.style.background = 'black'
                              e.target.style.color = 'white'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (deletingId !== client.id) {
                              e.target.style.background = 'white'
                              e.target.style.color = 'black'
                            }
                          }}
                        >
                            {deletingId === client.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

export default ClientList
