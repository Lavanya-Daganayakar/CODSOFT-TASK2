import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Register({ api, onAuth }) {
	const nav = useNavigate()
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [msg, setMsg] = useState('')
	async function submit(e){
		e.preventDefault()
		setMsg('')
		const res = await fetch(`${api}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) })
		const data = await res.json()
		if (!res.ok) return setMsg(data.message || 'Registration failed')
		onAuth(data.token)
		nav('/')
	}
	return (
		<form onSubmit={submit} className="card p-6 max-w-md mx-auto grid gap-3">
			<h2 className="text-xl font-semibold">Register</h2>
			<input className="border rounded-lg p-2" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
			<input className="border rounded-lg p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
			<input className="border rounded-lg p-2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
			{msg && <div className="text-red-600 text-sm">{msg}</div>}
			<button className="btn btn-primary">Create Account</button>
			<div className="text-sm">Have an account? <Link className="text-teal-700" to="/login">Login</Link></div>
		</form>
	)
}


