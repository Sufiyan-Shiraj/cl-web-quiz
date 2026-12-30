const QUESTION_BANK = {
  web: [
    {
      q: 'Which HTML element is best for art direction across different screen sizes?',
      options: ['<picture>', '<canvas>', '<figure>', '<embed>'],
      answer: 0,
      note: '<picture> lets you pair media queries with <source> elements for different crops.',
    },
    {
      q: 'Which CSS property makes a nav bar scroll normally until it reaches the top edge?',
      options: ['position: fixed', 'position: sticky', 'position: absolute', 'position: relative'],
      answer: 1,
      note: 'position: sticky behaves like relative until its threshold (e.g. top: 0) is hit.',
    },
    {
      q: 'What does Animation.finished resolve to in the Web Animations API?',
      options: ['A boolean', 'A Promise', 'A DOM node', 'A timestamp'],
      answer: 1,
      note: 'You can chain .then() or await anim.finished to sequence animations.',
    },
    {
      q: 'Which HTTP status code means a resource was found and returned normally?',
      options: ['200', '301', '403', '404'],
      answer: 0,
      note: '200 OK indicates a successful response.',
    },
    {
      q: 'Which attribute connects a <label> element explicitly to an <input>?',
      options: ['name', 'for', 'target', 'aria-live'],
      answer: 1,
      note: 'The label "for" attribute matches the input "id" attribute.',
    },
  ],
  cs: [
    {
      q: 'What is the worst-case time complexity of binary search on a sorted array?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 1,
      note: 'Each comparison halves the remaining search space.',
    },
    {
      q: 'Which data structure follows Last-In, First-Out (LIFO) ordering?',
      options: ['Queue', 'Stack', 'Heap', 'Graph'],
      answer: 1,
      note: 'Stacks push and pop from the same end.',
    },
    {
      q: 'Which Git command creates a new branch and switches to it in one step?',
      options: ['git merge -b', 'git switch -c', 'git clone -b', 'git push -u'],
      answer: 1,
      note: 'git switch -c <name> creates and checks out the new branch.',
    },
    {
      q: 'In relational databases, what uniquely identifies each row in a table?',
      options: ['Foreign key', 'Primary key', 'Index alias', 'View'],
      answer: 1,
      note: 'A primary key must be unique and non-null for every record.',
    },
    {
      q: 'Which number system uses digits 0–9 and letters A–F?',
      options: ['Binary', 'Octal', 'Decimal', 'Hexadecimal'],
      answer: 3,
      note: 'Hexadecimal is base-16.',
    },
  ],
};

QUESTION_BANK.mixed = [
  QUESTION_BANK.web[0],
  QUESTION_BANK.cs[0],
  QUESTION_BANK.web[2],
  QUESTION_BANK.cs[1],
  QUESTION_BANK.web[4],
];

const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const topicBtns = document.querySelectorAll('.topic-btn');
const startBtn = document.getElementById('start-btn');
const qCounter = document.getElementById('q-counter');
const timerEl = document.getElementById('timer');
const progressFill = document.getElementById('progress-fill');
const questionText = document.getElementById('question-text');
const optionsList = document.getElementById('options-list');
const feedbackEl = document.getElementById('feedback');
const liveScoreEl = document.getElementById('live-score');
const nextBtn = document.getElementById('next-btn');
const resultHeadline = document.getElementById('result-headline');
const resultMeta = document.getElementById('result-meta');
const reviewList = document.getElementById('review-list');
const retryBtn = document.getElementById('retry-btn');
const homeBtn = document.getElementById('home-btn');

let selectedTopic = 'web';
let activeQuestions = [];
let idx = 0;
let score = 0;
let picks = [];
let seconds = 0;
let timerId = null;

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

topicBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    topicBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedTopic = btn.dataset.topic;
  });
});

function startQuiz() {
  activeQuestions = QUESTION_BANK[selectedTopic].slice();
  idx = 0;
  score = 0;
  picks = [];
  seconds = 0;
  clearInterval(timerId);
  timerEl.textContent = '0:00';
  timerId = setInterval(() => {
    seconds += 1;
    timerEl.textContent = fmtTime(seconds);
  }, 1000);

  startScreen.hidden = true;
  resultScreen.hidden = true;
  quizScreen.hidden = false;
  renderQuestion();
}

function renderQuestion() {
  const item = activeQuestions[idx];
  qCounter.textContent = `Question ${idx + 1} / ${activeQuestions.length}`;
  progressFill.style.width = `${(idx / activeQuestions.length) * 100}%`;
  questionText.textContent = item.q;
  liveScoreEl.textContent = `Score: ${score}`;
  feedbackEl.textContent = '';
  nextBtn.disabled = true;
  nextBtn.textContent = idx === activeQuestions.length - 1 ? 'See Results' : 'Next Question';

  optionsList.innerHTML = '';
  item.options.forEach((opt, optIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => chooseOption(optIdx));
    optionsList.appendChild(btn);
  });
}

function chooseOption(optIdx) {
  const item = activeQuestions[idx];
  const buttons = optionsList.querySelectorAll('.option-btn');
  const isCorrect = optIdx === item.answer;

  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === item.answer) btn.classList.add('correct');
    if (i === optIdx && !isCorrect) btn.classList.add('wrong');
  });

  if (isCorrect) {
    score += 1;
    feedbackEl.textContent = `Correct! ${item.note}`;
  } else {
    feedbackEl.textContent = `Not quite. ${item.note}`;
  }

  picks.push({ q: item.q, chosen: item.options[optIdx], correct: item.options[item.answer], ok: isCorrect });
  liveScoreEl.textContent = `Score: ${score}`;
  nextBtn.disabled = false;
}

function showResults() {
  clearInterval(timerId);
  progressFill.style.width = '100%';
  quizScreen.hidden = true;
  resultScreen.hidden = false;

  const pct = Math.round((score / activeQuestions.length) * 100);
  resultHeadline.textContent = `You scored ${score} / ${activeQuestions.length} (${pct}%)`;
  resultMeta.textContent = `Completed in ${fmtTime(seconds)}. Review your answers below.`;

  reviewList.innerHTML = '';
  picks.forEach((entry, i) => {
    const div = document.createElement('div');
    div.className = `review-item ${entry.ok ? 'ok' : 'bad'}`;
    div.innerHTML = `
      <strong>${i + 1}. ${entry.q}</strong>
      <div>Your answer: ${entry.chosen}${entry.ok ? ' ✓' : ` · Correct: ${entry.correct}`}</div>
    `;
    reviewList.appendChild(div);
  });
}

startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', () => {
  if (idx < activeQuestions.length - 1) {
    idx += 1;
    renderQuestion();
  } else {
    showResults();
  }
});
retryBtn.addEventListener('click', startQuiz);
homeBtn.addEventListener('click', () => {
  resultScreen.hidden = true;
  startScreen.hidden = false;
});
