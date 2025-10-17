import mongoose from 'mongoose';

const attemptSchema = new mongoose.Schema({
	quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
	user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
	answers: { type: [Number], required: true },
	score: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model('Attempt', attemptSchema);


