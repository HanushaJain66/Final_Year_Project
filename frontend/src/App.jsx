import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Register from './pages/Register'
import Verify from './pages/Verify'
import Capture from './pages/Capture'
import AttendanceSuccess from './pages/AttendanceSuccess'

export default function App(){
  return (
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/register' element={<Register/>} />
      <Route path='/capture' element={<Capture/>} />
      <Route path='/verify' element={<Verify/>} />
      <Route path='/attendance-success' element={<AttendanceSuccess/>} />
    </Routes>
  )
}
