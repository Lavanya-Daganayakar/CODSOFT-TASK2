import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getToken } from '../App.jsx'

export default function CreateQuiz({ api }) {
	const nav = useNavigate()
	const [title, setTitle] = useState('')
	const [description, setDescription] = useState('')
	const [category, setCategory] = useState('General')
	const [isPublic, setIsPublic] = useState(true)
	const [questions, setQuestions] = useState([{ text: '', options: ['', '', '', ''], answerIndex: 0 }])
	const token = getToken()
	if (!token) return <div className="card p-6">Login to create a quiz.</div>

	function addQuestion(){ setQuestions(q=>[...q, { text: '', options: ['', '', '', ''], answerIndex: 0 }]) }
	function removeQuestion(i){ setQuestions(q=>q.filter((_,idx)=>idx!==i)) }
	function setQ(i, patch){ setQuestions(q=> q.map((qq,idx)=> idx===i? { ...qq, ...patch }: qq)) }
	function setOpt(i, oi, val){ setQuestions(q=> q.map((qq,idx)=> idx===i? { ...qq, options: qq.options.map((o,oj)=> oj===oi? val : o) }: qq)) }

	async function save(){
		const res = await fetch(`${api}/quizzes`, { method:'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ title, description, category, public: isPublic, questions }) })
		const data = await res.json()
		if (!res.ok) return alert(data.message || 'Failed to save')
		nav(`/quiz/${data.id}`)
	}

	return (
		<div className="grid gap-4">
			<div className="card p-6 grid gap-3">
				<h2 className="text-xl font-semibold">Create Quiz</h2>
				<input className="border rounded-lg p-2" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
				<textarea className="border rounded-lg p-2" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
				<div className="flex gap-2">
					<input className="border rounded-lg p-2" placeholder="Category" value={category} onChange={e=>setCategory(e.target.value)} />
					<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)} /> Public</label>
				</div>
				<button className="btn" onClick={addQuestion}>Add Question</button>
			</div>
			{questions.map((q, i)=> (
				<div key={i} className="card p-5 grid gap-2">
					<div className="flex justify-between items-center"><div className="font-semibold">Question {i+1}</div><button className="btn" onClick={()=>removeQuestion(i)}>Remove</button></div>
					<input className="border rounded-lg p-2" placeholder="Question text" value={q.text} onChange={e=>setQ(i, { text: e.target.value })} />
					<div className="grid md:grid-cols-2 gap-2">
						{q.options.map((opt, oi)=> (
							<input key={oi} className="border rounded-lg p-2" placeholder={`Option ${oi+1}`} value={opt} onChange={e=>setOpt(i, oi, e.target.value)} />
						))}
					</div>
					<select className="border rounded-lg p-2" value={q.answerIndex} onChange={e=>setQ(i, { answerIndex: Number(e.target.value) })}>
						<option value={0}>Correct: Option 1</option>
						<option value={1}>Correct: Option 2</option>
						<option value={2}>Correct: Option 3</option>
						<option value={3}>Correct: Option 4</option>
					</select>
				</div>
			))}
			<div className="sticky bottom-4"><button className="btn btn-primary" onClick={save}>Save Quiz</button></div>
		</div>
	)
}


