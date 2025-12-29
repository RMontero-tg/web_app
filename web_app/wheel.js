// Конфигурация рулетки
const WHEEL_CONFIG = {
    segments: [
        { name: "Telegram Premium", color: "#FF6B6B" },
        { name: "100 Telegram Stars", color: "#4ECDC4" },
        { name: "Эксклюзивные стикеры", color: "#95E1D3" },
        { name: "500 Telegram Stars", color: "#F38181" },
        { name: "Telegram Premium 3m", color: "#FFD166" },
        { name: "Rare NFT Card", color: "#06D6A0" },
        { name: "Golden Telegram NFT", color: "#118AB2" },
        { name: "Коллекционное NFT", color: "#EF476F" }
    ],
    outerRadius: 140,
    innerRadius: 50,
    textRadius: 100,
    rotation: 0,
    spinDuration: 3000
};

let wheelCanvas, wheelCtx;
let isSpinning = false;

function initWheel() {
    wheelCanvas = document.getElementById('wheelCanvas');
    wheelCtx = wheelCanvas.getContext('2d');
    
    drawWheel();
}

function drawWheel() {
    const { segments, outerRadius, innerRadius } = WHEEL_CONFIG;
    const centerX = wheelCanvas.width / 2;
    const centerY = wheelCanvas.height / 2;
    
    // Очищаем canvas
    wheelCtx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);
    
    // Рисуем сегменты
    const angle = (2 * Math.PI) / segments.length;
    
    segments.forEach((segment, i) => {
        const startAngle = i * angle + WHEEL_CONFIG.rotation;
        const endAngle = (i + 1) * angle + WHEEL_CONFIG.rotation;
        
        // Рисуем сегмент
        wheelCtx.beginPath();
        wheelCtx.moveTo(centerX, centerY);
        wheelCtx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
        wheelCtx.closePath();
        
        wheelCtx.fillStyle = segment.color;
        wheelCtx.fill();
        wheelCtx.strokeStyle = '#FFFFFF';
        wheelCtx.lineWidth = 2;
        wheelCtx.stroke();
        
        // Рисуем текст
        wheelCtx.save();
        wheelCtx.translate(centerX, centerY);
        wheelCtx.rotate(startAngle + angle / 2);
        wheelCtx.textAlign = 'right';
        wheelCtx.fillStyle = '#FFFFFF';
        wheelCtx.font = 'bold 12px Arial';
        wheelCtx.fillText(segment.name, WHEEL_CONFIG.textRadius - 10, 4);
        wheelCtx.restore();
    });
    
    // Рисуем центр
    wheelCtx.beginPath();
    wheelCtx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
    wheelCtx.fillStyle = '#FFFFFF';
    wheelCtx.fill();
    wheelCtx.strokeStyle = '#667eea';
    wheelCtx.lineWidth = 4;
    wheelCtx.stroke();
}

function spinAnimation() {
    if (isSpinning) return -1;
    
    isSpinning = true;
    const spinButton = document.querySelector('.btn-spin');
    if (spinButton) spinButton.disabled = true;
    
    // Генерируем случайный угол (от 3 до 10 полных оборотов + сегмент)
    const segments = WHEEL_CONFIG.segments;
    const targetSegment = Math.floor(Math.random() * segments.length);
    const fullRotations = 3 + Math.floor(Math.random() * 7);
    const targetAngle = fullRotations * 2 * Math.PI + (targetSegment * (2 * Math.PI / segments.length));
    
    // Анимация
    const startRotation = WHEEL_CONFIG.rotation;
    const startTime = Date.now();
    
    function animate() {
        const now = Date.now();
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / WHEEL_CONFIG.spinDuration, 1);
        
        // Эффект ease-out
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        
        WHEEL_CONFIG.rotation = startRotation + (targetAngle * easeProgress);
        drawWheel();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            isSpinning = false;
            if (spinButton) spinButton.disabled = false;
            return targetSegment;
        }
    }
    
    requestAnimationFrame(animate);
    return targetSegment;
}

// Экспортируем функции для глобального доступа
window.initWheel = initWheel;
window.spinAnimation = spinAnimation;