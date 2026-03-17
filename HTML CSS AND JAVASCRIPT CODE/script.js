// ===== PUZZLE BANK =====
const puzzles = {
  easy: [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ],
  medium: [
    [0,0,0,2,6,0,7,0,1],
    [6,8,0,0,7,0,0,9,0],
    [1,9,0,0,0,4,5,0,0],
    [8,2,0,1,0,0,0,4,0],
    [0,0,4,6,0,2,9,0,0],
    [0,5,0,0,0,3,0,2,8],
    [0,0,9,3,0,0,0,7,4],
    [0,4,0,0,5,0,0,3,6],
    [7,0,3,0,1,8,0,0,0]
  ],
  hard: [
    [8,0,0,0,0,0,0,0,0],
    [0,0,3,6,0,0,0,0,0],
    [0,7,0,0,9,0,2,0,0],
    [0,5,0,0,0,7,0,0,0],
    [0,0,0,0,4,5,7,0,0],
    [0,0,0,1,0,0,0,3,0],
    [0,0,1,0,0,0,0,6,8],
    [0,0,8,5,0,0,0,1,0],
    [0,9,0,0,0,0,4,0,0]
  ]
};

// ===== STATE =====
let board = [];
let solution = [];
let givenCells = [];
let timerInterval = null;
let seconds = 0;

// ===== NEW GAME =====
function newGame() {
  const diff = document.getElementById('difficulty').value;
  const puzzle = puzzles[diff].map(row => [...row]);

  board = puzzle.map(row => [...row]);
  solution = puzzle.map(row => [...row]);
  solveSudoku(solution);
  givenCells = puzzle.map(row => row.map(v => v !== 0));

  buildGrid();
  clearInterval(timerInterval);
  seconds = 0;
  document.getElementById('timer').textContent = '00:00';
  timerInterval = setInterval(() => {
    seconds++;
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    document.getElementById('timer').textContent = m + ':' + s;
  }, 1000);

  document.getElementById('message').className = 'message hidden';
}

// ===== GRID BUILDER =====
function buildGrid() {
  const grid = document.getElementById('sudoku-grid');
  grid.innerHTML = '';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.dataset.row = r;
      input.dataset.col = c;
      if (givenCells[r][c]) {
        input.value = board[r][c];
        input.classList.add('given');
        input.readOnly = true;
      } else {
        input.addEventListener('input', handleInput);
      }
      grid.appendChild(input);
    }
  }
}

// ===== INPUT HANDLING =====
function handleInput(e) {
  const input = e.target;
  const r = parseInt(input.dataset.row);
  const c = parseInt(input.dataset.col);
  const val = input.value.replace(/[^1-9]/g, '');

  input.value = val;
  input.classList.remove('error', 'solved');

  if (val === '') { board[r][c] = 0; return; }

  const num = parseInt(val);
  board[r][c] = num;

  if (num !== solution[r][c]) {
    input.classList.add('error');
  }

  checkWin();
}

// ===== WIN CHECK =====
function checkWin() {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c] !== solution[r][c]) return;

  clearInterval(timerInterval);
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  const msg = document.getElementById('message');
  msg.textContent = '🎉 Solved! Time: ' + m + ':' + s;
  msg.className = 'message success';
  saveScore();
}

// ===== AUTO SOLVE =====
function solvePuzzle() {
  const grid = document.getElementById('sudoku-grid');
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (!givenCells[r][c]) {
        const input = grid.children[r * 9 + c];
        input.value = solution[r][c];
        input.classList.remove('error');
        input.classList.add('solved');
        board[r][c] = solution[r][c];
      }
    }
  }
  clearInterval(timerInterval);
  const msg = document.getElementById('message');
  msg.textContent = '🤖 Puzzle solved by algorithm!';
  msg.className = 'message info';
}

// ===== BACKTRACKING ALGORITHM =====
function solveSudoku(grid) {
  const empty = findEmpty(grid);
  if (!empty) return true;
  const [row, col] = empty;
  for (let num = 1; num <= 9; num++) {
    if (isValid(grid, row, col, num)) {
      grid[row][col] = num;
      if (solveSudoku(grid)) return true;
      grid[row][col] = 0;
    }
  }
  return false;
}

function findEmpty(grid) {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (grid[r][c] === 0) return [r, c];
  return null;
}

function isValid(grid, row, col, num) {
  if (grid[row].includes(num)) return false;
  for (let r = 0; r < 9; r++)
    if (grid[r][col] === num) return false;
  const startR = Math.floor(row / 3) * 3;
  const startC = Math.floor(col / 3) * 3;
  for (let r = startR; r < startR + 3; r++)
    for (let c = startC; c < startC + 3; c++)
      if (grid[r][c] === num) return false;
  return true;
}

// ===== LEADERBOARD =====
function saveScore() {
  const diff = document.getElementById('difficulty').value;
  const name = prompt('You won! Enter your name:', 'Player') || 'Anonymous';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  const scores = JSON.parse(localStorage.getItem('sudoku_scores') || '[]');
  scores.push({ name, difficulty: diff, time: m + ':' + s, raw: seconds });
  scores.sort((a, b) => a.raw - b.raw);
  localStorage.setItem('sudoku_scores', JSON.stringify(scores));
  renderLeaderboard();
}

function renderLeaderboard() {
  const tbody = document.getElementById('leaderboard-body');
  const scores = JSON.parse(localStorage.getItem('sudoku_scores') || '[]');
  tbody.innerHTML = scores.length
    ? scores.map((s, i) => '<tr><td>' + (i+1) + '</td><td>' + s.name + '</td><td>' + s.difficulty + '</td><td>' + s.time + '</td></tr>').join('')
    : '<tr><td colspan="4" style="text-align:center;padding:10px;">No scores yet.</td></tr>';
}

function clearLeaderboard() {
  localStorage.removeItem('sudoku_scores');
  renderLeaderboard();
}

// ===== FORUM =====
function postComment() {
  const name = document.getElementById('forum-name').value.trim() || 'Anonymous';
  const comment = document.getElementById('forum-comment').value.trim();
  if (!comment) return;
  const posts = JSON.parse(localStorage.getItem('sudoku_forum') || '[]');
  posts.unshift({ name, comment, time: new Date().toLocaleString() });
  localStorage.setItem('sudoku_forum', JSON.stringify(posts));
  document.getElementById('forum-name').value = '';
  document.getElementById('forum-comment').value = '';
  renderForum();
}

function renderForum() {
  const container = document.getElementById('forum-posts');
  const posts = JSON.parse(localStorage.getItem('sudoku_forum') || '[]');
  container.innerHTML = posts.length
    ? posts.map(p => '<div class="forum-post"><div class="post-header"><span class="post-name">' + p.name + '</span><span class="post-time">' + p.time + '</span></div><div class="post-body">' + p.comment + '</div></div>').join('')
    : '<p style="color:#888;text-align:center;">No posts yet.</p>';
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  newGame();
  renderLeaderboard();
  renderForum();
});