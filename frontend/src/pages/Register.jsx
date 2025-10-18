import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const nav = useNavigate()
  const [form, setForm] = React.useState({ 
    name:'', 
    email:'', 
    admissionNumber:'', 
    semester:1, 
    department:'', 
    phone:'' 
  })
  const [errors, setErrors] = React.useState({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const validateForm = () => {
    const newErrors = {}
    
    // Name validation
    if (!form.name.trim()) {
      newErrors.name = 'Name is required'
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters'
    } else if (!/^[a-zA-Z\s]+$/.test(form.name.trim())) {
      newErrors.name = 'Name must contain only letters and spaces'
    }
    
    // Email validation
    if (!form.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Please enter a valid email address'
    }
    
    // Admission Number validation
    if (!form.admissionNumber.trim()) {
      newErrors.admissionNumber = 'Admission number is required'
    } else if (form.admissionNumber.trim().length < 3) {
      newErrors.admissionNumber = 'Admission number must be at least 3 characters'
    } else if (!/^[A-Z0-9]+$/.test(form.admissionNumber.trim())) {
      newErrors.admissionNumber = 'Admission number must contain only uppercase letters and numbers'
    }
    
    // Phone validation
    if (form.phone && !/^[\d\s\-\+\(\)]+$/.test(form.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number'
    }
    
    // Department validation
    if (form.department && !/^[a-zA-Z\s&]+$/.test(form.department.trim())) {
      newErrors.department = 'Department must contain only letters, spaces, and & symbol'
    }
    
    // Semester validation
    if (form.semester < 1 || form.semester > 12) {
      newErrors.semester = 'Semester must be between 1 and 12'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = e => {
    const { name, value } = e.target
    setForm(s => ({ ...s, [name]: value }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const goToCapture = async () => {
    if (!validateForm()) {
      return
    }
    
    setIsSubmitting(true)
    
    // Simulate a small delay for better UX
    setTimeout(() => {
      nav('/capture', { state: { form } })
      setIsSubmitting(false)
    }, 500)
  }

  const isFormValid = () => {
    return form.name.trim() && 
           form.email.trim() && 
           form.admissionNumber.trim() && 
           form.semester >= 1 && 
           form.semester <= 12 &&
           Object.keys(errors).length === 0
  }

  return (
    <div className="center">
      <div className="card wide">
        <h2>Register Student</h2>
        <div className="formGrid">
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
          
          <div className="form-field">
            <label>Admission Number *</label>
            <input 
              name="admissionNumber" 
              value={form.admissionNumber} 
              onChange={handleChange}
              className={errors.admissionNumber ? 'error' : ''}
              placeholder="e.g., ADM123456"
              style={{ textTransform: 'uppercase' }}
            />
            {errors.admissionNumber && <span className="error-message">{errors.admissionNumber}</span>}
          </div>
          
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
          
          <div className="form-field">
            <label>Phone</label>
            <input 
              name="phone" 
              value={form.phone} 
              onChange={handleChange}
              className={errors.phone ? 'error' : ''}
              placeholder="+1 (555) 123-4567"
            />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>
          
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
          
          <div className="form-field">
            <label>Department</label>
            <input 
              name="department" 
              value={form.department} 
              onChange={handleChange}
              className={errors.department ? 'error' : ''}
              placeholder="e.g., Computer Science"
            />
            {errors.department && <span className="error-message">{errors.department}</span>}
          </div>
        </div>

        <div className="btnRow">
          <button 
            onClick={goToCapture} 
            disabled={!isFormValid() || isSubmitting}
            className={isSubmitting ? 'loading' : ''}
          >
            {isSubmitting ? 'Processing...' : 'Proceed to Capture Face'}
          </button>
        </div>
        
        <p className="form-note">* Required fields</p>
      </div>
    </div>
  )
}
