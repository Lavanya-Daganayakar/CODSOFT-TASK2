import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function QuizListing({ api }) {
	const [items, setItems] = useState([])
	const [q, setQ] = useState('')
	const [sort, setSort] = useState('popular')
	useEffect(() => { load() }, [q, sort])
	async function load(){
		const url = new URL(`${api}/quizzes`)
		if (q) url.searchParams.set('q', q)
		if (sort) url.searchParams.set('sort', sort)
		const res = await fetch(url)
		setItems(await res.json())
	}
	return (
		<div className="grid gap-4">
			<div className="flex gap-2">
				<input className="border rounded-lg p-2 flex-1" placeholder="Search quizzes" value={q} onChange={e=>setQ(e.target.value)} />
				<select className="border rounded-lg p-2" value={sort} onChange={e=>setSort(e.target.value)}>
					<option value="popular">Popular</option>
					<option value="new">Newest</option>
				</select>
			</div>
			{items.length===0 && <div className="card p-6 text-slate-600">No quizzes found.</div>}
			<div className="grid md:grid-cols-2 gap-4">
				{items.map(q=> (
					<div key={q._id} className="card p-5 flex flex-col gap-2">
						<div className="font-semibold">{q.title}</div>
						<div className="text-slate-600 text-sm line-clamp-2">{q.description}</div>
						<div className="flex gap-2 mt-2">
							<Link to={`/quiz/${q._id}`} className="btn btn-primary">Take Quiz</Link>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}


