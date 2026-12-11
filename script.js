const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const info = document.getElementById("info");

const CELL = 20;
const COLS = canvas.width / CELL;   // 20
const ROWS = canvas.height / CELL;  // 20

let snake, food, score, dead;

const DIRS = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 }
];

function start() {
  snake = [{ x: 10, y: 10 }];
  score = 0;
  dead = false;
  placeFood();
}

// їжа у випадковому вільному місці
function placeFood() {
  while (true) {
    const f = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS)
    };
    if (!isSnake(f.x, f.y)) {
      food = f;
      return;
    }
  }
}

function isSnake(x, y) {
  for (const part of snake) {
    if (part.x === x && part.y === y) return true;
  }
  return false;
}

function isSafe(x, y) {
  if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
  return !isSnake(x, y);
}

// скільки вільних клітинок поруч із (x, y) – щоб не заходити в глухий кут
function freeAround(x, y) {
  let n = 0;
  for (const d of DIRS) {
    if (isSafe(x + d.x, y + d.y)) n++;
  }
  return n;
}

// ЛОГІКА БОТА: вибір напрямку
function chooseDirection() {
  const head = snake[0];
  let best = null;
  let bestScore = -Infinity;

  for (const d of DIRS) {
    const nx = head.x + d.x;
    const ny = head.y + d.y;

    if (!isSafe(nx, ny)) continue; 

    let s = -(Math.abs(food.x - nx) + Math.abs(food.y - ny));

    const free = freeAround(nx, ny);
    if (free === 0) s -= 1000;
    else if (free === 1) s -= 20;

    if (s > bestScore) {
      bestScore = s;
      best = d;
    }
  }
  return best; // null, якщо ходів немає
}

function update() {
  if (dead) return;

  const dir = chooseDirection();
  if (dir === null) {
    dead = true;
    return;
  }

  const head = snake[0];
  const newHead = { x: head.x + dir.x, y: head.y + dir.y };
  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score++;
    placeFood();
  } else {
    snake.pop();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "red";
  ctx.fillRect(food.x * CELL, food.y * CELL, CELL, CELL);

  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? "lime" : "green";
    ctx.fillRect(snake[i].x * CELL, snake[i].y * CELL, CELL - 1, CELL - 1);
  }

  info.textContent = "Довжина: " + snake.length + " | Рахунок: " + score +
    (dead ? " | Змійка загинула, перезапуск..." : "");
}

function loop() {
  update();
  draw();
  if (dead) {
    setTimeout(start, 1500);
    dead = false;
    // коротка пауза перед новою грою
    clearInterval(timer);
    setTimeout(() => { timer = setInterval(loop, 80); }, 1500);
  }
}

start();
let timer = setInterval(loop, 80);