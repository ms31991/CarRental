import { useState } from 'react'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Cars } from './pages/Cars'
import { Navbar } from './components/Navbar'
import './App.css'
import { Routes,Route } from 'react-router-dom'
import { Admin } from './pages/Admin'
import { Register } from './pages/Register'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Reserve } from './pages/Reservations'
function App() {

  return (<>
   <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Cars />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* user pages */}
        <Route
          path="/reservations"
          element={
            <ProtectedRoute roles={["User"]}>
              <Reserve />
            </ProtectedRoute>
          }
        />

        {/* admin pages */}
        <Route
          path="/secretadmin"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  )
}

export default App
