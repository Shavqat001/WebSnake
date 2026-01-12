// Получаем элементы DOM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const startStopBtn = document.getElementById('startStopBtn');

// Настройки игры
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// Состояние игры
let snake = [
    { x: 10, y: 10 }
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop;

// Инициализация
highScoreElement.textContent = highScore;

// Генерация случайной еды
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Проверяем, что еда не появилась на змейке
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Отрисовка игры
function drawGame() {
    // Очистка canvas
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Отрисовка сетки
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Отрисовка змейки
    ctx.fillStyle = '#667eea';
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Голова змейки
            ctx.fillStyle = '#5568d3';
        } else {
            ctx.fillStyle = '#667eea';
        }
        ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
    });
    
    // Отрисовка еды
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        2 * Math.PI
    );
    ctx.fill();
}

// Движение змейки
function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Проверка столкновения со стенами
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Проверка столкновения с собой
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Проверка поедания еды
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
        
        // Обновление рекорда
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        snake.pop();
    }
}

// Изменение направления
function changeDirection(newDx, newDy) {
    // Работает только если игра запущена и не на паузе
    if (gamePaused) return;
    
    // Предотвращаем движение в противоположном направлении
    if (dx !== -newDx && dy !== -newDy) {
        dx = newDx;
        dy = newDy;
    }
}

// Управление с клавиатуры
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp':
            e.preventDefault();
            if (!gameRunning) {
                dx = 0;
                dy = -1;
                startGame();
            } else {
                changeDirection(0, -1);
            }
            break;
        case 'ArrowDown':
            e.preventDefault();
            if (!gameRunning) {
                dx = 0;
                dy = 1;
                startGame();
            } else {
                changeDirection(0, 1);
            }
            break;
        case 'ArrowLeft':
            e.preventDefault();
            if (!gameRunning) {
                dx = -1;
                dy = 0;
                startGame();
            } else {
                changeDirection(-1, 0);
            }
            break;
        case 'ArrowRight':
            e.preventDefault();
            if (!gameRunning) {
                dx = 1;
                dy = 0;
                startGame();
            } else {
                changeDirection(1, 0);
            }
            break;
        case ' ':
        case 'Space':
            e.preventDefault();
            togglePause();
            break;
    }
});

// Управление кнопками
document.getElementById('btnUp').addEventListener('click', () => {
    if (!gameRunning) {
        dx = 0;
        dy = -1;
        startGame();
    } else {
        changeDirection(0, -1);
    }
});
document.getElementById('btnDown').addEventListener('click', () => {
    if (!gameRunning) {
        dx = 0;
        dy = 1;
        startGame();
    } else {
        changeDirection(0, 1);
    }
});
document.getElementById('btnLeft').addEventListener('click', () => {
    if (!gameRunning) {
        dx = -1;
        dy = 0;
        startGame();
    } else {
        changeDirection(-1, 0);
    }
});
document.getElementById('btnRight').addEventListener('click', () => {
    if (!gameRunning) {
        dx = 1;
        dy = 0;
        startGame();
    } else {
        changeDirection(1, 0);
    }
});

// Запуск игры
function startGame() {
    if (gameRunning && !gamePaused) return;
    
    gameRunning = true;
    gamePaused = false;
    gameOverElement.classList.add('hidden');
    startStopBtn.textContent = 'Пауза';
    startStopBtn.classList.remove('paused');
    
    // Если игра уже была запущена, просто возобновляем
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    
    gameLoop = setInterval(() => {
        if (!gamePaused) {
            moveSnake();
            drawGame();
        }
    }, 150);
}

// Пауза/возобновление игры
function togglePause() {
    if (!gameRunning) {
        // Если игра не запущена, запускаем её
        if (dx === 0 && dy === 0) {
            // Если змейка не двигается, задаём начальное направление
            dx = 1;
            dy = 0;
        }
        startGame();
    } else {
        // Переключаем паузу
        gamePaused = !gamePaused;
        if (gamePaused) {
            startStopBtn.textContent = 'Продолжить';
            startStopBtn.classList.add('paused');
        } else {
            startStopBtn.textContent = 'Пауза';
            startStopBtn.classList.remove('paused');
        }
    }
}

// Конец игры
function gameOver() {
    gameRunning = false;
    gamePaused = false;
    clearInterval(gameLoop);
    gameLoop = null;
    startStopBtn.textContent = 'Старт';
    startStopBtn.classList.remove('paused');
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
}

// Обработчик кнопки старт/стоп
startStopBtn.addEventListener('click', togglePause);

// Перезапуск игры
restartBtn.addEventListener('click', () => {
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameRunning = false;
    gamePaused = false;
    if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
    }
    startStopBtn.textContent = 'Старт';
    startStopBtn.classList.remove('paused');
    generateFood();
    drawGame();
    gameOverElement.classList.add('hidden');
});

// Инициализация при загрузке
generateFood();
drawGame();
