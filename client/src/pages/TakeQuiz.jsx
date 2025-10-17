import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getToken } from '../App.jsx'

export default function TakeQuiz({ api }) {
	const { id } = useParams()
	const nav = useNavigate()
	const [quiz, setQuiz] = useState(null)
	const [i, setI] = useState(0)
	const [answers, setAnswers] = useState([])
	useEffect(()=>{ load() },[id])
	async function load(){
		const res = await fetch(`${api}/quizzes/${id}`)
		if (!res.ok) return
		const q = await res.json()
		setQuiz(q)
		setAnswers((JSON.parse(localStorage.getItem(`qp_${id}_progress`)||'[]'))|| new Array(q.questions.length).fill(null))
	}
	function pick(v){ const next = [...answers]; next[i]=v; setAnswers(next); localStorage.setItem(`qp_${id}_progress`, JSON.stringify(next)) }
	async function submit(){
		const token = getToken()
		const res = await fetch(`${api}/quizzes/${id}/submit`, { method:'POST', headers:{ 'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{}) }, body: JSON.stringify({ answers }) })
		const data = await res.json()
		if (!res.ok) return alert(data.message||'Failed to submit')
		localStorage.removeItem(`qp_${id}_progress`)
		nav(`/results/${id}`, { state: data })
	}
	if (!quiz) return <div className="card p-6">Loading...</div>
	const q = quiz.questions[i]
	return (
		<div className="card p-6 grid gap-4">
			<div className="flex justify-between items-center">
				<div className="text-sm">Question {i+1} / {quiz.questions.length}</div>
				<div className="h-2 bg-slate-200 rounded w-40"><div className="h-2 bg-teal-600 rounded" style={{ width: `${(i/quiz.questions.length)*100}%` }} /></div>
			</div>
			<h2 className="text-xl font-semibold">{q.text}</h2>
			<div className="grid gap-2">
				{q.options.map((opt, idx)=> (
					<label key={idx} className={`flex gap-2 items-center border rounded-lg p-3 ${answers[i]===idx?'border-teal-600 bg-teal-50':''}`}>
						<input type="radio" name="opt" checked={answers[i]===idx} onChange={()=>pick(idx)} />
						<span>{String.fromCharCode(65+idx)}. {opt}</span>
					</label>
				))}
			</div>
			<div className="flex justify-between">
				<button className="btn" onClick={()=> setI(Math.max(0, i-1))}>Back</button>
				{i < quiz.questions.length-1 ? (
					<button className="btn btn-primary" onClick={()=> setI(Math.min(quiz.questions.length-1, i+1))}>Next</button>
				) : (
					<button className="btn btn-primary" onClick={submit}>Submit</button>
				)}
			</div>
		</div>
	)
}


