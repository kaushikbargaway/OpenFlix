import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-brand-red mb-4 select-none">404</div>
        <h1 className="text-3xl font-bold text-white mb-3">Lost in the Stream</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Looks like this page got cut from the final edit. Head back to the home screen.
        </p>
        <button onClick={() => navigate('/')} className="btn-primary text-base px-10">
          Back to OpenFlix
        </button>
      </div>
    </div>
  )
}
