// 游戏常量
const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

// 游戏状态变量
let canvas;
let ctx;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let gameRunning = false;
let gameInterval;
let startTime;
let elapsedTime = 0;
let timerInterval;
let speed = INITIAL_SPEED;

// DOM元素
let scoreElement;
let timeElement;
let startBtn;
let pauseBtn;
let resetBtn;
let gameOverElement;
let finalScoreElement;
let finalTimeElement;
let playAgainBtn;

// 初始化游戏
function init() {
    // 获取DOM元素
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    scoreElement = document.getElementById('score');
    timeElement = document.getElementById('time');
    startBtn = document.getElementById('startBtn');
    pauseBtn = document.getElementById('pauseBtn');
    resetBtn = document.getElementById('resetBtn');
    gameOverElement = document.getElementById('gameOver');
    finalScoreElement = document.getElementById('finalScore');
    finalTimeElement = document.getElementById('finalTime');
    playAgainBtn = document.getElementById('playAgainBtn');

    // 添加事件监听器
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    resetBtn.addEventListener('click', resetGame);
    playAgainBtn.addEventListener('click', resetGame);

    // 键盘控制
    document.addEventListener('keydown', handleKeyPress);

    // 初始化贪吃蛇
    resetGame();
    
    // 绘制初始游戏画面
    draw();
}

// 重置游戏
function resetGame() {
    // 重置贪吃蛇位置和长度
    snake = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    
    // 重置方向
    direction = 'right';
    nextDirection = 'right';
    
    // 重置分数和时间
    score = 0;
    elapsedTime = 0;
    scoreElement.textContent = score;
    timeElement.textContent = '00:00';
    
    // 重置速度
    speed = INITIAL_SPEED;
    
    // 生成食物
    generateFood();
    
    // 停止之前的游戏循环
    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // 隐藏游戏结束画面
    gameOverElement.style.display = 'none';
    
    // 设置游戏状态
    gameRunning = false;
    
    // 绘制初始画面
    draw();
}

// 开始游戏
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        
        // 记录开始时间
        startTime = Date.now() - elapsedTime * 1000;
        
        // 启动计时器
        timerInterval = setInterval(updateTimer, 1000);
        
        // 启动游戏循环
        gameInterval = setInterval(gameLoop, speed);
    }
}

// 暂停/继续游戏
function togglePause() {
    if (gameRunning) {
        // 暂停游戏
        gameRunning = false;
        clearInterval(gameInterval);
        clearInterval(timerInterval);
        
        // 显示暂停文字
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
    } else if (snake.length > 0) {
        // 继续游戏
        startGame();
    }
}

// 游戏主循环
function gameLoop() {
    // 更新方向
    direction = nextDirection;
    
    // 移动贪吃蛇
    moveSnake();
    
    // 检查碰撞
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    // 检查是否吃到食物
    if (snake[0].x === food.x && snake[0].y === food.y) {
        eatFood();
    } else {
        // 如果没吃到食物，移除尾部
        snake.pop();
    }
    
    // 绘制游戏
    draw();
}

// 移动贪吃蛇
function moveSnake() {
    let head = {x: snake[0].x, y: snake[0].y};
    
    // 根据方向移动头部
    switch(direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 添加新头部
    snake.unshift(head);
}

// 检查碰撞
function checkCollision() {
    let head = snake[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= canvas.width / GRID_SIZE || 
        head.y < 0 || head.y >= canvas.height / GRID_SIZE) {
        return true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 生成食物
function generateFood() {
    let newFood;
    let overlapping;
    
    do {
        overlapping = false;
        newFood = {
            x: Math.floor(Math.random() * (canvas.width / GRID_SIZE)),
            y: Math.floor(Math.random() * (canvas.height / GRID_SIZE))
        };
        
        // 检查食物是否与贪吃蛇重叠
        for (let segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                overlapping = true;
                break;
            }
        }
    } while (overlapping);
    
    food = newFood;
}

// 吃到食物
function eatFood() {
    // 增加分数
    score += 10;
    scoreElement.textContent = score;
    
    // 生成新食物
    generateFood();
    
    // 随着分数增加，游戏速度加快
    if (score % 50 === 0 && speed > 50) {
        speed -= 10;
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, speed);
    }
}

// 更新计时器
function updateTimer() {
    elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    let minutes = Math.floor(elapsedTime / 60).toString().padStart(2, '0');
    let seconds = (elapsedTime % 60).toString().padStart(2, '0');
    timeElement.textContent = `${minutes}:${seconds}`;
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    clearInterval(gameInterval);
    clearInterval(timerInterval);
    
    // 显示游戏结束画面
    finalScoreElement.textContent = score;
    finalTimeElement.textContent = timeElement.textContent;
    gameOverElement.style.display = 'block';
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制贪吃蛇
    ctx.fillStyle = '#4CAF50';
    for (let i = 0; i < snake.length; i++) {
        if (i === 0) {
            // 绘制头部（绿色）
            ctx.fillStyle = '#4CAF50';
        } else {
            // 绘制身体（浅绿色）
            ctx.fillStyle = '#8BC34A';
        }
        ctx.fillRect(
            snake[i].x * GRID_SIZE,
            snake[i].y * GRID_SIZE,
            GRID_SIZE - 1,
            GRID_SIZE - 1
        );
    }
    
    // 绘制食物（红色）
    ctx.fillStyle = '#f44336';
    ctx.fillRect(
        food.x * GRID_SIZE,
        food.y * GRID_SIZE,
        GRID_SIZE - 1,
        GRID_SIZE - 1
    );
    
    // 如果游戏未开始，显示提示信息
    if (!gameRunning && snake.length > 0 && !gameOverElement.style.display) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('按开始按钮开始游戏', canvas.width / 2, canvas.height / 2);
        ctx.font = '18px Arial';
        ctx.fillText('使用方向键控制蛇的移动', canvas.width / 2, canvas.height / 2 + 30);
    }
}

// 处理键盘输入
function handleKeyPress(e) {
    // 防止页面滚动
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
    
    switch(e.key) {
        case 'ArrowUp':
            if (direction !== 'down') {
                nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
            if (direction !== 'up') {
                nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
            if (direction !== 'right') {
                nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
            if (direction !== 'left') {
                nextDirection = 'right';
            }
            break;
        case ' ': // 空格键暂停/继续
            togglePause();
            break;
        case 'Enter': // 回车键开始游戏
            if (!gameRunning && !gameOverElement.style.display) {
                startGame();
            }
            break;
    }
}

// 当页面加载完成后初始化游戏
window.addEventListener('load', init);