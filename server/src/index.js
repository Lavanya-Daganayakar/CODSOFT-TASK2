import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Quiz from './models/Quiz.js';

import authRouter from './routes/auth.js';
import quizRouter from './routes/quiz.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/quizzes', quizRouter);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quiz_platform';
const PORT = process.env.PORT || 4000;

async function ensureSeededQuiz(){
    const exists = await Quiz.findOne({ title: '🧩 Programming & Web Development Quiz' }).lean();
    if (exists) return;
    await Quiz.create({
        owner: new mongoose.Types.ObjectId(),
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
    });
}

async function ensureSeededReactQuiz(){
    const exists = await Quiz.findOne({ title: '⚛️ React.js Quiz Questions' }).lean();
    if (exists) return;
    await Quiz.create({
        owner: new mongoose.Types.ObjectId(),
        title: '⚛️ React.js Quiz Questions',
        description: 'Test your React fundamentals and ecosystem knowledge.',
        category: 'Programming',
        public: true,
        questions: [
            { text: 'What is React mainly used for?', options: ['Building mobile apps','Building user interfaces','Building databases','Building servers'], answerIndex: 1 },
            { text: 'Who developed React.js?', options: ['Google','Facebook','Microsoft','Twitter'], answerIndex: 1 },
            { text: 'What is JSX in React?', options: ['A database','A JavaScript XML syntax extension','A CSS preprocessor','A new programming language'], answerIndex: 1 },
            { text: 'Which method is used to create components in React?', options: ['React.makeComponent()','React.component()','React.createElement()','React.makeElement()'], answerIndex: 2 },
            { text: 'What is the correct command to create a new React app?', options: ['npx create-react-app myApp','npm install react myApp','npm new react myApp','node create-react myApp'], answerIndex: 0 },
            { text: 'What is used to pass data from parent to child components?', options: ['Hooks','Props','State','Functions'], answerIndex: 1 },
            { text: 'What hook is used for managing state in a functional component?', options: ['useEffect()','useState()','useRef()','useContext()'], answerIndex: 1 },
            { text: 'What hook is used to perform side effects in React?', options: ['useState()','useMemo()','useEffect()','useCallback()'], answerIndex: 2 },
            { text: 'What does the key prop do in a list of elements?', options: ['It adds styling','It identifies which items have changed','It improves security','It adds animation'], answerIndex: 1 },
            { text: 'What is the default port where React apps run locally?', options: ['3000','8080','5000','4000'], answerIndex: 0 },
            { text: 'How can you handle forms in React?', options: ['Using HTML only','Using controlled components','Using CSS','Using localStorage'], answerIndex: 1 },
            { text: 'Which hook allows you to access context in React?', options: ['useEffect()','useReducer()','useContext()','useState()'], answerIndex: 2 },
            { text: 'What is React Router used for?', options: ['To manage API calls','To handle navigation and routing','To style components','To connect databases'], answerIndex: 1 },
            { text: 'What is the virtual DOM?', options: ['A copy of the real DOM for faster updates','A database','A testing tool','A debugging console'], answerIndex: 0 },
            { text: 'Which command is used to start the React development server?', options: ['npm run build','npm start','npm run dev','react-start'], answerIndex: 1 },
        ],
    });
}

async function start(){
    try {
        try {
            await mongoose.connect(MONGO_URI);
            console.log('Mongo connected');
        } catch (err) {
            console.warn('Local Mongo not available. Starting in-memory MongoDB for development...');
            const mem = await MongoMemoryServer.create();
            const uri = mem.getUri();
            await mongoose.connect(uri);
            console.log('In-memory Mongo connected');
        }
        await ensureSeededQuiz();
        await ensureSeededReactQuiz();
        app.listen(PORT, () => console.log('Server listening on', PORT));
    } catch (e) {
        console.error('Failed to start server', e);
        process.exit(1);
    }
}

start();


