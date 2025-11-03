import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home(){
  const nav = useNavigate()
  return (
    <div className="center">
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ color: 'var(--accent)', fontSize: '2.5rem', marginBottom: '12px' }}>
            Face Recognition System
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
            Welcome to the Student Attendance System
          </p>
        </div>
        <div className="btnRow" style={{ justifyContent: 'center' }}>
          <button 
            onClick={()=>nav('/register')} 
            style={{ 
              padding: '14px 28px',
              fontSize: '1.1rem',
              fontWeight: '500',
              transition: 'transform 0.2s',
              background: 'var(--accent)'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            Register New Student
          </button>
          <button 
            onClick={()=>nav('/verify')} 
            style={{ 
              padding: '14px 28px',
              fontSize: '1.1rem',
              fontWeight: '500',
              transition: 'transform 0.2s',
              background: '#10b981'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            Verify Attendance
          </button>
        </div>
      </div>
    </div>
  )
}
