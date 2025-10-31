import React, { useRef, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Capture(){
  const videoRef = useRef()
  const canvasRef = useRef()
  const [status, setStatus] = useState('')
  const [isCapturing, setIsCapturing] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [faceDetected, setFaceDetected] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()
  const form = location.state?.form

  // Redirect if no form data
  useEffect(() => {
    if (!form) {
      navigate('/register')
    }
  }, [form, navigate])

  useEffect(()=>{
    let stream
    const init = async ()=>{
      try{
        setStatus('Initializing camera...')
        setCameraError('')
        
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

  const restartCamera = async () => {
    try {
      setStatus('Restarting camera...')
      setCameraError('')
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      })
      if(videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraStream(stream)
        setStatus('Camera restarted - Ready for capture')
      }
    } catch(err) {
      console.error(err)
      if (err.name === 'NotAllowedError') {
        setCameraError('Camera access denied. Please allow camera permissions.')
      } else if (err.name === 'NotFoundError') {
        setCameraError('No camera found. Please connect a camera.')
      } else {
        setCameraError('Camera error: ' + err.message)
      }
      setStatus('Camera restart failed')
    }
  }

  const capture = async ()=>{
    if(cameraError) {
      setStatus('Please fix camera issues first')
      return
    }
    
    setIsCapturing(true)
    setStatus('Capturing image...')
    
    try {
      const video = videoRef.current
      
      // Take snapshot
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      // Convert canvas to blob
      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8)
      })

      // Send to Python backend for liveness check and embedding generation
      const formData = new FormData()
      formData.append('image', blob)

      setStatus('Checking liveness and detecting face...')
      const embeddingResponse = await fetch('http://localhost:5000/generate-embedding-with-liveness', {
        method: 'POST',
        body: formData
      })

      const embeddingResult = await embeddingResponse.json()

      if (!embeddingResult.success) {
        if (embeddingResult.liveness) {
          throw new Error(`Liveness check failed: ${embeddingResult.liveness.message}. Please ensure you are using a real face, not a photo or video.`)
        }
        throw new Error(embeddingResult.error || 'Failed to generate face embeddings')
      }

      setFaceDetected(true)
      const livenessInfo = embeddingResult.liveness 
        ? `(Liveness: ${embeddingResult.liveness.label}, Score: ${embeddingResult.liveness.score.toFixed(2)})` 
        : ''
      setStatus(`✅ Live face detected! ${livenessInfo} Processing registration...`)

      const embeddings = embeddingResult.embedding
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8)

      // Validate form data
      if (!form?.name || !form?.email || !form?.admissionNumber) {
        throw new Error('Missing required form data')
      }

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        admissionNumber: form.admissionNumber.trim(),
        semester: Number(form.semester || 1),
        department: form.department?.trim() || '',
        image: { url: dataUrl, contentType: 'image/jpeg' },
        embeddings: embeddings,
        metadata: { phone: form.phone?.trim() || '' }
      }

      setStatus('Sending registration data...')
      
      const res = await fetch('http://localhost:4000/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      const json = await res.json()
      
      if(res.ok){
        setStatus('✅ Registration successful! Redirecting...')
        
        // Turn off camera after successful registration
        turnOffCamera()
        
        setTimeout(()=> navigate('/'), 2000)
      } else {
        if (json.message?.includes('duplicate') || json.message?.includes('already exists')) {
          setStatus('❌ Student already registered with this email or admission number')
        } else {
          setStatus('❌ Registration failed: ' + (json.message || res.statusText))
        }
      }
    }catch(err){
      console.error(err)
      if (err.name === 'NetworkError' || err.message.includes('fetch')) {
        setStatus('❌ Network error. Please check your connection.')
      } else {
        setStatus('❌ Error: ' + err.message)
      }
    } finally {
      setIsCapturing(false)
    }
  }

  return (
    <div className="center">
      <div className="card wide">
        <h2>Capture Face</h2>
        
        {form && (
          <div className="student-info-preview">
            <h3>Registering:</h3>
            <p><strong>Name:</strong> {form.name}</p>
            <p><strong>Email:</strong> {form.email}</p>
            <p><strong>Admission Number:</strong> {form.admissionNumber}</p>
          </div>
        )}
        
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
            onClick={capture} 
            disabled={isCapturing || cameraError || !cameraStream}
            className={isCapturing ? 'loading' : ''}
          >
            {isCapturing ? 'Processing...' : 'Capture & Register'}
          </button>
          
          <button 
            onClick={() => navigate('/register')}
            disabled={isCapturing}
            className="secondary"
          >
            Back to Form
          </button>
          
          {!cameraStream && !cameraError && (
            <button onClick={restartCamera} disabled={isCapturing}>
              Restart Camera
            </button>
          )}
        </div>
        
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
