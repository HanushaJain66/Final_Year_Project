import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const nav = useNavigate()
  const [form, setForm] = React.useState({ name:'', email:'', admissionNumber:'', semester:1, department:'', phone:'' })

  const handleChange = e => setForm(s=>({...s, [e.target.name]: e.target.value }))

  const goToCapture = () => {
    // navigate to capture and pass form data via state
    nav('/capture', { state: { form } })
  }

  return (
    <div className="center">
      <div className="card wide">
        <h2>Register Student</h2>
        <div className="formGrid">
          <label>Name<input name="name" value={form.name} onChange={handleChange} /></label>
          <label>Admission Number<input name="admissionNumber" value={form.admissionNumber} onChange={handleChange} /></label>
          <label>Email<input name="email" value={form.email} onChange={handleChange} /></label>
          <label>Phone<input name="phone" value={form.phone} onChange={handleChange} /></label>
          <label>Semester<input name="semester" type="number" min={1} max={12} value={form.semester} onChange={handleChange} /></label>
          <label>Department<input name="department" value={form.department} onChange={handleChange} /></label>
        </div>

        <div className="btnRow">
          <button onClick={goToCapture}>Proceed to Capture Face</button>
        </div>
      </div>
    </div>
  )
}
