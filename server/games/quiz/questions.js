export const QUESTIONS = [
  { id: 1, category: 'geography', difficulty: 'easy', question: 'What is the capital of France?', options: ['London', 'Berlin', 'Paris', 'Madrid'], answer: 2, image: '' },
  { id: 2, category: 'science', difficulty: 'easy', question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 1, image: '' },
  { id: 3, category: 'math', difficulty: 'easy', question: 'What is 15 × 4?', options: ['45', '50', '60', '55'], answer: 2, image: '' },
  { id: 4, category: 'literature', difficulty: 'medium', question: 'Who wrote Romeo and Juliet?', options: ['Dickens', 'Shakespeare', 'Austen', 'Twain'], answer: 1, image: '' },
  { id: 5, category: 'geography', difficulty: 'easy', question: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], answer: 3, image: '' },
  { id: 6, category: 'science', difficulty: 'medium', question: 'Which element has the chemical symbol O?', options: ['Gold', 'Oxygen', 'Osmium', 'Oganesson'], answer: 1, image: '' },
  { id: 7, category: 'history', difficulty: 'medium', question: 'In which year did World War II end?', options: ['1943', '1944', '1945', '1946'], answer: 2, image: '' },
  { id: 8, category: 'math', difficulty: 'easy', question: 'What is the square root of 144?', options: ['10', '11', '12', '13'], answer: 2, image: '' },
  { id: 9, category: 'geography', difficulty: 'easy', question: 'Which country is home to the kangaroo?', options: ['New Zealand', 'Australia', 'South Africa', 'Brazil'], answer: 1, image: '' },
  { id: 10, category: 'science', difficulty: 'easy', question: 'What is the boiling point of water in °C?', options: ['90', '100', '110', '120'], answer: 1, image: '' },
  { id: 11, category: 'sports', difficulty: 'easy', question: 'How many players in a football team on field?', options: ['9', '10', '11', '12'], answer: 2, image: '' },
  { id: 12, category: 'sports', difficulty: 'medium', question: 'Which country won FIFA World Cup 2018?', options: ['Brazil', 'Germany', 'France', 'Argentina'], answer: 2, image: '' },
  { id: 13, category: 'history', difficulty: 'hard', question: 'Who was the first President of the USA?', options: ['Jefferson', 'Washington', 'Lincoln', 'Adams'], answer: 1, image: '' },
  { id: 14, category: 'math', difficulty: 'hard', question: 'What is 17 × 13?', options: ['211', '221', '231', '241'], answer: 1, image: '' },
  { id: 15, category: 'literature', difficulty: 'hard', question: 'Who wrote "1984"?', options: ['Huxley', 'Orwell', 'Bradbury', 'Asimov'], answer: 1, image: '' },
];

export function shuffleQuestions(count = 5, category = null, difficulty = null) {
  let pool = [...QUESTIONS];
  if (category) pool = pool.filter((q) => q.category === category);
  if (difficulty) pool = pool.filter((q) => q.difficulty === difficulty);
  if (pool.length < count) pool = [...QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export const QUIZ_CATEGORIES = ['geography', 'science', 'math', 'history', 'sports', 'literature'];
export const QUIZ_DIFFICULTIES = ['easy', 'medium', 'hard'];
