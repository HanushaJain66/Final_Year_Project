import React, { useRef, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import * as faceapi from 'face-api.js'

const MODEL_URL = '/models'

export default function Capture(){
  const videoRef = useRef()
  const canvasRef = useRef()
  const [status, setStatus] = useState('')
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const form = location.state?.form

  useEffect(()=>{
    let stream
    const init = async ()=>{
      try{
        setStatus('Loading models...')
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ])
        setModelsLoaded(true)
        setStatus('Starting camera...')
        stream = await navigator.mediaDevices.getUserMedia({ video:true })
        if(videoRef.current) videoRef.current.srcObject = stream
        setStatus('Ready to capture')
      }catch(err){
        console.error(err)
        setStatus('Error: ' + err.message)
      }
    }
    init()
    return ()=>{ if(stream) stream.getTracks().forEach(t=>t.stop()) }
  },[])

  const capture = async ()=>{
    if(!modelsLoaded) { setStatus('Models not loaded'); return }
    setStatus('Detecting face...')
    const video = videoRef.current
    const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor()
    if(!detection){ setStatus('No face detected. Please position yourself and try again.'); return }
    setStatus('Face detected. Preparing payload...')

    // snapshot
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8)

    const payload = {
      name: form?.name || '',
      email: form?.email || '',
      admissionNumber: form?.admissionNumber || '',
      semester: Number(form?.semester || 1),
      department: form?.department || '',
      image: { url: dataUrl, contentType: 'image/jpeg' },
      embeddings: Array.from(detection.descriptor),
      metadata: { phone: form?.phone || '' }
    }

    try{
      setStatus('Sending to server...')
      const res = await fetch('http://localhost:4000/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const json = await res.json()
      if(res.ok){
        setStatus('Registered successfully')
        setTimeout(()=> navigate('/'), 1200)
      } else {
        setStatus('Server error: ' + (json.message || res.statusText))
      }
    }catch(err){
      console.error(err)
      setStatus('Network error. See console.')
    }
  }

  return (
    <div className="center">
      <div className="card wide">
        <h2>Capture Face</h2>
        <p className="status">{status}</p>
        <div className="videoWrap">
          <video ref={videoRef} autoPlay muted playsInline className="video" />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
        <div className="btnRow">
          <button onClick={capture} disabled={!modelsLoaded}>Capture & Upload</button>
        </div>
      </div>
    </div>
  )
}
