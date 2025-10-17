import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
	text: { type: String, required: true },
	options: { type: [String], required: true, validate: v => v.length === 4 },
	answerIndex: { type: Number, required: true, min: 0, max: 3 },
});

const quizSchema = new mongoose.Schema({
	owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	title: { type: String, required: true },
	description: { type: String },
	category: { type: String, default: 'General' },
	public: { type: Boolean, default: true },
	questions: { type: [questionSchema], required: true },
	popularity: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Quiz', quizSchema);


