import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function AttendanceSuccess(){
  const location = useLocation()
  const navigate = useNavigate()
  const student = location.state?.student
  const verificationData = location.state?.verificationData

  // Redirect if no student data
  React.useEffect(() => {
    if (!student) {
      navigate('/verify')
    }
  }, [student, navigate])

  if (!student) {
    return null
  }

  const goHome = () => navigate('/')
  const verifyAgain = () => navigate('/verify')

  return (
    <div className="center">
      <div className="card wide">
        <div className="attendance-success">
          <div className="success-icon">✅</div>
          <h1>Attendance Marked Successfully!</h1>
          
          <div className="student-info">
            <h2>Student Details</h2>
            <div className="info-grid">
              <div className="info-item">
                <span className="label">Name:</span>
                <span className="value">{student.name}</span>
              </div>
              <div className="info-item">
                <span className="label">Admission Number:</span>
                <span className="value">{student.admissionNumber}</span>
              </div>
              <div className="info-item">
                <span className="label">Department:</span>
                <span className="value">{student.department}</span>
              </div>
              <div className="info-item">
                <span className="label">Semester:</span>
                <span className="value">{student.semester}</span>
              </div>
            </div>
          </div>

          <div className="attendance-status">
            <div className="status-badge success">
              <span className="status-text">FACE VERIFIED SUCCESSFULLY</span>
            </div>
            <p className="status-message" style={{ marginTop: '16px', fontSize: '1.1rem' }}>
              Your attendance has been recorded for {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          <div className="btnRow" style={{ marginTop: '24px' }}>
            <button onClick={verifyAgain} className="secondary">
              Verify Another Student
            </button>
            <button onClick={goHome} className="primary">
              Go to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
