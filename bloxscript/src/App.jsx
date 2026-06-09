import React from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import Home from '@/pages/Home'
import Generate from '@/pages/Generate'
import Pricing from '@/pages/Pricing'

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/pricing" element={<Pricing />} />
        </Route>
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-7xl font-light text-muted-foreground">404</h1>
              <p className="text-xl mt-4 text-foreground">Page not found</p>
              <a href="/" className="mt-6 inline-block text-primary hover:underline">Go home</a>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  )
}

export default App
