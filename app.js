// Minimal SPA Router and State
const el = (sel) => document.querySelector(sel);
const app = el('#app');

const StorageKeys = {
	Users: 'qp_users',
	Session: 'qp_session',
	Quizzes: 'qp_quizzes',
	Attempts: 'qp_attempts',
};

function read(key, fallback) {
	try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function getSession() { return read(StorageKeys.Session, null); }
function setSession(user) { write(StorageKeys.Session, user); renderHeader(); }
function signOut() { localStorage.removeItem(StorageKeys.Session); renderHeader(); routeTo('home'); }

function ensureSeed() {
	// Seed with one demo quiz if none exist
	const quizzes = read(StorageKeys.Quizzes, []);
	if (quizzes.length === 0) {
		const demo = {
			id: crypto.randomUUID(),
			title: 'Healthy Habits Quiz',
			description: 'Quick check on your wellness routines',
			ownerId: 'demo',
			questions: [
				{ text: 'How many minutes should you move daily?', options: ['10', '20', '30', '60'], answerIndex: 2 },
				{ text: 'Best time to stretch?', options: ['Before sleep', 'After warmup', 'Never', 'Only weekends'], answerIndex: 1 },
			],
			createdAt: Date.now(),
		};
		write(StorageKeys.Quizzes, [demo]);
	}
}

function renderHeader() {
	const session = getSession();
	const userNameSpan = el('#currentUserName');
	const authedEls = document.querySelectorAll('.authed-only');
	const guestEls = document.querySelectorAll('.guest-only');
	if (session) {
		userNameSpan.textContent = session.name;
		authedEls.forEach(e => e.style.display = '');
		guestEls.forEach(e => e.style.display = 'none');
	} else {
		authedEls.forEach(e => e.style.display = 'none');
		guestEls.forEach(e => e.style.display = '');
	}
}

// Routing
const routes = {};
function defineRoute(name, render) { routes[name] = render; }
function routeTo(name, params = {}) {
	window.history.pushState({ name, params }, '', `#${name}`);
	renderRoute(name, params);
}
function renderRoute(name, params = {}) {
	const render = routes[name] || routes['home'];
	app.innerHTML = '';
	const node = render(params);
	if (node) app.appendChild(node);
}

// Utilities
function h(tag, props = {}, ...children) {
	const node = document.createElement(tag);
	Object.entries(props).forEach(([k, v]) => {
		if (k === 'class') node.className = v;
		else if (k.startsWith('on')) node.addEventListener(k.slice(2).toLowerCase(), v);
		else if (k === 'html') node.innerHTML = v;
		else node.setAttribute(k, v);
	});
	children.flat().forEach(c => {
		if (c == null) return;
		if (typeof c === 'string') node.appendChild(document.createTextNode(c));
		else node.appendChild(c);
	});
	return node;
}

function requireAuth() {
	if (!getSession()) { routeTo('login'); return false; }
	return true;
}

// Views
defineRoute('home', () => {
	return h('div', { class: 'grid' },
		h('section', { class: 'card padded' },
			h('h2', {}, 'Welcome to Quiz Platform'),
			h('p', {}, 'Create quizzes, share with friends, and test your knowledge.'),
			h('div', { class: 'row' },
				h('button', { class: 'btn primary', onClick: () => routeTo('create') }, 'Create a Quiz'),
				h('button', { class: 'btn', onClick: () => routeTo('quizzes') }, 'Browse Quizzes')
			)
		),
		h('section', { class: 'card padded' },
			h('h3', {}, 'How it works'),
			h('ol', { class: 'stack' },
				h('li', {}, 'Register or Login'),
				h('li', {}, 'Create a quiz with questions and answers'),
				h('li', {}, 'Share it and view results instantly')
			)
		)
	);
});

defineRoute('register', () => {
	const name = h('input', { class: 'input', placeholder: 'Name' });
	const email = h('input', { class: 'input', placeholder: 'Email' });
	const pass = h('input', { class: 'input', placeholder: 'Password', type: 'password' });
	const msg = h('div', { class: 'empty' });
	function submit() {
		const users = read(StorageKeys.Users, []);
		if (!name.value || !email.value || !pass.value) { msg.textContent = 'All fields required.'; return; }
		if (users.some(u => u.email === email.value)) { msg.textContent = 'Email already registered.'; return; }
		const user = { id: crypto.randomUUID(), name: name.value, email: email.value, pass: pass.value };
		users.push(user); write(StorageKeys.Users, users); setSession({ id: user.id, name: user.name, email: user.email });
		routeTo('home');
	}
	return h('section', { class: 'card padded' },
		h('h2', {}, 'Register'),
		h('div', { class: 'stack' },
			h('label', { class: 'label' }, 'Name'), name,
			h('label', { class: 'label' }, 'Email'), email,
			h('label', { class: 'label' }, 'Password'), pass,
			h('button', { class: 'btn primary', onClick: submit }, 'Create Account'),
			msg
		)
	);
});

defineRoute('login', () => {
	const email = h('input', { class: 'input', placeholder: 'Email' });
	const pass = h('input', { class: 'input', placeholder: 'Password', type: 'password' });
	const msg = h('div', { class: 'empty' });
	function submit() {
		const users = read(StorageKeys.Users, []);
		const user = users.find(u => u.email === email.value && u.pass === pass.value);
		if (!user) { msg.textContent = 'Invalid credentials.'; return; }
		setSession({ id: user.id, name: user.name, email: user.email }); routeTo('home');
	}
	return h('section', { class: 'card padded' },
		h('h2', {}, 'Login'),
		h('div', { class: 'stack' },
			h('label', { class: 'label' }, 'Email'), email,
			h('label', { class: 'label' }, 'Password'), pass,
			h('button', { class: 'btn primary', onClick: submit }, 'Login'),
			msg
		)
	);
});

defineRoute('create', () => {
	if (!requireAuth()) return;
	const title = h('input', { class: 'input', placeholder: 'Quiz title' });
	const description = h('textarea', { class: 'input', placeholder: 'Short description', rows: 3 });
	const questions = [];

	function addQuestion(initial = { text: '', options: ['', '', '', ''], answerIndex: 0 }) {
		const q = { ...initial };
		const qText = h('input', { class: 'input', placeholder: 'Question text', value: q.text });
		const opts = q.options.map((opt, idx) => h('input', { class: 'input', placeholder: `Option ${idx + 1}`, value: opt }));
		const answerSel = h('select', { class: 'input' }, ...opts.map((_, i) => h('option', { value: i }, `Correct: Option ${i + 1}`)));
		answerSel.value = String(q.answerIndex);
		const wrapper = h('div', { class: 'card padded' },
			h('div', { class: 'row', style: 'justify-content: space-between;' },
				h('h4', {}, `Question ${questions.length + 1}`),
				h('button', { class: 'btn ghost', onClick: () => { container.removeChild(wrapper); const i = questions.indexOf(q); if (i>=0) questions.splice(i,1); updateCount(); } }, 'Remove')
			),
			h('div', { class: 'stack' },
				h('label', { class: 'label' }, 'Text'), qText,
				h('label', { class: 'label' }, 'Options'), ...opts,
				h('label', { class: 'label' }, 'Correct Answer'), answerSel
			)
		);
		questions.push(q);
		function sync() { q.text = qText.value; q.options = opts.map(o => o.value); q.answerIndex = Number(answerSel.value); }
		[qText, ...opts, answerSel].forEach(n => n.addEventListener('input', sync));
		container.appendChild(wrapper);
		updateCount();
	}

	function updateCount() { counter.textContent = `${questions.length} question(s)`; }

	const container = h('div', { class: 'grid' });
	const counter = h('div', { class: 'muted' }, '0');

	function save() {
		const session = getSession();
		if (!title.value || questions.length === 0 || questions.some(q => !q.text || q.options.some(o => !o))) return alert('Please fill title and all question fields.');
		const quiz = { id: crypto.randomUUID(), title: title.value, description: description.value, ownerId: session.id, createdAt: Date.now(), questions: questions.map(q => ({ text: q.text, options: q.options, answerIndex: q.answerIndex })) };
		const quizzes = read(StorageKeys.Quizzes, []);
		quizzes.unshift(quiz); write(StorageKeys.Quizzes, quizzes);
		routeTo('quiz', { id: quiz.id, start: true });
	}

	const root = h('section', { class: 'grid' },
		h('section', { class: 'card padded' },
			h('h2', {}, 'Create Quiz'),
			h('div', { class: 'stack' },
				h('label', { class: 'label' }, 'Title'), title,
				h('label', { class: 'label' }, 'Description'), description,
				h('div', { class: 'row' },
					h('button', { class: 'btn', onClick: () => addQuestion() }, 'Add Question'),
					counter,
					h('div', { style: 'flex:1;' }),
					h('button', { class: 'btn primary', onClick: save }, 'Save Quiz')
				)
			)
		),
		container
	);
	return root;
});

defineRoute('quizzes', () => {
	const quizzes = read(StorageKeys.Quizzes, []);
	const list = quizzes.map(q => h('div', { class: 'card padded' },
		h('h3', {}, q.title),
		h('p', { style: 'color:#64748b' }, q.description || ''),
		h('div', { class: 'row' },
			h('button', { class: 'btn primary', onClick: () => routeTo('quiz', { id: q.id, start: true }) }, 'Take Quiz'),
			h('button', { class: 'btn', onClick: () => routeTo('quiz', { id: q.id }) }, 'View')
		)
	))
	return h('section', { class: 'grid' },
		h('h2', {}, 'Available Quizzes'),
		list.length ? h('div', { class: 'grid' }, list) : h('div', { class: 'card padded empty' }, 'No quizzes yet.')
	);
});

defineRoute('quiz', ({ id, start }) => {
	const quizzes = read(StorageKeys.Quizzes, []);
	const quiz = quizzes.find(q => q.id === id) || quizzes[0];
	if (!quiz) return h('div', { class: 'empty card padded' }, 'Quiz not found.');
	if (start) return renderTaking(quiz);
	return h('section', { class: 'card padded' },
		h('h2', {}, quiz.title),
		h('p', { style: 'color:#64748b' }, quiz.description || ''),
		h('button', { class: 'btn primary', onClick: () => routeTo('quiz', { id: quiz.id, start: true }) }, 'Start Quiz')
	);
});

function renderTaking(quiz) {
	let index = 0; const answers = [];
	const progress = h('div', { class: 'progress' }, h('span'));
	function setProgress() { progress.firstChild.style.width = `${(index/quiz.questions.length)*100}%`; }
	function renderQ() {
		const q = quiz.questions[index];
		const opts = q.options.map((opt, i) => h('label', { class: 'option' }, h('input', { type: 'radio', name: 'opt', value: i }), opt));
		return h('div', { class: 'question-card' },
			h('div', { class: 'row', style: 'justify-content: space-between;' },
				h('strong', {}, `Question ${index + 1} of ${quiz.questions.length}`),
				progress
			),
			h('h3', {}, q.text),
			h('div', { class: 'options' }, ...opts)
		);
	}
	const card = h('section', { class: 'card padded grid' }, renderQ(), h('div', { class: 'row', style: 'justify-content: space-between;' },
		h('button', { class: 'btn', onClick: () => { if (index>0) { index--; update(); } } }, 'Back'),
		h('div', { style: 'flex:1;' }),
		h('button', { class: 'btn primary', onClick: next }, 'Next')
	));
	setProgress();

	function next() {
		const sel = card.querySelector('input[name="opt"]:checked');
		if (!sel) { alert('Please select an option.'); return; }
		answers[index] = Number(sel.value);
		if (index < quiz.questions.length - 1) { index++; update(); }
		else { showResults(); }
	}
	function update() {
		card.replaceChild(renderQ(), card.firstChild);
		setProgress();
	}
	function showResults() {
		const total = quiz.questions.length;
		const correct = quiz.questions.reduce((acc, q, i) => acc + (q.answerIndex === answers[i] ? 1 : 0), 0);
		const attempt = { id: crypto.randomUUID(), quizId: quiz.id, at: Date.now(), answers, correct };
		const attempts = read(StorageKeys.Attempts, []); attempts.push(attempt); write(StorageKeys.Attempts, attempts);
		const list = quiz.questions.map((q, i) => h('div', { class: 'card padded' },
			h('strong', {}, `Q${i+1}: `), q.text,
			h('div', { class: 'options' },
				...q.options.map((opt, idx) => h('div', { class: `option ${idx===q.answerIndex ? 'correct' : (idx===answers[i] ? 'incorrect' : '')}` }, `${String.fromCharCode(65+idx)}. ${opt}`))
			)
		));
		const results = h('section', { class: 'grid' },
			h('section', { class: 'card padded' },
				h('h2', {}, 'Results'),
				h('p', {}, `Score: ${correct}/${total}`),
				h('div', { class: 'row' },
					h('button', { class: 'btn primary', onClick: () => routeTo('quizzes') }, 'Browse Quizzes'),
					h('button', { class: 'btn', onClick: () => routeTo('quiz', { id: quiz.id, start: true }) }, 'Retake')
				)
			),
			...list
		);
		app.innerHTML = ''; app.appendChild(results);
	}
	return card;
}

// Event bindings
document.addEventListener('click', (e) => {
	const btn = e.target.closest('[data-route]');
	if (btn) routeTo(btn.getAttribute('data-route'));
});
el('#logoutBtn').addEventListener('click', () => signOut());

// Init
document.addEventListener('DOMContentLoaded', () => {
	el('#year').textContent = new Date().getFullYear();
	ensureSeed();
	renderHeader();
	const hash = location.hash.replace('#','') || 'home';
	renderRoute(hash);
});

window.addEventListener('popstate', (e) => {
	const s = e.state || { name: (location.hash||'#home').slice(1), params: {} };
	renderRoute(s.name, s.params);
});



