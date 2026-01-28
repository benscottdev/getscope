import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

const Onboarding = () => {
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()

  // Form state
  const [formData, setFormData] = useState({
    full_name: '',
    company_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'US',
    employee_count: '',
    annual_revenue: '',
    referral_source: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Pre-fill form with existing profile data
  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        company_name: profile.company_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        zip_code: profile.zip_code || '',
        country: profile.country || 'US',
        employee_count: profile.employee_count || '',
        annual_revenue: profile.annual_revenue || '',
        referral_source: profile.referral_source || '',
      })
    }
  }, [profile])

  // Dropdown options
  const employeeCountOptions = [
    { value: '', label: 'Select employee count' },
    { value: '1-10', label: '1-10 employees' },
    { value: '11-50', label: '11-50 employees' },
    { value: '51-200', label: '51-200 employees' },
    { value: '201-500', label: '201-500 employees' },
    { value: '500+', label: '500+ employees' },
  ]

  const revenueOptions = [
    { value: '', label: 'Select annual revenue' },
    { value: '$0-50k', label: '$0 - $50,000' },
    { value: '$50k-100k', label: '$50,000 - $100,000' },
    { value: '$100k-500k', label: '$100,000 - $500,000' },
    { value: '$500k-1M', label: '$500,000 - $1,000,000' },
    { value: '$1M+', label: '$1,000,000+' },
  ]

  const referralOptions = [
    { value: '', label: 'How did you hear about us?' },
    { value: 'Google', label: 'Google Search' },
    { value: 'Social Media', label: 'Social Media' },
    { value: 'Friend/Colleague', label: 'Friend or Colleague' },
    { value: 'Advertisement', label: 'Advertisement' },
    { value: 'Other', label: 'Other' },
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const calculateProgress = () => {
    const requiredFields = ['full_name', 'company_name', 'employee_count', 'annual_revenue', 'referral_source']
    const completed = requiredFields.filter(field => formData[field]?.trim()).length
    return Math.round((completed / requiredFields.length) * 100)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validate required fields
    if (!formData.full_name.trim()) {
      setError('Full name is required')
      return
    }
    if (!formData.company_name.trim()) {
      setError('Company name is required')
      return
    }
    if (!formData.employee_count) {
      setError('Please select number of employees')
      return
    }
    if (!formData.annual_revenue) {
      setError('Please select annual revenue')
      return
    }
    if (!formData.referral_source) {
      setError('Please tell us how you heard about us')
      return
    }

    setLoading(true)

    try {
      const { error: updateError } = await updateProfile(user.id, formData)
      
      if (updateError) {
        setError(updateError.message)
        setLoading(false)
      } else {
        // Success - navigate to dashboard
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message || 'An error occurred while saving your information')
      setLoading(false)
    }
  }

  const progress = calculateProgress()

  return (
    <div style={{
      minHeight: '100vh',
      background: 'white',
      padding: '40px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        background: 'white',
        border: '1px solid #e0e0e0',
        maxWidth: '800px',
        width: '100%'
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
            Welcome to SCOPE!
          </h1>
          <p style={{
            fontSize: '15px',
            opacity: 0.95
          }}>
            Let's get to know you and your business better
          </p>

          {/* Progress Bar */}
          <div style={{
            marginTop: '24px',
            background: '#333',
            height: '8px'
          }}>
            <div style={{
              background: 'white',
              height: '100%',
              width: `${progress}%`,
              transition: 'width 0.3s ease'
            }}></div>
          </div>
          <p style={{
            marginTop: '8px',
            fontSize: '13px',
            opacity: 0.9
          }}>
            {progress}% Complete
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

          {/* Personal Information */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Personal Information
            </h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Full Name <span style={{ color: '#e53e3e' }}>*</span>
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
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
                Phone Number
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
                  transition: 'border-color 0.2s',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = 'black'}
                onBlur={(e) => e.target.style.borderColor = '#ccc'}
              />
            </div>
          </div>

          {/* Company Information */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#2d3748',
              marginBottom: '16px',
              paddingBottom: '8px',
              borderBottom: '1px solid #e0e0e0'
            }}>
              Company Information
            </h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Company Name <span style={{ color: '#e53e3e' }}>*</span>
              </label>
              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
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

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              marginBottom: '16px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#2d3748'
                }}>
                  Number of Employees <span style={{ color: '#e53e3e' }}>*</span>
                </label>
                <select
                  name="employee_count"
                  value={formData.employee_count}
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
                  {employeeCountOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#2d3748'
                }}>
                  Annual Revenue <span style={{ color: '#e53e3e' }}>*</span>
                </label>
                <select
                  name="annual_revenue"
                  value={formData.annual_revenue}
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
                  {revenueOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street address"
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

            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr',
              gap: '16px',
              marginBottom: '16px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#2d3748'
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
                  color: '#2d3748'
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
                  color: '#2d3748'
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

            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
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
                  transition: 'border-color 0.2s',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = 'black'}
                onBlur={(e) => e.target.style.borderColor = '#ccc'}
              />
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

            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#2d3748'
              }}>
                How did you hear about us? <span style={{ color: '#e53e3e' }}>*</span>
              </label>
              <select
                name="referral_source"
                value={formData.referral_source}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ccc',
                  fontSize: '14px',
                  transition: 'border-color 0.2s',
                  outline: 'none',
                  cursor: 'pointer',
                  background: 'white'
                }}
                onFocus={(e) => e.target.style.borderColor = 'black'}
                onBlur={(e) => e.target.style.borderColor = '#ccc'}
              >
                {referralOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              background: loading ? '#999' : 'black',
              color: 'white',
              border: '1px solid black',
              fontSize: '16px',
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
            {loading ? 'Saving...' : 'Complete Setup'}
          </button>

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

export default Onboarding
