import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../Context/DataContext'

const ClientForm = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { clients, addClient, updateClient } = useData()
  
  const isEditMode = Boolean(id)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    status: 'potential',
    company_name: '',
    email: '',
    phone: '',
    website: '',
    default_hourly_rate: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'US',
    notes: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Load client data if editing
  useEffect(() => {
    if (isEditMode && id) {
      const client = clients.find(c => c.id === id)
      if (client) {
        setFormData({
          name: client.name || '',
          status: client.status || 'potential',
          company_name: client.company_name || '',
          email: client.email || '',
          phone: client.phone || '',
          website: client.website || '',
          default_hourly_rate: client.default_hourly_rate || '',
          address: client.address || '',
          city: client.city || '',
          state: client.state || '',
          zip_code: client.zip_code || '',
          country: client.country || 'US',
          notes: client.notes || ''
        })
      }
    }
  }, [isEditMode, id, clients])
  
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }
  
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Validation
    if (!formData.name.trim()) {
      setError('Client name is required')
      return
    }
    
    if (!formData.email.trim()) {
      setError('Email is required')
      return
    }
    
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address')
      return
    }
    
    if (formData.default_hourly_rate && parseFloat(formData.default_hourly_rate) < 0) {
      setError('Hourly rate must be a positive number')
      return
    }
    
    setLoading(true)
    
    // Prepare data for submission
    const clientData = {
      ...formData,
      default_hourly_rate: formData.default_hourly_rate ? parseFloat(formData.default_hourly_rate) : null
    }
    
    try {
      let result
      if (isEditMode) {
        result = await updateClient(id, clientData)
      } else {
        result = await addClient(clientData)
      }
      
      if (result.error) {
        setError(result.error.message || 'An error occurred')
        setLoading(false)
      } else {
        // Success - navigate to client list
        navigate('/clients')
      }
    } catch (err) {
      setError(err.message || 'An error occurred while saving')
      setLoading(false)
    }
  }
  
  const handleCancel = () => {
    navigate('/clients')
  }
  
  return (
    <div style={{
      minHeight: '100vh',
      background: 'white',
      padding: '40px 20px'
    }}>
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          background: 'black',
          padding: '32px',
          color: 'white'
        }}>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '8px'
          }}>
            {isEditMode ? 'Edit Client' : 'Add New Client'}
          </h1>
          <p style={{
            fontSize: '15px',
            opacity: 0.95
          }}>
            {isEditMode ? 'Update client information' : 'Enter client details to get started'}
          </p>
        </div>
        
        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
          {error && (
            <div style={{
              padding: '12px 16px',
              background: '#f5f5f5',
              color: 'black',
              border: '1px solid #e0e0e0',
              marginBottom: '24px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}
          
          {/* Basic Information */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Basic Information
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '16px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Client Name <span style={{ color: '#e53e3e' }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
              
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Status <span style={{ color: '#e53e3e' }}>*</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '14px',
                    transition: 'border-color 0.2s',
                    outline: 'none',
                    cursor: 'pointer',
                    background: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                >
                  <option value="current">Current</option>
                  <option value="potential">Potential</option>
                  <option value="ex">Ex-Client</option>
                </select>
              </div>
              
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Company Name
                </label>
                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
            </div>
          </div>
          
          {/* Contact Information */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Contact Information
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '16px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Email <span style={{ color: '#e53e3e' }}>*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
              
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="(555) 123-4567"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
              
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Website
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
            </div>
          </div>
          
          {/* Billing Information */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Billing Information
            </h2>
            
            <div style={{ maxWidth: '300px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Default Hourly Rate
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#718096',
                  fontSize: '14px'
                }}>
                  $
                </span>
                <input
                  type="number"
                  name="default_hourly_rate"
                  value={formData.default_hourly_rate}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 28px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
              <p style={{
                fontSize: '12px',
                color: '#718096',
                marginTop: '4px'
              }}>
                Used when generating invoices for this client
              </p>
            </div>
          </div>
          
          {/* Address */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Address
            </h2>
            
            <div style={{
              display: 'grid',
              gap: '16px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Street Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 Main Street"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr',
                gap: '16px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'black'
                  }}>
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      transition: 'border-color 0.2s',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#667eea'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'black'
                  }}>
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="CA"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      transition: 'border-color 0.2s',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#667eea'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'black'
                  }}>
                    Zip Code
                  </label>
                  <input
                    type="text"
                    name="zip_code"
                    value={formData.zip_code}
                    onChange={handleChange}
                    placeholder="12345"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      transition: 'border-color 0.2s',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#667eea'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
              </div>
              
              <div style={{ maxWidth: '300px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'black'
                }}>
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'black'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>
            </div>
          </div>
          
          {/* Additional Information */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Additional Information
            </h2>
            
            <div>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                placeholder="Any additional information about this client..."
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'border-color 0.2s',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          </div>
          
          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end'
          }}>
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              style={{
                padding: '14px 28px',
                background: 'white',
                color: 'black',
                border: '1px solid black',
                fontSize: '15px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.5 : 1
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.background = 'black'
                  e.target.style.color = 'white'
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.background = 'white'
                  e.target.style.color = 'black'
                }
              }}
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '14px 28px',
                background: loading ? '#999' : 'black',
                color: 'white',
                border: '1px solid black',
                fontSize: '15px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.background = '#333'
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.background = 'black'
                }
              }}
            >
              {loading ? 'Saving...' : (isEditMode ? 'Update Client' : 'Add Client')}
            </button>
          </div>
          
          <p style={{
            textAlign: 'center',
            marginTop: '16px',
            fontSize: '13px',
            color: '#718096'
          }}>
            <span style={{ color: '#e53e3e' }}>*</span> Required fields
          </p>
        </form>
      </div>
    </div>
  )
}

export default ClientForm
