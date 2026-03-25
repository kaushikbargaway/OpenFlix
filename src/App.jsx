import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Browse from './pages/Browse'
import MovieDetail from './pages/MovieDetail'
import Watchlist from './pages/Watchlist'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import Signup from './pages/Signup'
import YoutubeFree from './pages/YoutubeFree'
import AnimeYoutube from './pages/AnimeYoutube'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-brand-dark">
        <Navbar />
        <main>
          <Routes>
            {/* ── Protected routes — require authentication ── */}
            <Route path="/" element={
              <ProtectedRoute><Home /></ProtectedRoute>
            } />
            <Route path="/browse" element={
              <ProtectedRoute><Browse /></ProtectedRoute>
            } />
            <Route path="/movie/:id" element={
              <ProtectedRoute><MovieDetail /></ProtectedRoute>
            } />
            <Route path="/watchlist" element={
              <ProtectedRoute><Watchlist /></ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute><Profile /></ProtectedRoute>
            } />
            <Route path="/youtube-free" element={
              <ProtectedRoute><YoutubeFree /></ProtectedRoute>
            } />
            <Route path="/anime-youtube" element={
              <ProtectedRoute><AnimeYoutube /></ProtectedRoute>
            } />

            {/* ── Public routes ── */}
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


