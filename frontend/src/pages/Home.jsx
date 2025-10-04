import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home(){
  const nav = useNavigate()
  return (
    <div className="center">
      <div className="card">
        <h1>Student Face Registration</h1>
        <div className="btnRow">
          <button onClick={()=>nav('/register')}>Register</button>
          <button onClick={()=>nav('/verify')}>Verify</button>
        </div>
      </div>
    </div>
  )
}
