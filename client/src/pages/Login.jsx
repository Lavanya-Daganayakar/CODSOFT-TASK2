import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Login({ api, onAuth }) {
	const nav = useNavigate()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [msg, setMsg] = useState('')
	async function submit(e){
		e.preventDefault()
		setMsg('')
		const res = await fetch(`${api}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
		const data = await res.json()
		if (!res.ok) return setMsg(data.message || 'Login failed')
		onAuth(data.token)
		nav('/')
	}
	return (
		<form onSubmit={submit} className="card p-6 max-w-md mx-auto grid gap-3">
			<h2 className="text-xl font-semibold">Login</h2>
			<input className="border rounded-lg p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
			<input className="border rounded-lg p-2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
			{msg && <div className="text-red-600 text-sm">{msg}</div>}
			<button className="btn btn-primary">Login</button>
			<div className="text-sm">No account? <Link className="text-teal-700" to="/register">Register</Link></div>
		</form>
	)
}


