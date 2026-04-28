// 游戏配置
const GAME_CONFIG = {
    totalTime: 30, // 总游戏时间（秒）
    moleShowTime: 1500, // 地鼠单次露头时长（毫秒）
    minInterval: 500, // 地鼠出现最小间隔（毫秒）
    maxInterval: 1500, // 地鼠出现最大间隔（毫秒）
    scorePerHit: 10, // 每次击中得分
    gridRows: 3, // 网格行数
    gridCols: 3, // 网格列数
};

// 游戏状态
let gameState = {
    score: 0,
    timeLeft: GAME_CONFIG.totalTime,
    isPlaying: false,
    currentMole: null,
    moleTimeout: null,
    gameInterval: null,
    timerInterval: null,
};

// DOM 元素
const elements = {
    gameBoard: document.getElementById('gameBoard'),
    scoreDisplay: document.getElementById('score'),
    timeDisplay: document.getElementById('time'),
    startBtn: document.getElementById('startBtn'),
    restartBtn: document.getElementById('restartBtn'),
    gameOverlay: document.getElementById('gameOverlay'),
    finalScore: document.getElementById('finalScore'),
    playAgainBtn: document.getElementById('playAgainBtn'),
};

// 初始化游戏
function initGame() {
    createGameBoard();
    setupEventListeners();
    
    // 确保游戏遮罩层初始隐藏
    elements.gameOverlay.classList.remove('show');
    
    // 确保重新开始按钮初始禁用
    elements.restartBtn.disabled = true;
    
    // 初始化显示
    updateScoreDisplay();
    updateTimeDisplay();
}

// 创建游戏板
function createGameBoard() {
    elements.gameBoard.innerHTML = '';
    
    for (let row = 0; row < GAME_CONFIG.gridRows; row++) {
        for (let col = 0; col < GAME_CONFIG.gridCols; col++) {
            const hole = createHole(row, col);
            elements.gameBoard.appendChild(hole);
        }
    }
}

// 创建洞穴
function createHole(row, col) {
    const hole = document.createElement('div');
    hole.className = 'hole';
    hole.dataset.row = row;
    hole.dataset.col = col;
    
    const holeInner = document.createElement('div');
    holeInner.className = 'hole-inner';
    
    const mole = createMole();
    
    hole.appendChild(holeInner);
    hole.appendChild(mole);
    
    // 点击洞穴事件
    hole.addEventListener('click', (e) => {
        handleHoleClick(hole, e);
    });
    
    return hole;
}

// 创建地鼠
function createMole() {
    const mole = document.createElement('div');
    mole.className = 'mole';
    
    // 地鼠头部
    const moleHead = document.createElement('div');
    moleHead.className = 'mole-head';
    
    // 耳朵
    const leftEar = document.createElement('div');
    leftEar.className = 'mole-ear left';
    const leftEarInner = document.createElement('div');
    leftEarInner.className = 'mole-ear-inner';
    leftEar.appendChild(leftEarInner);
    
    const rightEar = document.createElement('div');
    rightEar.className = 'mole-ear right';
    const rightEarInner = document.createElement('div');
    rightEarInner.className = 'mole-ear-inner';
    rightEar.appendChild(rightEarInner);
    
    // 眼睛
    const eyes = document.createElement('div');
    eyes.className = 'mole-eyes';
    
    const leftEye = document.createElement('div');
    leftEye.className = 'mole-eye';
    const leftPupil = document.createElement('div');
    leftPupil.className = 'mole-eye-pupil';
    leftEye.appendChild(leftPupil);
    
    const rightEye = document.createElement('div');
    rightEye.className = 'mole-eye';
    const rightPupil = document.createElement('div');
    rightPupil.className = 'mole-eye-pupil';
    rightEye.appendChild(rightPupil);
    
    eyes.appendChild(leftEye);
    eyes.appendChild(rightEye);
    
    // 鼻子
    const nose = document.createElement('div');
    nose.className = 'mole-nose';
    
    // 胡须
    const whiskers = document.createElement('div');
    whiskers.className = 'mole-whiskers';
    
    const leftWhiskers = document.createElement('div');
    leftWhiskers.className = 'whisker-group left';
    for (let i = 0; i < 3; i++) {
        const whisker = document.createElement('div');
        whisker.className = 'whisker left';
        leftWhiskers.appendChild(whisker);
    }
    
    const rightWhiskers = document.createElement('div');
    rightWhiskers.className = 'whisker-group right';
    for (let i = 0; i < 3; i++) {
        const whisker = document.createElement('div');
        whisker.className = 'whisker right';
        rightWhiskers.appendChild(whisker);
    }
    
    whiskers.appendChild(leftWhiskers);
    whiskers.appendChild(rightWhiskers);
    
    // 嘴巴
    const mouth = document.createElement('div');
    mouth.className = 'mole-mouth';
    
    // 组装地鼠头部
    moleHead.appendChild(leftEar);
    moleHead.appendChild(rightEar);
    moleHead.appendChild(eyes);
    moleHead.appendChild(nose);
    moleHead.appendChild(whiskers);
    moleHead.appendChild(mouth);
    
    mole.appendChild(moleHead);
    
    return mole;
}

// 设置事件监听器
function setupEventListeners() {
    elements.startBtn.addEventListener('click', startGame);
    elements.restartBtn.addEventListener('click', restartGame);
    elements.playAgainBtn.addEventListener('click', restartGame);
}

// 开始游戏
function startGame() {
    if (gameState.isPlaying) return;
    
    resetGameState();
    gameState.isPlaying = true;
    
    elements.startBtn.disabled = true;
    elements.restartBtn.disabled = false;
    elements.gameOverlay.classList.remove('show');
    
    // 开始计时器
    startTimer();
    
    // 开始生成地鼠
    spawnMole();
}

// 重置游戏状态
function resetGameState() {
    gameState.score = 0;
    gameState.timeLeft = GAME_CONFIG.totalTime;
    gameState.isPlaying = false;
    gameState.currentMole = null;
    
    // 清除所有定时器
    if (gameState.moleTimeout) {
        clearTimeout(gameState.moleTimeout);
        gameState.moleTimeout = null;
    }
    
    if (gameState.gameInterval) {
        clearTimeout(gameState.gameInterval);
        gameState.gameInterval = null;
    }
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
    
    // 隐藏所有地鼠
    hideAllMoles();
    
    // 更新显示
    updateScoreDisplay();
    updateTimeDisplay();
}

// 重新开始游戏
function restartGame() {
    resetGameState();
    startGame();
}

// 开始计时器
function startTimer() {
    updateTimeDisplay();
    
    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft--;
        updateTimeDisplay();
        
        if (gameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// 生成地鼠
function spawnMole() {
    if (!gameState.isPlaying) return;
    
    // 隐藏当前地鼠
    hideCurrentMole();
    
    // 随机选择一个洞穴
    const holes = document.querySelectorAll('.hole');
    const randomIndex = Math.floor(Math.random() * holes.length);
    const selectedHole = holes[randomIndex];
    
    // 显示地鼠
    showMole(selectedHole);
    
    // 设置地鼠隐藏定时器
    gameState.moleTimeout = setTimeout(() => {
        hideCurrentMole();
        scheduleNextMole();
    }, GAME_CONFIG.moleShowTime);
}

// 安排下一个地鼠
function scheduleNextMole() {
    if (!gameState.isPlaying) return;
    
    const interval = Math.random() * (GAME_CONFIG.maxInterval - GAME_CONFIG.minInterval) + GAME_CONFIG.minInterval;
    
    gameState.gameInterval = setTimeout(() => {
        spawnMole();
    }, interval);
}

// 显示地鼠
function showMole(hole) {
    const mole = hole.querySelector('.mole');
    if (mole) {
        mole.classList.add('show');
        gameState.currentMole = hole;
    }
}

// 隐藏当前地鼠
function hideCurrentMole() {
    if (gameState.currentMole) {
        const mole = gameState.currentMole.querySelector('.mole');
        if (mole) {
            mole.classList.remove('show');
        }
        gameState.currentMole = null;
    }
}

// 隐藏所有地鼠
function hideAllMoles() {
    const moles = document.querySelectorAll('.mole');
    moles.forEach(mole => {
        mole.classList.remove('show');
        mole.classList.remove('hit');
    });
}

// 处理洞穴点击
function handleHoleClick(hole, event) {
    if (!gameState.isPlaying) return;
    
    const mole = hole.querySelector('.mole');
    const isMoleVisible = mole && mole.classList.contains('show');
    
    if (isMoleVisible) {
        // 击中地鼠
        hitMole(hole, mole, event);
    }
    // 误打空洞口不扣分、无奖励
}

// 击中地鼠
function hitMole(hole, mole, event) {
    // 立即移除 show 类，防止多次点击得分
    mole.classList.remove('show');
    
    // 增加分数
    gameState.score += GAME_CONFIG.scorePerHit;
    updateScoreDisplay();
    
    // 添加击中动画
    mole.classList.add('hit');
    
    // 添加击中特效
    createHitEffect(hole, event);
    
    // 显示得分弹出
    createScorePopup(hole, event);
    
    // 震动效果
    elements.gameBoard.classList.add('shake');
    setTimeout(() => {
        elements.gameBoard.classList.remove('shake');
    }, 300);
    
    // 移除 hit 类
    setTimeout(() => {
        mole.classList.remove('hit');
    }, 300);
    
    // 清除当前地鼠定时器
    if (gameState.moleTimeout) {
        clearTimeout(gameState.moleTimeout);
        gameState.moleTimeout = null;
    }
    
    gameState.currentMole = null;
    
    // 安排下一个地鼠
    scheduleNextMole();
}

// 创建击中特效
function createHitEffect(hole, event) {
    const hitEffect = document.createElement('div');
    hitEffect.className = 'hit-effect';
    hitEffect.textContent = '💥';
    
    hole.appendChild(hitEffect);
    
    setTimeout(() => {
        hitEffect.remove();
    }, 500);
}

// 创建得分弹出
function createScorePopup(hole, event) {
    const scorePopup = document.createElement('div');
    scorePopup.className = 'mole-score-popup';
    scorePopup.textContent = `+${GAME_CONFIG.scorePerHit}`;
    
    // 获取点击位置
    const rect = hole.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    scorePopup.style.left = `${x}px`;
    scorePopup.style.top = `${y}px`;
    
    hole.appendChild(scorePopup);
    
    setTimeout(() => {
        scorePopup.remove();
    }, 800);
}

// 结束游戏
function endGame() {
    gameState.isPlaying = false;
    
    // 清除所有定时器
    if (gameState.moleTimeout) {
        clearTimeout(gameState.moleTimeout);
        gameState.moleTimeout = null;
    }
    
    if (gameState.gameInterval) {
        clearTimeout(gameState.gameInterval);
        gameState.gameInterval = null;
    }
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
    
    // 隐藏所有地鼠
    hideAllMoles();
    
    // 更新按钮状态
    elements.startBtn.disabled = false;
    elements.restartBtn.disabled = true;
    
    // 显示游戏结束界面
    elements.finalScore.textContent = gameState.score;
    elements.gameOverlay.classList.add('show');
}

// 更新分数显示
function updateScoreDisplay() {
    elements.scoreDisplay.textContent = gameState.score;
}

// 更新时间显示
function updateTimeDisplay() {
    elements.timeDisplay.textContent = gameState.timeLeft;
    
    // 时间少于10秒时变色警告
    if (gameState.timeLeft <= 10) {
        elements.timeDisplay.style.color = '#FF0000';
    } else {
        elements.timeDisplay.style.color = '#FF6347';
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initGame);
