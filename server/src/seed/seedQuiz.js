import 'dotenv/config'
import mongoose from 'mongoose'
import Quiz from '../models/Quiz.js'
import User from '../models/User.js'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quiz_platform'

async function ensureOwner(){
	// Create or reuse a seed user to own the quiz
	let user = await User.findOne({ email: 'seed@example.com' })
	if (!user) {
		user = await User.create({ name: 'Seed User', email: 'seed@example.com', passwordHash: '$2a$10$2G2JbFQzDkq8iQ8b6WwB8O1mYw2x9c8lCwXjS0mQ0v3ZCq1VqfV1.' })
		// password is: seedpass (pre-hashed dummy)
	}
	return user._id
}

function buildQuiz(ownerId){
	return {
		owner: ownerId,
		title: '🧩 Programming & Web Development Quiz',
		description: 'A quick test of core web and programming fundamentals.',
		category: 'Programming',
		public: true,
		questions: [
			{ text: 'What does HTML stand for?', options: ['HyperText Markup Language','HighText Machine Language','Hyper Transfer Markup Language','Hyperlink and Text Management Language'], answerIndex: 0 },
			{ text: 'Which of the following is a JavaScript framework?', options: ['Django','React','Laravel','Flask'], answerIndex: 1 },
			{ text: 'What does CSS stand for?', options: ['Computer Style Sheets','Cascading Style Sheets','Creative Style System','Colorful Style Syntax'], answerIndex: 1 },
			{ text: 'Which HTML tag is used to create a hyperlink?', options: ['<link>','<a>','<href>','<hyper>'], answerIndex: 1 },
			{ text: 'Which of these is a backend language?', options: ['HTML','CSS','Python','Bootstrap'], answerIndex: 2 },
			{ text: 'What does API stand for?', options: ['Application Programming Interface','Application Program Internet','Advanced Programming Integration','Application Processing Interface'], answerIndex: 0 },
			{ text: 'In React, what is used to pass data to a component?', options: ['States','Props','Variables','Hooks'], answerIndex: 1 },
			{ text: 'Which command is used to initialize a new Node.js project?', options: ['npm create','npm run','npm init','node start'], answerIndex: 2 },
			{ text: 'Which CSS property controls the text size?', options: ['font-style','text-size','font-size','text-style'], answerIndex: 2 },
			{ text: 'Which database is NoSQL?', options: ['MySQL','MongoDB','PostgreSQL','Oracle'], answerIndex: 1 },
			{ text: 'Which HTTP method is used to update data on a server?', options: ['GET','POST','PUT','DELETE'], answerIndex: 2 },
			{ text: 'What does “npm” stand for?', options: ['Node Program Manager','Node Package Manager','New Project Manager','Node Process Module'], answerIndex: 1 },
			{ text: 'In Git, which command uploads local changes to remote?', options: ['git commit','git push','git pull','git init'], answerIndex: 1 },
			{ text: 'Which tag is used to display an image in HTML?', options: ['<image>','<src>','<img>','<picture>'], answerIndex: 2 },
			{ text: 'Which of the following is a CSS framework?', options: ['Flask','Express','Bootstrap','FastAPI'], answerIndex: 2 },
		],
	}
}

async function main(){
	await mongoose.connect(MONGO_URI)
	const ownerId = await ensureOwner()
	const exists = await Quiz.findOne({ title: '🧩 Programming & Web Development Quiz', owner: ownerId })
	if (exists) {
		console.log('Quiz already exists:', exists._id.toString())
		await mongoose.disconnect(); return
	}
	const quiz = await Quiz.create(buildQuiz(ownerId))
	console.log('Seeded quiz id:', quiz._id.toString())
	await mongoose.disconnect()
}

main().catch((e)=>{ console.error(e); process.exit(1) })



