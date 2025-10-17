import { Link } from 'react-router-dom'
import { getToken } from '../App.jsx'

export default function Home() {
	const authed = !!getToken()
	return (
		<div className="grid gap-6">
			<section className="card p-6">
				<h2 className="text-2xl font-semibold mb-2">Welcome to Quiz Platform</h2>
				<p className="text-slate-600">Create quizzes and challenge your friends. Or browse and take popular quizzes.</p>
				<div className="mt-4 flex gap-2">
					<Link to="/quizzes" className="btn">Take a Quiz</Link>
					{authed && <Link to="/create" className="btn btn-primary">Create a Quiz</Link>}
				</div>
			</section>
			<section className="card p-6">
				<h3 className="font-semibold mb-2">Trending</h3>
				<p className="text-slate-600">Check the Quizzes page for trending quizzes filtered by popularity.</p>
			</section>
		</div>
	)
}


