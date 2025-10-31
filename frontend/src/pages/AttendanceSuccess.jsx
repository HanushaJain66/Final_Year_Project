import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function AttendanceSuccess(){
  const location = useLocation()
  const navigate = useNavigate()
  const student = location.state?.student
  const verificationData = location.state?.verificationData

  const goHome = () => navigate('/')
  const verifyAgain = () => navigate('/verify')

  return (
    <div className="center">
      <div className="card wide">
        <div className="attendance-success">
          <div className="success-icon">✅</div>
          <h1>Attendance Marked Successfully!</h1>
          
          {student && (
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
                  <span className="label">Email:</span>
                  <span className="value">{student.email}</span>
                </div>
                <div className="info-item">
                  <span className="label">Semester:</span>
                  <span className="value">{student.semester}</span>
                </div>
                <div className="info-item">
                  <span className="label">Department:</span>
                  <span className="value">{student.department}</span>
                </div>
              </div>
            </div>
          )}

          {verificationData && (
            <div className="verification-details">
              <h3>Attendance Details</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Date:</span>
                  <span className="value">
                    {new Date().toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Time:</span>
                  <span className="value">
                    {new Date().toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Status:</span>
                  <span className="value success">Marked Present ✓</span>
                </div>
              </div>
              <h3>Verification Details</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="label">Confidence Score:</span>
                  <span className="value">{(1 - verificationData.distance).toFixed(4)}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Distance:</span>
                  <span className="value">{verificationData.distance.toFixed(4)}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Threshold:</span>
                  <span className="value">{verificationData.threshold}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Time:</span>
                  <span className="value">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          <div className="attendance-status">
            <div className="status-badge success">
              <span className="status-text">ATTENDANCE CONFIRMED</span>
            </div>
            <p className="status-message">
              Your attendance has been successfully recorded in the system.
            </p>
          </div>

          <div className="btnRow">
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
