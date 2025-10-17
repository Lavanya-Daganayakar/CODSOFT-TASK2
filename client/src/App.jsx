import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import CreateQuiz from './pages/CreateQuiz.jsx'
import QuizListing from './pages/QuizListing.jsx'
import TakeQuiz from './pages/TakeQuiz.jsx'
import Results from './pages/Results.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export function getToken() { return localStorage.getItem('token') }
export function setToken(t) { localStorage.setItem('token', t) }
export function clearToken() { localStorage.removeItem('token') }

function Header() {
	const navigate = useNavigate()
	const token = getToken()
	return (
		<header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
			<div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
				<Link to="/" className="font-semibold">Quiz Platform</Link>
				<nav className="flex gap-2 items-center">
					<NavLink to="/quizzes" className="btn">Quizzes</NavLink>
					{token && <NavLink to="/create" className="btn">Create</NavLink>}
					{token ? (
						<button className="btn" onClick={() => { clearToken(); navigate('/'); }}>Logout</button>
					) : (
						<>
							<NavLink to="/login" className="btn">Login</NavLink>
							<NavLink to="/register" className="btn btn-primary">Register</NavLink>
						</>
					)}
				</nav>
			</div>
		</header>
	)
}

export default function App() {
	return (
		<div className="min-h-screen flex flex-col">
			<Header />
			<main className="flex-1 max-w-5xl mx-auto px-4 py-6">
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/login" element={<Login api={API_URL} onAuth={setToken} />} />
					<Route path="/register" element={<Register api={API_URL} onAuth={setToken} />} />
					<Route path="/create" element={<CreateQuiz api={API_URL} />} />
					<Route path="/quizzes" element={<QuizListing api={API_URL} />} />
					<Route path="/quiz/:id" element={<TakeQuiz api={API_URL} />} />
					<Route path="/results/:id" element={<Results api={API_URL} />} />
				</Routes>
			</main>
			<footer className="border-t py-6 text-center text-slate-500">© {new Date().getFullYear()} Quiz Platform</footer>
		</div>
	)
}


