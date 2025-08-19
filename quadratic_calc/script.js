// Canvas setup
const canvas = document.getElementById('graphCanvas');
const ctx = canvas.getContext('2d');
let scale = 40; // pixels per unit
let offsetX = canvas.width / 2;
let offsetY = canvas.height / 2;

// Resize canvas for better resolution
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    offsetX = canvas.width / (2 * window.devicePixelRatio);
    offsetY = canvas.height / (2 * window.devicePixelRatio);
    drawGraph();
}

window.addEventListener('load', resizeCanvas);
window.addEventListener('resize', resizeCanvas);

// Zoom controls
function zoomIn() {
    scale *= 1.2;
    drawGraph();
}

function zoomOut() {
    scale /= 1.2;
    drawGraph();
}

function resetZoom() {
    scale = 40;
    drawGraph();
}

// Graph drawing functions
function drawAxis() {
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    
    // X-axis
    ctx.moveTo(0, offsetY);
    ctx.lineTo(canvas.width / window.devicePixelRatio, offsetY);
    
    // Y-axis
    ctx.moveTo(offsetX, 0);
    ctx.lineTo(offsetX, canvas.height / window.devicePixelRatio);
    
    ctx.stroke();

    // Draw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    for(let i = -20; i <= 20; i++) {
        if(i === 0) continue;
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(offsetX + i * scale, 0);
        ctx.lineTo(offsetX + i * scale, canvas.height / window.devicePixelRatio);
        ctx.stroke();
        
        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, offsetY + i * scale);
        ctx.lineTo(canvas.width / window.devicePixelRatio, offsetY + i * scale);
        ctx.stroke();
    }
}

function drawParabola(a, b, c) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAxis();
    
    if(a === 0) {
        showModal("'a' coefficient cannot be zero in a quadratic equation!");
        return;
    }

    ctx.beginPath();
    ctx.strokeStyle = '#00ffdd';
    ctx.lineWidth = 2;
    
    const width = canvas.width / window.devicePixelRatio;
    const start = (-offsetX) / scale;
    const end = (width - offsetX) / scale;
    
    for(let px = 0; px < width; px++) {
        const x = (px - offsetX) / scale;
        const y = a * x * x + b * x + c;
        const py = offsetY - y * scale;
        
        if(px === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }
    
    ctx.stroke();

    // Add glow effect
    ctx.shadowColor = '#00ffdd';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
}

// Equation solving functions
function calculateDiscriminant(a, b, c) {
    return b * b - 4 * a * c;
}

function solveEquation() {
    const a = parseFloat(document.getElementById('a').value);
    const b = parseFloat(document.getElementById('b').value);
    const c = parseFloat(document.getElementById('c').value);

    if(isNaN(a) || isNaN(b) || isNaN(c)) {
        showModal("Please enter valid numbers for all coefficients!");
        return;
    }

    if(a === 0) {
        showModal("'a' coefficient cannot be zero in a quadratic equation!");
        return;
    }

    const discriminant = calculateDiscriminant(a, b, c);
    document.getElementById('discriminant').textContent = discriminant.toFixed(4);

    // Calculate roots
    if(discriminant > 0) {
        const root1 = (-b + Math.sqrt(discriminant)) / (2 * a);
        const root2 = (-b - Math.sqrt(discriminant)) / (2 * a);
        document.getElementById('root1').textContent = `x₁ = ${root1.toFixed(4)}`;
        document.getElementById('root2').textContent = `x₂ = ${root2.toFixed(4)}`;
    } else if(discriminant === 0) {
        const root = -b / (2 * a);
        document.getElementById('root1').textContent = `x = ${root.toFixed(4)}`;
        document.getElementById('root2').textContent = `x = ${root.toFixed(4)}`;
    } else {
        const realPart = (-b / (2 * a)).toFixed(4);
        const imagPart = (Math.sqrt(-discriminant) / (2 * a)).toFixed(4);
        document.getElementById('root1').textContent = `x₁ = ${realPart} + ${imagPart}i`;
        document.getElementById('root2').textContent = `x₂ = ${realPart} - ${imagPart}i`;
    }

    // Calculate vertex
    const vertexX = -b / (2 * a);
    const vertexY = a * vertexX * vertexX + b * vertexX + c;
    document.getElementById('vertex').textContent = 
        `(${vertexX.toFixed(4)}, ${vertexY.toFixed(4)})`;

    // Draw the parabola
    drawParabola(a, b, c);

    // Add animation to results
    const cards = document.querySelectorAll('.result-card');
    cards.forEach((card, index) => {
        card.style.animation = 'none';
        card.offsetHeight; // Trigger reflow
        card.style.animation = `slideUp 0.5s ease ${index * 0.1}s`;
    });
}

function clearInputs() {
    document.getElementById('a').value = '1';
    document.getElementById('b').value = '0';
    document.getElementById('c').value = '0';
    document.getElementById('discriminant').textContent = '-';
    document.getElementById('root1').textContent = 'x₁ = -';
    document.getElementById('root2').textContent = 'x₂ = -';
    document.getElementById('vertex').textContent = '(-,-)';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAxis();
}

// Modal functions
function showModal(message) {
    const modal = document.getElementById('modal');
    const modalMessage = document.getElementById('modal-message');
    modalMessage.textContent = message;
    modal.classList.add('show');
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('show');
}

// Initialize the graph
window.onload = () => {
    drawAxis();
    solveEquation(); // Draw initial parabola
};
