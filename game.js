const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Sounds (MP3)
const music = document.getElementById("music");
const jumpSound = document.getElementById("jumpSound");
const coinSound = document.getElementById("coinSound");
const gameOverSound = document.getElementById("gameOverSound");

// Lautstärke
music.volume = 0.4;
jumpSound.volume = 0.3;
coinSound.volume = 0.2;
gameOverSound.volume = 1;

let musicStarted = false;

// Bilder
const sprite = document.getElementById("playerSprite");
const enemySprite = document.getElementById("enemySprite");
const bgImage = document.getElementById("bgImage");

// Hintergrund-Scroll
let bgX = 0;

// Spieler bleibt links stehen
const player = {
  x: 150,
  y: 320,
  w: 48,
  h: 48,
  vy: 0,
  jumpForce: -16, // stärkerer Sprung
  onGround: false,
  jumpsLeft: 2 // DOUBLE JUMP
};

const gravity = 0.6;
let gameOver = false;

// Plattformen (scrollen nach links)
let platforms = [
  { x: 0, y: 360, w: 400, h: 40 }
];

// Coins
let coins = [];

// Gegner
let enemies = [];

let score = 0;

// Plattformen generieren (Mario-Style)
function generatePlatform() {
  const last = platforms[platforms.length - 1];

  const gap = Math.random() * 80 + 40; // Loch max 120px
  const width = Math.random() * 200 + 200; // Plattform 200–400px

  const heights = [360, 300, 260];
  let y;

  if (Math.random() < 0.7) {
    y = 360;
  } else {
    y = heights[Math.floor(Math.random() * heights.length)];
  }

  const newPlatform = {
    x: last.x + last.w + gap,
    y: y,
    w: width,
    h: 40
  };

  platforms.push(newPlatform);

  if (Math.random() < 0.4) {
    coins.push({
      x: newPlatform.x + newPlatform.w / 2,
      y: newPlatform.y - 40,
      r: 12
    });
  }

  generateEnemy(newPlatform);
}

// Gegner generieren
function generateEnemy(platform) {
  if (Math.random() < 0.3) {
    enemies.push({
      x: platform.x + platform.w / 2,
      y: platform.y - 64,
      w: 64,
      h: 64,
      dir: Math.random() < 0.5 ? -1 : 1,
      speed: 1.2
    });
  }
}

function update() {
  if (gameOver) return;

  // Hintergrund scrollt langsam
  bgX -= 1;
  if (bgX <= -canvas.width) bgX = 0;

  // Plattformen bewegen sich nach links
  platforms.forEach(p => p.x -= 3);
  coins.forEach(c => c.x -= 3);
  enemies.forEach(e => e.x -= 3);

  // Neue Plattformen generieren
  while (platforms[platforms.length - 1].x < 1000) {
    generatePlatform();
  }

  // Alte Elemente löschen
  platforms = platforms.filter(p => p.x + p.w > -200);
  coins = coins.filter(c => c.x > -200);
  enemies = enemies.filter(e => e.x > -200);

  // Physik
  player.vy += gravity;
  player.y += player.vy;

  let onPlatform = false;

  // Plattform-Kollision
  platforms.forEach(p => {
    if (
      player.x + player.w > p.x &&
      player.x < p.x + p.w &&
      player.y + player.h >= p.y &&
      player.y + player.h <= p.y + 20 &&
      player.vy >= 0
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumpsLeft = 2; // DOUBLE JUMP RESET
      onPlatform = true;
    }
  });

  if (!onPlatform) {
    player.onGround = false;
  }

  // Gegner bewegen
  enemies.forEach(e => {
    e.x += e.dir * e.speed;

    const platform = platforms.find(p =>
      e.x + e.w > p.x &&
      e.x < p.x + p.w &&
      e.y + e.h === p.y
    );

    if (!platform) return;

    if (e.x < platform.x || e.x + e.w > platform.x + platform.w) {
      e.dir *= -1;
    }
  });

  // In Loch gefallen
  if (player.y > canvas.height) {
    gameOver = true;
    music.pause();
    gameOverSound.play();
  }

  // Coins einsammeln
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];

    const dx = (player.x + player.w / 2) - c.x;
    const dy = (player.y + player.h / 2) - c.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < c.r + player.w / 2) {
      score++;
      coinSound.play();
      coins.splice(i, 1);
    }
  }

  // Gegner-Kollision
  enemies.forEach(e => {
    if (
      player.x < e.x + e.w &&
      player.x + player.w > e.x &&
      player.y < e.y + e.h &&
      player.y + player.h > e.y
    ) {
      gameOver = true;
      music.pause();
      gameOverSound.play();
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Hintergrund (Parallax)
  ctx.drawImage(bgImage, bgX, 0, canvas.width, canvas.height);
  ctx.drawImage(bgImage, bgX + canvas.width, 0, canvas.width, canvas.height);

  // Plattformen
  ctx.fillStyle = "#654321";
  platforms.forEach(p => {
    ctx.fillRect(p.x, p.y, p.w, p.h);
  });

  // Coins
  ctx.fillStyle = "#ffd700";
  coins.forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Gegner
  enemies.forEach(e => {
    ctx.drawImage(enemySprite, e.x, e.y, e.w, e.h);
  });

  // Spieler
  ctx.drawImage(sprite, player.x, player.y, player.w, player.h);

  // ⭐ HUD (für Handy größer)
  ctx.fillStyle = "#fff";
  ctx.font = "32px Arial"; // größer für Handy
  ctx.fillText("Score: " + score, 20, 40);

  if (gameOver) {
    ctx.fillStyle = "#fff";
    ctx.font = "32px Arial";
    ctx.fillText("Game Over – Tippen oder F5", 200, 200);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// ⭐ KEYBOARD + TOUCH STEUERUNG

// Tastatur
window.addEventListener("keydown", e => {
  if (!musicStarted) {
    music.play();
    musicStarted = true;
  }

  if ((e.code === "Space" || e.code === "ArrowUp") && player.jumpsLeft > 0 && !gameOver) {
    player.vy = player.jumpForce;
    player.jumpsLeft--;
    jumpSound.play();
  }
});

// Touch (einfach + doppelt tippen)
let lastTap = 0;

canvas.addEventListener("touchstart", () => {
  if (!musicStarted) {
    music.play();
    musicStarted = true;
  }

  const now = Date.now();

  if (now - lastTap < 250) {
    // ⭐ DOUBLE TAP
    if (player.jumpsLeft > 0 && !gameOver) {
      player.vy = player.jumpForce;
      player.jumpsLeft--;
      jumpSound.play();
    }
  } else {
    // ⭐ SINGLE TAP
    if (player.jumpsLeft > 0 && !gameOver) {
      player.vy = player.jumpForce;
      player.jumpsLeft--;
      jumpSound.play();
    }
  }

  lastTap = now;
});

loop();
