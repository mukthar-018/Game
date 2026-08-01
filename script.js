const gameArea = document.getElementById('gameArea');
const player1El = document.getElementById('player1');
const player2El = document.getElementById('player2');
const bulletContainer = document.getElementById('bulletContainer');
const enemyContainer = document.getElementById('enemyContainer');
const explosionLayer = document.getElementById('explosionLayer');
const p1ScoreEl = document.getElementById('p1Score');
const p2ScoreEl = document.getElementById('p2Score');
const gameOverEl = document.getElementById('gameOver');
const winnerText = document.getElementById('winnerText');

const keys = {};
const bullets = [];
const enemies = [];
let p1Score = 0;
let p2Score = 0;
let lastEnemySpawn = 0;
let gameRunning = true;

const player1 = { x: 140, y: window.innerHeight - 120, speed: 6, cooldown: 0 };
const player2 = { x: window.innerWidth - 180, y: window.innerHeight - 120, speed: 6, cooldown: 0 };

document.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
});

document.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function setPlayerPosition(el, player) {
  el.style.left = player.x + 'px';
  el.style.top = player.y + 'px';
}

function shoot(owner, x, y, dir) {
  const bullet = document.createElement('div');
  bullet.className = `bullet ${owner}`;
  bullet.style.left = x + 'px';
  bullet.style.top = y + 'px';
  bulletContainer.appendChild(bullet);
  bullets.push({ el: bullet, x, y, vx: dir * 12, owner });
}

function spawnEnemy() {
  const enemy = document.createElement('div');
  enemy.className = 'enemy';
  const x = Math.random() * (window.innerWidth - 40);
  const y = -40;
  enemy.style.left = x + 'px';
  enemy.style.top = y + 'px';
  enemyContainer.appendChild(enemy);
  enemies.push({ el: enemy, x, y, vy: 2 + Math.random() * 2.5 });
}

function explosion(x, y) {
  const e = document.createElement('div');
  e.className = 'explosion';
  e.style.left = x + 'px';
  e.style.top = y + 'px';
  explosionLayer.appendChild(e);
  setTimeout(() => e.remove(), 500);
}

function endGame() {
  gameRunning = false;
  gameOverEl.classList.remove('hidden');
  winnerText.textContent = p1Score === p2Score ? 'It is a draw!' : (p1Score > p2Score ? 'Player 1 wins!' : 'Player 2 wins!');
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update() {
  if (!gameRunning) return;

  player1.cooldown = Math.max(0, player1.cooldown - 1);
  player2.cooldown = Math.max(0, player2.cooldown - 1);

  if (keys['w']) player1.y -= player1.speed;
  if (keys['s']) player1.y += player1.speed;
  if (keys['a']) player1.x -= player1.speed;
  if (keys['d']) player1.x += player1.speed;

  if (keys['arrowup']) player2.y -= player2.speed;
  if (keys['arrowdown']) player2.y += player2.speed;
  if (keys['arrowleft']) player2.x -= player2.speed;
  if (keys['arrowright']) player2.x += player2.speed;

  player1.x = clamp(player1.x, 10, window.innerWidth / 2 - 60);
  player1.y = clamp(player1.y, 80, window.innerHeight - 70);
  player2.x = clamp(player2.x, window.innerWidth / 2 + 10, window.innerWidth - 60);
  player2.y = clamp(player2.y, 80, window.innerHeight - 70);

  if (keys['f'] && player1.cooldown === 0) {
    shoot('p1', player1.x + 42, player1.y + 20, 1);
    player1.cooldown = 14;
  }

  if (keys['l'] && player2.cooldown === 0) {
    shoot('p2', player2.x - 10, player2.y + 20, -1);
    player2.cooldown = 14;
  }

  if (Date.now() - lastEnemySpawn > 900) {
    spawnEnemy();
    lastEnemySpawn = Date.now();
  }

  bullets.forEach((b, i) => {
    b.x += b.vx;
    b.el.style.left = b.x + 'px';

    if (b.x < -30 || b.x > window.innerWidth + 30) {
      b.el.remove();
      bullets.splice(i, 1);
    }
  });

  enemies.forEach((en, ei) => {
    en.y += en.vy;
    en.el.style.top = en.y + 'px';

    if (en.y > window.innerHeight + 50) {
      en.el.remove();
      enemies.splice(ei, 1);
      return;
    }

    const enemyRect = { x: en.x, y: en.y, w: 34, h: 34 };

    bullets.forEach((b, bi) => {
      const bulletRect = { x: b.x, y: b.y, w: 14, h: 4 };
      if (rectsOverlap(enemyRect, bulletRect)) {
        explosion(en.x + 17, en.y + 17);
        en.el.remove();
        b.el.remove();
        enemies.splice(ei, 1);
        bullets.splice(bi, 1);

        if (b.owner === 'p1') {
          p1Score += 10;
          p1ScoreEl.textContent = p1Score;
        } else {
          p2Score += 10;
          p2ScoreEl.textContent = p2Score;
        }
      }
    });

    const p1Rect = { x: player1.x, y: player1.y, w: 44, h: 44 };
    const p2Rect = { x: player2.x, y: player2.y, w: 44, h: 44 };

    if (rectsOverlap(enemyRect, p1Rect) || rectsOverlap(enemyRect, p2Rect)) {
      explosion(en.x + 17, en.y + 17);
      endGame();
    }
  });

  setPlayerPosition(player1El, player1);
  setPlayerPosition(player2El, player2);

  requestAnimationFrame(update);
}

setPlayerPosition(player1El, player1);
setPlayerPosition(player2El, player2);
update();