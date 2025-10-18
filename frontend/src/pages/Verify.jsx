import React, { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as faceapi from 'face-api.js'

const MODEL_URL = '/models'

export default function Verify(){
  const videoRef = useRef()
  const canvasRef = useRef()
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [verificationResult, setVerificationResult] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const [cameraError, setCameraError] = useState('')
  const [faceDetected, setFaceDetected] = useState(false)

  useEffect(()=>{
    let stream
    const init = async ()=>{
      try{
        setStatus('Loading FaceNet models...')
        setCameraError('')
        
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ])
        setModelsLoaded(true)
        
        setStatus('Requesting camera access...')
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          } 
        })
        
        if(videoRef.current) {
          videoRef.current.srcObject = stream
          setCameraStream(stream)
          setStatus('Camera ready - Position your face in the frame')
        }
      }catch(err){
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
    return ()=>{ 
      if(stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  },[])

  const turnOffCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop())
      setCameraStream(null)
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }
  }

  const verifyFace = async ()=>{
    if(!modelsLoaded) { 
      setStatus('Models not loaded'); 
      return 
    }
    
    if(cameraError) {
      setStatus('Please fix camera issues first')
      return
    }
    
    setIsVerifying(true)
    setStatus('Detecting face...')
    
    try {
      const video = videoRef.current
      const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor()
      
      if(!detection){ 
        setStatus('No face detected. Please ensure your face is clearly visible and try again.')
        setFaceDetected(false)
        setIsVerifying(false)
        return 
      }
      
      setFaceDetected(true)
      setStatus('Face detected! Generating embeddings...')
      
      // Validate embeddings
      const embeddings = Array.from(detection.descriptor)
      if (embeddings.length !== 128) {
        throw new Error('Invalid embedding length')
      }
      
      setStatus('Sending for verification...')
      
      // Send embeddings to backend for verification
      const res = await fetch('http://localhost:4000/api/students/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embeddings })
      })
      
      const result = await res.json()
      
      if(res.ok){
        setVerificationResult(result)
        if(result.match) {
          setStatus(`✅ Verified as: ${result.student.name}`)
          
          // Turn off camera after successful verification
          turnOffCamera()
          
          // Redirect to attendance success page after a short delay
          setTimeout(() => {
            navigate('/attendance-success', { 
              state: { 
                student: result.student,
                verificationData: result
              }
            })
          }, 2000)
        } else {
          setStatus(`❌ No match found (Distance: ${result.distance.toFixed(3)})`)
        }
      } else {
        if (result.message?.includes('No registered students')) {
          setStatus('❌ No students registered in the system')
        } else {
          setStatus('❌ Verification failed: ' + (result.message || res.statusText))
        }
        setVerificationResult(null)
      }
    } catch(err) {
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
    // Don't restart camera here, let user manually restart if needed
  }

  const restartCamera = async () => {
    try {
      setStatus('Restarting camera...')
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if(videoRef.current) videoRef.current.srcObject = stream
      setCameraStream(stream)
      setStatus('Camera restarted - Ready for verification')
    } catch(err) {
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
            <button onClick={() => window.location.reload()}>
              Retry Camera
            </button>
          </div>
        )}
        
        <div className="videoWrap">
          <video ref={videoRef} autoPlay muted playsInline className="video" />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          {faceDetected && (
            <div className="face-detected-indicator">
              ✅ Face Detected
            </div>
          )}
          {!cameraStream && !cameraError && (
            <div className="camera-off-indicator">
              📷 Camera Off
            </div>
          )}
        </div>
        
        <div className="btnRow">
          <button 
            onClick={verifyFace} 
            disabled={!modelsLoaded || isVerifying || !cameraStream || cameraError}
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
                <p><strong>Distance:</strong> {verificationResult.distance.toFixed(4)}</p>
                <p><strong>Threshold:</strong> {verificationResult.threshold}</p>
                <p className="redirect-message">Redirecting to attendance confirmation...</p>
              </div>
            ) : (
              <div>
                <p><strong>❌ No Match Found</strong></p>
                <p><strong>Distance:</strong> {verificationResult.distance.toFixed(4)}</p>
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
