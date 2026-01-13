const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 20;
let snake;
let food;
let bonusFood = null;
let direction;
let score;
let foodCount;
let grow = 0;
let gameInterval = null;
let isPaused = false;
let isGameOver = false;

const speedSelect = document.getElementById("speedSelect");
const scoreDisplay = document.getElementById("scoreDisplay");

/* SCORE SAVE ONLY */
let savedScore = localStorage.getItem("snakeScore");
savedScore = savedScore ? parseInt(savedScore) : 0;

/* HIGH SCORE (TOP 5) */
let highScores = JSON.parse(localStorage.getItem("highScores")) || [];

/* INIT GAME */
function initGame() {
    snake = [{ x: 9 * box, y: 10 * box }];
    direction = "RIGHT";
    score = savedScore;
    foodCount = 0;
    grow = 0;
    bonusFood = null;
    isPaused = false;
    isGameOver = false;
    food = randomFood();
    updateScore();
}

/* RANDOM FOOD */
function randomFood() {
    return {
        x: Math.floor(Math.random() * (canvas.width / box)) * box,
        y: Math.floor(Math.random() * (canvas.height / box)) * box
    };
}

/* BONUS FOOD */
function createBonusFood() {
    bonusFood = {
        x: Math.floor(Math.random() * (canvas.width / box)) * box,
        y: Math.floor(Math.random() * (canvas.height / box)) * box
    };
}

/* DRAW LOOP */
function draw() {
    if (isPaused || isGameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#1b5e20" : "#4caf50";
        ctx.fillRect(part.x, part.y, box, box);
        ctx.strokeStyle = "#003300";
        ctx.strokeRect(part.x, part.y, box, box);
        if (index === 0) drawFace(part);
    });

    ctx.fillStyle = "red";
    ctx.fillRect(food.x, food.y, box, box);

    if (bonusFood) {
        ctx.fillStyle = "gold";
        ctx.fillRect(bonusFood.x, bonusFood.y, box, box);
    }

    moveSnake();
}

/* DRAW FACE */
function drawFace(head) {
    ctx.fillStyle = "white";
    let e1 = {}, e2 = {};

    if (direction === "RIGHT") { e1 = { x: head.x + 12, y: head.y + 6 }; e2 = { x: head.x + 12, y: head.y + 14 }; }
    if (direction === "LEFT") { e1 = { x: head.x + 6, y: head.y + 6 }; e2 = { x: head.x + 6, y: head.y + 14 }; }
    if (direction === "UP") { e1 = { x: head.x + 6, y: head.y + 6 }; e2 = { x: head.x + 14, y: head.y + 6 }; }
    if (direction === "DOWN") { e1 = { x: head.x + 6, y: head.y + 14 }; e2 = { x: head.x + 14, y: head.y + 14 }; }

    ctx.beginPath();
    ctx.arc(e1.x, e1.y, 2, 0, Math.PI * 2);
    ctx.arc(e2.x, e2.y, 2, 0, Math.PI * 2);
    ctx.fill();
}

/* MOVE SNAKE */
function moveSnake() {
    let headX = snake[0].x;
    let headY = snake[0].y;

    if (direction === "LEFT") headX -= box;
    if (direction === "RIGHT") headX += box;
    if (direction === "UP") headY -= box;
    if (direction === "DOWN") headY += box;

    if (
        headX < 0 || headY < 0 ||
        headX >= canvas.width || headY >= canvas.height ||
        collision({ x: headX, y: headY })
    ) {
        gameOver();
        return;
    }

    if (headX === food.x && headY === food.y) {
        score += 10;
        foodCount++;
        grow++;
        food = randomFood();

        if (foodCount % 4 === 0 || foodCount % 5 === 0) {
            createBonusFood();
        }
    }

    if (bonusFood && headX === bonusFood.x && headY === bonusFood.y) {
        score += 50;
        grow += 3;
        bonusFood = null;
    }

    snake.unshift({ x: headX, y: headY });

    if (grow > 0) grow--;
    else snake.pop();

    saveScore();
    updateScore();
}

/* COLLISION */
function collision(head) {
    return snake.some((part, i) => i !== 0 && part.x === head.x && part.y === head.y);
}

/* SCORE */
function saveScore() {
    localStorage.setItem("snakeScore", score);
}

function updateScore() {
    scoreDisplay.innerText = `Score: ${score}`;
}

/* KEYS */
document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
    if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
    if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
    if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";

    // Space bar for Play/Pause
    if (e.code === "Space") {
        togglePause();
    }
});

/* BUTTONS */
function startGame() {
    clearInterval(gameInterval);
    initGame();
    gameInterval = setInterval(draw, speedSelect.value);
}

function resetGame() {
    clearInterval(gameInterval);
    localStorage.removeItem("snakeScore");
    savedScore = 0;
    initGame();
    gameInterval = setInterval(draw, speedSelect.value);
}

/* PLAY / PAUSE FUNCTION */
function togglePause() {
    if (isGameOver) return;

    isPaused = !isPaused;

    if (isPaused) {
        clearInterval(gameInterval);
    } else {
        gameInterval = setInterval(draw, speedSelect.value);
    }
}

/* GAME OVER */
function gameOver() {
    clearInterval(gameInterval);
    isGameOver = true;

    const bestScore = highScores.length ? highScores[0].score : 0;

    if (score > bestScore) {
        alert("🎉 NEW HIGH SCORE!");
    }

    highScores.push({ score });
    highScores.sort((a, b) => b.score - a.score);
    highScores = highScores.slice(0, 5);
    localStorage.setItem("highScores", JSON.stringify(highScores));

    localStorage.setItem("snakeScore", 0);
    savedScore = 0;

    alert(`Game Over!\nScore: ${score}`);
}
