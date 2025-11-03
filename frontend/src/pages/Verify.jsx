import React, { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Verify() {
  const videoRef = useRef()
  const canvasRef = useRef()
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const [verificationResult, setVerificationResult] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const [cameraError, setCameraError] = useState('')
  const [faceDetected, setFaceDetected] = useState(false)

  useEffect(() => {
    let stream
    const init = async () => {
      try {
        setStatus('Initializing camera...')
        setCameraError('')

        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          }
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setCameraStream(stream)
          setStatus('Camera ready - Position your face in the frame')
        }
      } catch (err) {
        console.error(err)
        if (err.name === 'NotAllowedError') {
          setCameraError('Camera access denied. Please allow camera permissions.')
        } else if (err.name === 'NotFoundError') {
          setCameraError('No camera found. Please connect a camera.')
        } else {
          setCameraError('Camera error: ' + err.message)
        }
        setStatus('Camera initialization failed')
      }
    }
    init()
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const turnOffCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop())
      setCameraStream(null)
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }
  }

  const verifyFace = async () => {
    if (cameraError) {
      setStatus('Please fix camera issues first')
      return
    }

    setIsVerifying(true)
    setStatus('Capturing image...')

    try {
      const video = videoRef.current

      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8)
      })

      setStatus('Detecting face and generating embeddings...')

      const formData = new FormData()
      formData.append('image', blob)

      const embeddingResponse = await fetch('http://localhost:5000/generate-embedding-with-liveness', {
        method: 'POST',
        body: formData
      })

      const embeddingResult = await embeddingResponse.json()

      if (!embeddingResult.success) {
        if (embeddingResult.liveness) {
          setStatus('❌ ' + embeddingResult.liveness.message || 'Liveness check failed - Please use a real face')
          throw new Error(embeddingResult.liveness.message || 'Liveness check failed - Please use a real face');
        }
        throw new Error(embeddingResult.error || 'Failed to generate face embeddings')
      }

      setFaceDetected(true)
      setStatus('Face verified as real! Processing verification...')

      // Get all registered students with their embeddings
      const studentsRes = await fetch('http://localhost:4000/api/students?includeEmbeddings=true')
      const studentsData = await studentsRes.json()
      
      if (!studentsData.students || !studentsData.students.length) {
        throw new Error('No registered students found in the system')
      }
      
      const students = studentsData.students   
      let bestMatch = null
      let highestSimilarity = -1

      for (const student of students) {
        try {
          // Convert the current image to base64 for liveness check
          const imageBase64 = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
          
          const verifyResult = await fetch('http://localhost:5000/verify-face-embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              embedding1: embeddingResult.embedding,
              embedding2: student.embeddings,
              image: imageBase64
            })
          })

          const comparison = await verifyResult.json()
          
          if (!comparison.success) {
            if (comparison.liveness && !comparison.liveness.is_real) {
              setStatus('❌ ' + comparison.liveness.message || 'Liveness check failed - Please use a real face')
              throw new Error(comparison.liveness.message || 'Liveness check failed - Please use a real face');
            }
          }

          if (comparison.success && comparison.similarity > highestSimilarity) {
            highestSimilarity = comparison.similarity
            bestMatch = {
              student,
              similarity: comparison.similarity,
              threshold: comparison.threshold,
              match: comparison.match,
              liveness: comparison.liveness
            }
          }
        } catch (error) {
          console.error('Error comparing with student:', student.name, error)
        }
      }

      if (bestMatch && bestMatch.match) {
        setVerificationResult(bestMatch)
        setStatus(`✅ Verified as: ${bestMatch.student.name} (Similarity: ${bestMatch.similarity.toFixed(3)})`)
        turnOffCamera()
        setTimeout(() => {
          navigate('/attendance-success', {
            state: {
              student: bestMatch.student,
              verificationData: {
                similarity: bestMatch.similarity,
                threshold: bestMatch.threshold
              }
            }
          })
        }, 2000)
      } else {
        const message = bestMatch
          ? `❌ No match found (Best similarity: ${bestMatch.similarity.toFixed(3)} < threshold: ${bestMatch.threshold})`
          : '❌ No match found'
        setStatus(message)
        setVerificationResult({
          match: false,
          similarity: bestMatch ? bestMatch.similarity : null,
          threshold: bestMatch ? bestMatch.threshold : null
        })
      }
    } catch (err) {
      console.error(err)
      if (err.name === 'NetworkError' || err.message.includes('fetch')) {
        setStatus('❌ Network error. Please check your connection.')
      } else {
        setStatus('❌ Error: ' + err.message)
      }
      setVerificationResult(null)
    } finally {
      setIsVerifying(false)
    }
  }

  const resetVerification = () => {
    setVerificationResult(null)
    setStatus('Ready for verification - Click "Verify Face" to start')
  }

  const restartCamera = async () => {
    try {
      setStatus('Restarting camera...')
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraStream(stream)
      setStatus('Camera restarted - Ready for verification')
    } catch (err) {
      setStatus('Error restarting camera: ' + err.message)
    }
  }

  return (
    <div className="center">
      <div className="card wide">
        <h2>Face Verification</h2>
        <p className={`status ${cameraError ? 'error' : ''}`}>{status}</p>

        {cameraError && (
          <div className="error-box">
            <p>{cameraError}</p>
            <button onClick={() => window.location.reload()}>Retry Camera</button>
          </div>
        )}

        <div className="videoWrap">
          <video ref={videoRef} autoPlay muted playsInline className="video" />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          {faceDetected && <div className="face-detected-indicator">✅ Face Detected</div>}
          {!cameraStream && !cameraError && <div className="camera-off-indicator">📷 Camera Off</div>}
        </div>

        <div className="btnRow">
          <button
            onClick={verifyFace}
            disabled={isVerifying || !cameraStream || cameraError}
            className={isVerifying ? 'loading' : ''}
          >
            {isVerifying ? 'Verifying...' : 'Verify Face'}
          </button>

          {verificationResult && !verificationResult.match && (
            <button onClick={resetVerification} disabled={isVerifying}>
              Try Again
            </button>
          )}

          {!cameraStream && !cameraError && (
            <button onClick={restartCamera} disabled={isVerifying}>
              Restart Camera
            </button>
          )}
        </div>

        {verificationResult && (
          <div className={`verification-result ${verificationResult.match ? 'success' : 'failure'}`}>
            <h3>Verification Result</h3>
            {verificationResult.match ? (
              <div>
                <p><strong>✅ Match Found!</strong></p>
                <p><strong>Name:</strong> {verificationResult.student.name}</p>
                <p><strong>Email:</strong> {verificationResult.student.email}</p>
                <p><strong>Admission Number:</strong> {verificationResult.student.admissionNumber}</p>
                <p><strong>Semester:</strong> {verificationResult.student.semester}</p>
                <p><strong>Department:</strong> {verificationResult.student.department}</p>
                <p><strong>Similarity:</strong> {verificationResult.similarity.toFixed(4)}</p>
                <p><strong>Threshold:</strong> {verificationResult.threshold}</p>
                <p className="redirect-message">Redirecting to attendance confirmation...</p>
              </div>
            ) : (
              <div>
                <p><strong>❌ No Match Found</strong></p>
                <p><strong>Similarity:</strong> {verificationResult.similarity ? verificationResult.similarity.toFixed(4) : 'N/A'}</p>
                <p><strong>Threshold:</strong> {verificationResult.threshold}</p>
                <p><em>Face is not recognized in the system</em></p>
              </div>
            )}
          </div>
        )}

        <div className="instructions">
          <h4>Instructions:</h4>
          <ul>
            <li>Ensure good lighting on your face</li>
            <li>Look directly at the camera</li>
            <li>Keep your face centered in the frame</li>
            <li>Remove glasses if they cause reflections</li>
          </ul>
        </div>
      </div>
    </div>
  )
} 
