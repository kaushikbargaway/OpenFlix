import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Browse from './pages/Browse'
import MovieDetail from './pages/MovieDetail'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import Signup from './pages/Signup'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-brand-dark">
        <Navbar />
        <main>
          <Routes>
            {/* Main app routes */}
            <Route path="/"          element={<Home />} />
            <Route path="/browse"    element={<Browse />} />
            <Route path="/movie/:id" element={<MovieDetail />} />

            {/* Auth routes — Navbar still shows but pages handle their own layout */}
            <Route path="/login"  element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App

