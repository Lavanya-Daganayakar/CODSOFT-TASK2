import { Router } from 'express';
import Quiz from '../models/Quiz.js';
import Attempt from '../models/Attempt.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// List quizzes (public), with search and category filtering and sort by popularity
router.get('/', async (req, res) => {
	const { q, category, sort } = req.query;
	const filter = { public: true };
	if (q) filter.title = { $regex: q, $options: 'i' };
	if (category) filter.category = category;
	const sortBy = sort === 'popular' ? { popularity: -1, createdAt: -1 } : { createdAt: -1 };
	const quizzes = await Quiz.find(filter).select('title description category popularity createdAt').sort(sortBy).lean();
	res.json(quizzes);
});

// Create quiz
router.post('/', requireAuth, async (req, res) => {
	try {
		const { title, description, category = 'General', public: isPublic = true, questions } = req.body;
		if (!title || !Array.isArray(questions) || questions.length === 0) return res.status(400).json({ message: 'Invalid payload' });
		if (questions.some(q => !q.text || !Array.isArray(q.options) || q.options.length !== 4 || typeof q.answerIndex !== 'number')) {
			return res.status(400).json({ message: 'Each question must have text, 4 options, and answerIndex' });
		}
		const quiz = await Quiz.create({ owner: req.user.id, title, description, category, public: isPublic, questions });
		res.status(201).json({ id: quiz._id });
	} catch (e) {
		res.status(500).json({ message: 'Server error' });
	}
});

// Get quiz detail (public)
router.get('/:id', async (req, res) => {
	const quiz = await Quiz.findById(req.params.id).select('-__v -updatedAt').lean();
	if (!quiz || (!quiz.public && String(quiz.owner) !== req.user?.id)) return res.status(404).json({ message: 'Not found' });
	res.json(quiz);
});

// Submit answers and get results
router.post('/:id/submit', async (req, res) => {
	const quiz = await Quiz.findById(req.params.id).lean();
	if (!quiz) return res.status(404).json({ message: 'Not found' });
	const { answers } = req.body;
	if (!Array.isArray(answers) || answers.length !== quiz.questions.length) return res.status(400).json({ message: 'Invalid answers' });
	const correct = quiz.questions.reduce((acc, q, i) => acc + (q.answerIndex === answers[i] ? 1 : 0), 0);
	const attempt = await Attempt.create({ quiz: quiz._id, user: req.user?.id, answers, score: correct });
	await Quiz.updateOne({ _id: quiz._id }, { $inc: { popularity: 1 } });
	res.json({ attemptId: attempt._id, score: correct, total: quiz.questions.length, correctAnswers: quiz.questions.map(q => q.answerIndex) });
});

export default router;


