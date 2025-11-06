// 游戏配置
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

// 游戏参数
const gridSize = 20; // 网格大小
const tileCount = canvas.width / gridSize; // 网格数量

let snake = [
    {x: 10, y: 10} // 蛇的初始位置
];
let food = {};
let dx = 0; // 蛇在x轴上的移动方向
let dy = 0; // 蛇在y轴上的移动方向
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameSpeed = 100; // 游戏速度（毫秒）

// 初始化游戏
function init() {
    highScoreElement.textContent = highScore;
    generateFood();
    drawGame();
}

// 生成食物
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // 确保食物不会生成在蛇身上
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    ctx.fillStyle = '#4CAF50';
    for (let segment of snake) {
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    }
    
    // 绘制蛇头（不同颜色）
    ctx.fillStyle = '#2E7D32';
    ctx.fillRect(snake[0].x * gridSize, snake[0].y * gridSize, gridSize - 2, gridSize - 2);
    
    // 绘制食物
    ctx.fillStyle = '#f44336';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

// 移动蛇
function moveSnake() {
    // 创建新的蛇头位置
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // 检查是否撞到自己
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    // 将新头部添加到蛇身
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        generateFood();
        
        // 移除自动加速功能，让用户通过滑块控制速度
    } else {
        // 如果没有吃到食物，移除蛇尾
        snake.pop();
    }
}

// 游戏主循环
function gameLoop() {
    if (!gameRunning || gamePaused) return;
    
    moveSnake();
    drawGame();
    
    setTimeout(gameLoop, gameSpeed);
}

// 开始游戏
function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    gamePaused = false;
    dx = 1; // 默认向右移动
    dy = 0;
    
    gameLoop();
}

// 暂停游戏
function pauseGame() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? '继续' : '暂停';
    
    if (!gamePaused) {
        gameLoop();
    }
}

// 重新开始游戏
function restartGame() {
    gameRunning = false;
    gamePaused = false;
    
    // 重置游戏状态
    snake = [{x: 10, y: 10}];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameSpeed = 100;
    pauseBtn.textContent = '暂停';
    
    generateFood();
    drawGame();
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    
    // 显示游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);
    
    ctx.font = '20px Arial';
    ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
    
    if (score === highScore && score > 0) {
        ctx.fillText('新纪录!', canvas.width / 2, canvas.height / 2 + 40);
    }
}

// 速度滑块控制
speedSlider.addEventListener('input', (e) => {
    gameSpeed = parseInt(e.target.value);
    speedValue.textContent = gameSpeed + 'ms';
    
    // 如果游戏正在运行，重新启动游戏循环以应用新速度
    if (gameRunning && !gamePaused) {
        clearInterval(gameLoop);
        gameLoop = setInterval(gameStep, gameSpeed);
    }
});

// 键盘控制
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) return;
    
    // 防止蛇向相反方向移动
    switch(e.key) {
        case 'ArrowUp':
            if (dy !== 1) {
                dx = 0;
                dy = -1;
            }
            break;
        case 'ArrowDown':
            if (dy !== -1) {
                dx = 0;
                dy = 1;
            }
            break;
        case 'ArrowLeft':
            if (dx !== 1) {
                dx = -1;
                dy = 0;
            }
            break;
        case 'ArrowRight':
            if (dx !== -1) {
                dx = 1;
                dy = 0;
            }
            break;
    }
});

// 按钮事件监听
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

// 初始化游戏
init();