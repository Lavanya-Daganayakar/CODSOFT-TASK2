import { useEffect, useState } from 'react'
import { useLocation, useParams, Link } from 'react-router-dom'

export default function Results({ api }){
	const { id } = useParams()
	const loc = useLocation()
	const [detail, setDetail] = useState(null)
	const [result, setResult] = useState(loc.state)
	useEffect(()=>{ if(!result) load() },[])
	async function load(){
		const quiz = await fetch(`${api}/quizzes/${id}`).then(r=>r.json())
		setDetail(quiz)
	}
	useEffect(()=>{ if(detail && !result){ setResult({ score: 0, total: detail.questions.length, correctAnswers: detail.questions.map(q=>q.answerIndex) }) } },[detail])
	if (!result) return <div className="card p-6">Loading...</div>
	return (
		<div className="grid gap-4">
			<div className="card p-6">
				<h2 className="text-xl font-semibold">Results</h2>
				<p className="text-slate-600">Score: {result.score} / {result.total}</p>
				<div className="mt-3 flex gap-2">
					<Link className="btn" to="/quizzes">Browse Quizzes</Link>
					<Link className="btn btn-primary" to={`/quiz/${id}`}>Retake</Link>
				</div>
			</div>
			{detail && detail.questions.map((q, i)=> (
				<div key={i} className="card p-5">
					<div className="font-semibold mb-2">Q{i+1}. {q.text}</div>
					<div className="grid gap-2">
						{q.options.map((opt, idx)=> (
							<div key={idx} className={`border rounded-lg p-3 ${idx===result.correctAnswers[i]?'border-green-600 bg-green-50':''}`}>{String.fromCharCode(65+idx)}. {opt}</div>
						))}
					</div>
				</div>
			))}
		</div>
	)
}


