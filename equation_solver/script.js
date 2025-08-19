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

// Term management
let termCounter = 0;

function createTermHTML(side) {
    const termId = `term-${termCounter++}`;
    const term = document.createElement('div');
    term.className = 'term';
    term.id = termId;
    term.innerHTML = `
        <input type="number" class="coefficient" value="1" step="any" title="Enter the coefficient">
        <span class="variable">X</span>
        <select class="power" onchange="updateEquationDisplay()" title="Select the power of x">
            ${Array.from({length: 11}, (_, i) => `
                <option value="${i}">${i}</option>
            `).join('')}
        </select>
        <button onclick="removeTerm('${termId}')" class="term-remove" title="Remove this term">×</button>
    `;
    
    // Add event listeners to the new term
    const coefficient = term.querySelector('.coefficient');
    coefficient.addEventListener('input', updateEquationDisplay);
    
    return term;
}

function updatePowerDisplay(termId) {
    const term = document.getElementById(termId);
    const power = term.querySelector('.power').value;
    const powerDisplay = term.querySelector('.power-display');
    
    // Convert number to superscript
    if (power === '0') {
        powerDisplay.textContent = '';
    } else if (power === '1') {
        powerDisplay.textContent = '';
    } else {
        powerDisplay.textContent = power.split('').map(digit => 
            String.fromCharCode(8304 + parseInt(digit))).join('');
    }
    
    updateEquationDisplay();
}

function addTerm(side) {
    const terms = document.getElementById(`${side}Terms`);
    const term = createTermHTML(side);
    terms.appendChild(term);
    updateEquationDisplay();
}

function removeTerm(termId) {
    const term = document.getElementById(termId);
    term.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => {
        term.remove();
        updateEquationDisplay();
    }, 300);
}

function addTermEventListeners(termElement) {
    const coefficient = termElement.querySelector('.coefficient');
    const power = termElement.querySelector('.power');
    
    coefficient.addEventListener('input', updateEquationDisplay);
    power.addEventListener('change', updateEquationDisplay);
}

// Equation management
function getTerms(side) {
    const terms = document.getElementById(`${side}Terms`);
    const termElements = terms.getElementsByClassName('term');
    const coefficients = [];
    
    Array.from(termElements).forEach(term => {
        const coefficient = parseFloat(term.querySelector('.coefficient').value) || 0;
        const power = parseInt(term.querySelector('.power').value);
        coefficients[power] = (coefficients[power] || 0) + coefficient;
    });
    
    return coefficients;
}

function updateEquationDisplay() {
    const leftTerms = getTerms('left');
    const rightTerms = getTerms('right');
    let leftSide = '';
    let rightSide = '';
    
    // Left side
    let first = true;
    for (let power = leftTerms.length - 1; power >= 0; power--) {
        const coef = leftTerms[power];
        if (coef === undefined || coef === 0) continue;
        
        if (!first && coef > 0) leftSide += ' + ';
        else if (first && coef < 0) leftSide += '-';
        else if (!first && coef < 0) leftSide += ' - ';
        
        const absCoef = Math.abs(coef);
        if (absCoef !== 1 || power === 0) {
            leftSide += absCoef === Math.round(absCoef) ? 
                absCoef.toString() : 
                absCoef.toFixed(3);
        }
        
        if (power > 0) {
            leftSide += 'X';
            if (power > 1) {
                leftSide += power === 2 ? '²' : 
                          power === 3 ? '³' : 
                          power === 4 ? '⁴' : 
                          power === 5 ? '⁵' : 
                          power === 6 ? '⁶' : 
                          power === 7 ? '⁷' : 
                          power === 8 ? '⁸' : 
                          power === 9 ? '⁹' : 
                          power === 10 ? '¹⁰' : '';
            }
        }
        
        first = false;
    }
    if (first) leftSide = '0';
    
    // Right side
    first = true;
    for (let power = rightTerms.length - 1; power >= 0; power--) {
        const coef = rightTerms[power];
        if (coef === undefined || coef === 0) continue;
        
        if (!first && coef > 0) rightSide += ' + ';
        else if (first && coef < 0) rightSide += '-';
        else if (!first && coef < 0) rightSide += ' - ';
        
        const absCoef = Math.abs(coef);
        if (absCoef !== 1 || power === 0) {
            rightSide += absCoef === Math.round(absCoef) ? 
                absCoef.toString() : 
                absCoef.toFixed(3);
        }
        
        if (power > 0) {
            rightSide += 'X';
            if (power > 1) {
                rightSide += power === 2 ? '²' : 
                          power === 3 ? '³' : 
                          power === 4 ? '⁴' : 
                          power === 5 ? '⁵' : 
                          power === 6 ? '⁶' : 
                          power === 7 ? '⁷' : 
                          power === 8 ? '⁸' : 
                          power === 9 ? '⁹' : 
                          power === 10 ? '¹⁰' : '';
            }
        }
        
        first = false;
    }
    if (first) rightSide = '0';
    
    const equationDisplay = document.getElementById('equationDisplay');
    equationDisplay.textContent = `${leftSide}  =  ${rightSide}`;
    equationDisplay.style.color = 'var(--secondary)';
    equationDisplay.style.textShadow = '0 0 10px var(--secondary)';
    
    drawGraph();
}

// Graph functions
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

function drawGraph() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAxis();
    
    const leftTerms = getTerms('left');
    const rightTerms = getTerms('right');
    
    ctx.beginPath();
    ctx.strokeStyle = '#00ffdd';
    ctx.lineWidth = 2;
    
    const width = canvas.width / window.devicePixelRatio;
    
    for(let px = 0; px < width; px++) {
        const x = (px - offsetX) / scale;
        
        // Calculate left side
        let leftY = 0;
        leftTerms.forEach((coef, power) => {
            leftY += coef * Math.pow(x, power);
        });
        
        // Calculate right side
        let rightY = 0;
        rightTerms.forEach((coef, power) => {
            rightY += coef * Math.pow(x, power);
        });
        
        const y = leftY - rightY;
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

// Equation solving
function solveEquation() {
    const leftTerms = getTerms('left');
    const rightTerms = getTerms('right');
    
    // Move all terms to left side (subtract right from left)
    const equation = [];
    const maxLength = Math.max(leftTerms.length, rightTerms.length);
    for(let i = 0; i < maxLength; i++) {
        equation[i] = (leftTerms[i] || 0) - (rightTerms[i] || 0);
    }
    
    // Remove trailing zeros
    while(equation.length > 0 && equation[equation.length - 1] === 0) {
        equation.pop();
    }
    
    if(equation.length === 0) {
        showModal("The equation is satisfied for all x (identity)");
        return;
    }
    
    const degree = equation.length - 1;
    const solutions = document.getElementById('solutions');
    solutions.innerHTML = '';
    
    try {
        if(degree === 0) {
            if(Math.abs(equation[0]) < 1e-10) {
                solutions.innerHTML = '<div class="solution">All real numbers are solutions</div>';
            } else {
                solutions.innerHTML = '<div class="solution">No solution</div>';
            }
        } else if(degree === 1) {
            // Linear equation: ax + b = 0
            const x = -equation[0] / equation[1];
            solutions.innerHTML = `<div class="solution">x = ${x.toFixed(4)}</div>`;
        } else if(degree === 2) {
            // Quadratic equation: ax² + bx + c = 0
            const a = equation[2];
            const b = equation[1] || 0;
            const c = equation[0] || 0;
            const discriminant = b * b - 4 * a * c;
            
            if(discriminant > 0) {
                const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
                const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
                solutions.innerHTML = `
                    <div class="solution">x₁ = ${x1.toFixed(4)}</div>
                    <div class="solution">x₂ = ${x2.toFixed(4)}</div>
                `;
            } else if(discriminant === 0) {
                const x = -b / (2 * a);
                solutions.innerHTML = `<div class="solution">x = ${x.toFixed(4)}</div>`;
            } else {
                const realPart = -b / (2 * a);
                const imagPart = Math.sqrt(-discriminant) / (2 * a);
                solutions.innerHTML = `
                    <div class="solution">x₁ = ${realPart.toFixed(4)} + ${imagPart.toFixed(4)}i</div>
                    <div class="solution">x₂ = ${realPart.toFixed(4)} - ${imagPart.toFixed(4)}i</div>
                `;
            }
        } else {
            // For higher degree equations, use numerical methods
            // Find roots using a simple numerical method
            const roots = findRoots(equation);
            if(roots.length === 0) {
                solutions.innerHTML = '<div class="solution">No real solutions found</div>';
            } else {
                roots.forEach((root, index) => {
                    solutions.innerHTML += `
                        <div class="solution">x${index + 1} = ${root.toFixed(4)}</div>
                    `;
                });
            }
        }
    } catch(error) {
        showModal("Error solving equation: " + error.message);
    }
}

// Numerical root finding for higher degree polynomials
function findRoots(coeffs) {
    const roots = [];
    const degree = coeffs.length - 1;
    
    // Helper function to evaluate polynomial at x
    function evaluate(x) {
        let result = 0;
        for(let i = 0; i < coeffs.length; i++) {
            result += coeffs[i] * Math.pow(x, i);
        }
        return result;
    }
    
    // Use bisection method to find roots in intervals
    const intervals = [[-100, -10], [-10, -1], [-1, -0.1], [-0.1, 0.1], [0.1, 1], [1, 10], [10, 100]];
    
    for(const [a, b] of intervals) {
        const fa = evaluate(a);
        const fb = evaluate(b);
        
        if(fa * fb <= 0) {
            // Root exists in this interval
            let left = a;
            let right = b;
            let iterations = 0;
            
            while(iterations < 50 && Math.abs(right - left) > 1e-10) {
                const mid = (left + right) / 2;
                const fmid = evaluate(mid);
                
                if(Math.abs(fmid) < 1e-10) {
                    roots.push(mid);
                    break;
                }
                
                if(fmid * fa <= 0) {
                    right = mid;
                } else {
                    left = mid;
                }
                
                iterations++;
            }
            
            if(iterations < 50) {
                roots.push((left + right) / 2);
            }
        }
    }
    
    return [...new Set(roots.map(r => Math.round(r * 10000) / 10000))];
}

// Clear equation
function clearEquation() {
    document.getElementById('leftTerms').innerHTML = '';
    document.getElementById('rightTerms').innerHTML = '';
    document.getElementById('solutions').innerHTML = '-';
    document.getElementById('equationDisplay').textContent = '-';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAxis();
}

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

// Initialize with one term on each side
window.onload = () => {
    addTerm('left');
    addTerm('right');
    drawAxis();
};
