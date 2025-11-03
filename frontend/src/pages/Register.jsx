import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const nav = useNavigate()
  const [form, setForm] = React.useState({
    name: '',
    email: '',
    admissionNumber: '',
    semester: 1,
    department: 'Computer Science',
    phone: ''
  })
  const [errors, setErrors] = React.useState({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const validateForm = () => {
    const newErrors = {}

    // Name validation
    if (!form.name.trim()) {
      newErrors.name = 'Name is required'
    }

    // Email validation
    if (!form.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Admission Number validation (UXXCSXXX format)
    if (!form.admissionNumber) {
      newErrors.admissionNumber = 'Admission number is required'
    } else if (!/^U\d{2}CS\d{3}$/i.test(form.admissionNumber.trim())) {
      newErrors.admissionNumber = 'Admission number must be in format UXXCSXXX (e.g., U21CS045)'
    }

    // Phone validation (10 digits, optional)
    if (form.phone && !/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits'
    }

    // Semester validation
    const semesterNum = Number(form.semester)
    if (semesterNum < 1 || semesterNum > 12) {
      newErrors.semester = 'Semester must be between 1 and 12'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = e => {
    const { name, value } = e.target

    // Convert semester to number automatically
    setForm(s => ({
      ...s,
      [name]: name === 'semester' ? Number(value) : value
    }))

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const goToCapture = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)

    // Simulate small delay for better UX
    setTimeout(() => {
      nav('/capture', { state: { form } })
      setIsSubmitting(false)
    }, 500)
  }

  const isFormValid = () => {
    const hasRequiredFields =
      form.name.trim() !== '' &&
      form.email.trim() !== '' &&
      form.admissionNumber.trim() !== ''

    const validAdmissionNumber = /^U\d{2}CS\d{3}$/i.test(form.admissionNumber.trim())
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    const semesterNum = Number(form.semester)
    const validSemester = semesterNum >= 1 && semesterNum <= 12
    const validPhone = !form.phone || /^\d{10}$/.test(form.phone.replace(/\D/g, ''))

    return hasRequiredFields && validAdmissionNumber && validEmail && validSemester && validPhone
  }

  return (
    <div className="center">
      <div className="card wide" style={{ maxWidth: '800px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ 
            color: 'var(--accent)', 
            fontSize: '2rem',
            marginBottom: '12px'
          }}>Student Registration</h2>
          <p style={{ 
            color: '#6b7280', 
            fontSize: '1.1rem'
          }}>Please fill in the student details below</p>
        </div>

        <div className="formGrid" style={{ marginBottom: '32px' }}>
          {/* Name */}
          <div className="form-field">
            <label>Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              placeholder="Enter full name"
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          {/* Admission Number */}
          <div className="form-field">
            <label>Admission Number *</label>
            <input
              name="admissionNumber"
              value={form.admissionNumber}
              onChange={handleChange}
              className={errors.admissionNumber ? 'error' : ''}
              placeholder="e.g., U21CS045"
              style={{ textTransform: 'uppercase' }}
            />
            {errors.admissionNumber && (
              <span className="error-message">{errors.admissionNumber}</span>
            )}
          </div>

          {/* Email */}
          <div className="form-field">
            <label>Email *</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="student@university.edu"
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          {/* Phone */}
          <div className="form-field">
            <label>Phone</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={errors.phone ? 'error' : ''}
              placeholder="10 digit number"
              maxLength={10}
              pattern="\d{10}"
              type="tel"
            />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>

          {/* Semester */}
          <div className="form-field">
            <label>Semester *</label>
            <input
              name="semester"
              type="number"
              min={1}
              max={12}
              value={form.semester}
              onChange={handleChange}
              className={errors.semester ? 'error' : ''}
            />
            {errors.semester && <span className="error-message">{errors.semester}</span>}
          </div>

          {/* Department */}
          <div className="form-field">
            <label>Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              className={errors.department ? 'error' : ''}
            >
              <option value="Computer Science">Computer Science</option>
            </select>
            {errors.department && <span className="error-message">{errors.department}</span>}
          </div>
        </div>

        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '32px',
          borderTop: '2px solid #f3f4f6',
          paddingTop: '24px'
        }}>
          <button
            onClick={() => nav('/')}
            style={{
              background: '#f3f4f6',
              color: '#374151',
              padding: '12px 24px',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#e5e7eb'}
            onMouseOut={(e) => e.currentTarget.style.background = '#f3f4f6'}
          >
            Back to Home
          </button>
          
          <button
            onClick={goToCapture}
            disabled={!isFormValid() || isSubmitting}
            className={isSubmitting ? 'loading' : ''}
            style={{
              padding: '12px 32px',
              fontSize: '1.05rem',
              fontWeight: '500',
              transition: 'all 0.2s',
              background: isFormValid() && !isSubmitting ? '#10b981' : '#9ca3af'
            }}
            onMouseOver={(e) => {
              if(isFormValid() && !isSubmitting) {
                e.currentTarget.style.transform = 'scale(1.02)'
              }
            }}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {isSubmitting ? 'Processing...' : '→ Proceed to Face Capture'}
          </button>
        </div>

        <p className="form-note">* Required fields</p>
      </div>
    </div>
  )
}
