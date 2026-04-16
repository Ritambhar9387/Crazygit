const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.querySelector('.score-display');

// Game constants
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 8;
const PADDLE_SPEED = 6;
const AI_SPEED = 4.5;
const BALL_SPEED = 5;

// Game state
let playerY = canvas.height / 2 - PADDLE_HEIGHT / 2;
let aiY = canvas.height / 2 - PADDLE_HEIGHT / 2;
let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
let ballSpeedX = BALL_SPEED;
let ballSpeedY = BALL_SPEED;
let playerScore = 0;
let aiScore = 0;

// Input handling
let mouseY = canvas.height / 2;
const keys = { ArrowUp: false, ArrowDown: false };

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') keys.ArrowUp = true;
    if (e.key === 'ArrowDown') keys.ArrowDown = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp') keys.ArrowUp = false;
    if (e.key === 'ArrowDown') keys.ArrowDown = false;
});

document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Update player paddle
function updatePlayer() {
    // Mouse control
    if (Math.abs(mouseY - (playerY + PADDLE_HEIGHT / 2)) > 5) {
        if (mouseY < playerY + PADDLE_HEIGHT / 2) {
            playerY -= PADDLE_SPEED;
        } else {
            playerY += PADDLE_SPEED;
        }
    }

    // Keyboard control
    if (keys.ArrowUp) playerY -= PADDLE_SPEED;
    if (keys.ArrowDown) playerY += PADDLE_SPEED;

    // Boundary collision
    playerY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, playerY));
}

// Update AI paddle
function updateAI() {
    const aiCenter = aiY + PADDLE_HEIGHT / 2;
    const ballCenter = ballY;
    const deadZone = 35;

    // Simple AI with dead zone
    if (aiCenter < ballCenter - deadZone) {
        aiY += AI_SPEED;
    } else if (aiCenter > ballCenter + deadZone) {
        aiY -= AI_SPEED;
    }

    // Boundary collision
    aiY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, aiY));
}

// Update ball position and collision
function updateBall() {
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Top and bottom wall collision
    if (ballY - BALL_SIZE < 0 || ballY + BALL_SIZE > canvas.height) {
        ballSpeedY = -ballSpeedY;
        ballY = Math.max(BALL_SIZE, Math.min(canvas.height - BALL_SIZE, ballY));
    }

    // Player paddle collision
    if (
        ballX - BALL_SIZE < 20 &&
        ballY > playerY &&
        ballY < playerY + PADDLE_HEIGHT &&
        ballSpeedX < 0
    ) {
        ballSpeedX = -ballSpeedX;
        ballX = 20 + BALL_SIZE;
        
        // Add spin
        const hitPos = (ballY - playerY) / PADDLE_HEIGHT - 0.5;
        ballSpeedY += hitPos * 4;
    }

    // AI paddle collision
    if (
        ballX + BALL_SIZE > canvas.width - 20 &&
        ballY > aiY &&
        ballY < aiY + PADDLE_HEIGHT &&
        ballSpeedX > 0
    ) {
        ballSpeedX = -ballSpeedX;
        ballX = canvas.width - 20 - BALL_SIZE;
        
        // Add spin
        const hitPos = (ballY - aiY) / PADDLE_HEIGHT - 0.5;
        ballSpeedY += hitPos * 4;
    }

    // Score detection
    if (ballX - BALL_SIZE < 0) {
        aiScore++;
        resetBall();
    } else if (ballX + BALL_SIZE > canvas.width) {
        playerScore++;
        resetBall();
    }

    // Update score display
    scoreDisplay.textContent = `Player: ${playerScore} - AI: ${aiScore}`;
}

// Reset ball to center
function resetBall() {
    ballX = canvas.width / 2;
    ballY = canvas.height / 2;
    ballSpeedX = (Math.random() > 0.5 ? 1 : -1) * BALL_SPEED;
    ballSpeedY = (Math.random() - 0.5) * 6;
}

// Drawing functions
function drawPaddle(x, y, isPlayer = true) {
    ctx.fillStyle = isPlayer ? '#00ff00' : '#ff00ff';
    ctx.fillRect(x, y, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, PADDLE_WIDTH, PADDLE_HEIGHT);
}

function drawBall() {
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(ballX, ballY, BALL_SIZE, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    drawCenterLine();

    // Update game state
    updatePlayer();
    updateAI();
    updateBall();

    // Draw game objects
    drawPaddle(10, playerY, true);
    drawPaddle(canvas.width - 20, aiY, false);
    drawBall();

    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();