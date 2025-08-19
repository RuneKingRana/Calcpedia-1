let matrixA = [];
let matrixB = [];

function createMatrix(rows, cols, targetId) {
    const matrix = document.getElementById(targetId);
    matrix.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    matrix.innerHTML = '';
    
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.value = '0';
            input.dataset.row = i;
            input.dataset.col = j;
            input.style.animationDelay = `${(i * cols + j) * 0.05}s`;
            matrix.appendChild(input);
        }
    }
}

function createMatrixA() {
    const rows = parseInt(document.getElementById('rowsA').value);
    const cols = parseInt(document.getElementById('colsA').value);
    createMatrix(rows, cols, 'matrixA');
}

function createMatrixB() {
    const rows = parseInt(document.getElementById('rowsB').value);
    const cols = parseInt(document.getElementById('colsB').value);
    createMatrix(rows, cols, 'matrixB');
}

function getMatrixValues(matrixId) {
    const matrix = document.getElementById(matrixId);
    const inputs = matrix.getElementsByTagName('input');
    const rows = new Set();
    const cols = new Set();
    const values = [];

    Array.from(inputs).forEach(input => {
        rows.add(parseInt(input.dataset.row));
        cols.add(parseInt(input.dataset.col));
    });

    const numRows = rows.size;
    const numCols = cols.size;

    for (let i = 0; i < numRows; i++) {
        values[i] = [];
        for (let j = 0; j < numCols; j++) {
            const input = matrix.querySelector(`input[data-row="${i}"][data-col="${j}"]`);
            values[i][j] = parseFloat(input.value) || 0;
        }
    }

    return values;
}

function displayResult(result) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = '';
    resultDiv.style.gridTemplateColumns = `repeat(${result[0].length}, 1fr)`;

    for (let i = 0; i < result.length; i++) {
        for (let j = 0; j < result[i].length; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.value = parseFloat(result[i][j].toFixed(4));
            input.readOnly = true;
            input.style.animationDelay = `${(i * result[0].length + j) * 0.05}s`;
            resultDiv.appendChild(input);
        }
    }
}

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

function addMatrices() {
    try {
        const A = getMatrixValues('matrixA');
        const B = getMatrixValues('matrixB');
        const result = math.add(A, B);
        displayResult(result);
    } catch (error) {
        showModal('Matrices must have the same dimensions for addition!');
    }
}

function subtractMatrices() {
    try {
        const A = getMatrixValues('matrixA');
        const B = getMatrixValues('matrixB');
        const result = math.subtract(A, B);
        displayResult(result);
    } catch (error) {
        showModal('Matrices must have the same dimensions for subtraction!');
    }
}

function multiplyMatrices() {
    try {
        const A = getMatrixValues('matrixA');
        const B = getMatrixValues('matrixB');
        const result = math.multiply(A, B);
        displayResult(result);
    } catch (error) {
        showModal('Number of columns in Matrix A must equal number of rows in Matrix B!');
    }
}

function inverseMatrix(matrix) {
    try {
        const M = getMatrixValues(`matrix${matrix}`);
        const result = math.inv(M);
        displayResult(result);
    } catch (error) {
        showModal(`Matrix ${matrix} is not invertible or is not square!`);
    }
}

function transposeMatrix(matrix) {
    try {
        const M = getMatrixValues(`matrix${matrix}`);
        const result = math.transpose(M);
        displayResult(result);
    } catch (error) {
        showModal(`Cannot transpose Matrix ${matrix}!`);
    }
}

function determinant(matrix) {
    try {
        const M = getMatrixValues(`matrix${matrix}`);
        const det = math.det(M);
        displayResult([[det]]);
    } catch (error) {
        showModal(`Cannot calculate determinant of Matrix ${matrix}!`);
    }
}

// Initialize default matrices
window.onload = () => {
    createMatrixA();
    createMatrixB();
}
