// Initialize chart
let probabilityChart;
let currentMode = 'basic';

// Initialize the calculator
document.addEventListener('DOMContentLoaded', () => {
    initializeChart();
    setupEventListeners();
    updateFormula();
});

// Setup event listeners
function setupEventListeners() {
    // Mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });

    // Calculate button
    document.querySelector('.calculate-btn').addEventListener('click', calculateProbability);

    // Input validation
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('input', validateInput);
    });
}

// Switch between calculation modes
function switchMode(mode) {
    currentMode = mode;
    
    // Update active states
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    document.querySelectorAll('.calc-mode').forEach(calc => {
        calc.classList.toggle('active', calc.id === `${mode}-calc`);
    });

    updateFormula();
    resetVisualization();
}

// Calculate probability based on current mode
function calculateProbability() {
    let probability = 0;

    try {
        switch(currentMode) {
            case 'basic':
                probability = calculateBasicProbability();
                break;
            case 'conditional':
                probability = calculateConditionalProbability();
                break;
            case 'binomial':
                probability = calculateBinomialProbability();
                break;
            case 'bayes':
                probability = calculateBayesProbability();
                break;
        }

        // Update display
        document.getElementById('probability-result').textContent = (probability * 100).toFixed(2);
        
        // Update chart and interpretation
        updateVisualization(probability);
        updateInterpretation(probability);

    } catch (error) {
        showError(error.message);
    }
}

// Basic probability calculation
function calculateBasicProbability() {
    const favorable = parseFloat(document.getElementById('favorable').value);
    const total = parseFloat(document.getElementById('total').value);

    if (isNaN(favorable) || isNaN(total)) {
        throw new Error('Please enter valid numbers');
    }

    if (total <= 0) {
        throw new Error('Total outcomes must be greater than 0');
    }

    if (favorable < 0 || favorable > total) {
        throw new Error('Favorable outcomes must be between 0 and total outcomes');
    }

    return favorable / total;
}

// Conditional probability calculation
function calculateConditionalProbability() {
    const probA = parseFloat(document.getElementById('probA').value);
    const probBgivenA = parseFloat(document.getElementById('probBgivenA').value);

    if (isNaN(probA) || isNaN(probBgivenA)) {
        throw new Error('Please enter valid probabilities');
    }

    if (probA < 0 || probA > 1 || probBgivenA < 0 || probBgivenA > 1) {
        throw new Error('Probabilities must be between 0 and 1');
    }

    return probA * probBgivenA;
}

// Binomial probability calculation
function calculateBinomialProbability() {
    const n = parseInt(document.getElementById('trials').value);
    const p = parseFloat(document.getElementById('probability').value);
    const k = parseInt(document.getElementById('successes').value);

    if (isNaN(n) || isNaN(p) || isNaN(k)) {
        throw new Error('Please enter valid numbers');
    }

    if (p < 0 || p > 1) {
        throw new Error('Probability must be between 0 and 1');
    }

    if (k < 0 || k > n) {
        throw new Error('Successes must be between 0 and number of trials');
    }

    return (factorial(n) / (factorial(k) * factorial(n - k))) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// Bayes theorem calculation
function calculateBayesProbability() {
    const prior = parseFloat(document.getElementById('prior').value);
    const likelihood = parseFloat(document.getElementById('likelihood').value);
    const evidence = parseFloat(document.getElementById('evidence').value);

    if (isNaN(prior) || isNaN(likelihood) || isNaN(evidence)) {
        throw new Error('Please enter valid probabilities');
    }

    if (prior < 0 || prior > 1 || likelihood < 0 || likelihood > 1 || evidence < 0 || evidence > 1) {
        throw new Error('Probabilities must be between 0 and 1');
    }

    if (evidence === 0) {
        throw new Error('Evidence probability cannot be 0');
    }

    return (prior * likelihood) / evidence;
}

// Helper function for factorial calculation
function factorial(n) {
    if (n < 0) return undefined;
    if (n === 0) return 1;
    return n * factorial(n - 1);
}

// Initialize simple chart
function initializeChart() {
    const ctx = document.getElementById('probabilityChart').getContext('2d');
    
    probabilityChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Probability', 'Complement'],
            datasets: [{
                data: [0, 1],
                backgroundColor: [
                    '#00fff2',
                    '#1a1a3f'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: 'white',
                        font: { size: 12 }
                    }
                }
            },
            animation: false
        }
    });
}

// Update visualization with new probability
function updateVisualization(probability) {
    probabilityChart.data.datasets[0].data = [probability, 1 - probability];
    probabilityChart.update('none'); // Disable animations
}

// Reset visualization
function resetVisualization() {
    probabilityChart.data.datasets[0].data = [0, 1];
    probabilityChart.update('none');
    document.getElementById('probability-result').textContent = '0';
    document.getElementById('interpretation').textContent = 'Enter values to see the interpretation';
}

// Update formula display based on current mode
function updateFormula() {
    const formulaDisplay = document.getElementById('formula-display');
    
    switch(currentMode) {
        case 'basic':
            formulaDisplay.textContent = 'P(A) = n(A) / n(S)';
            break;
        case 'conditional':
            formulaDisplay.textContent = 'P(A∩B) = P(A) × P(B|A)';
            break;
        case 'binomial':
            formulaDisplay.textContent = 'P(X=k) = C(n,k) × p^k × (1-p)^(n-k)';
            break;
        case 'bayes':
            formulaDisplay.textContent = 'P(A|B) = P(A) × P(B|A) / P(B)';
            break;
    }
}

// Update interpretation based on probability
function updateInterpretation(probability) {
    const interpretationElement = document.getElementById('interpretation');
    const percentage = (probability * 100).toFixed(2);
    
    if (probability === 0) {
        interpretationElement.textContent = 'This event is impossible (0% chance of occurring)';
    } else if (probability === 1) {
        interpretationElement.textContent = 'This event is certain (100% chance of occurring)';
    } else if (probability < 0.25) {
        interpretationElement.textContent = `This event is unlikely (${percentage}% chance of occurring)`;
    } else if (probability < 0.75) {
        interpretationElement.textContent = `This event has a moderate chance (${percentage}% chance of occurring)`;
    } else {
        interpretationElement.textContent = `This event is likely (${percentage}% chance of occurring)`;
    }
}

// Input validation
function validateInput(event) {
    const input = event.target;
    const value = parseFloat(input.value);
    
    if (input.hasAttribute('max') && value > parseFloat(input.max)) {
        input.value = input.max;
    }
    if (input.hasAttribute('min') && value < parseFloat(input.min)) {
        input.value = input.min;
    }
}

// Error display
function showError(message) {
    const resultElement = document.getElementById('probability-result');
    resultElement.textContent = 'Error';
    resultElement.style.color = 'var(--error)';
    document.getElementById('interpretation').textContent = message;
    
    setTimeout(() => {
        resultElement.style.color = 'var(--secondary)';
        resultElement.textContent = '0';
    }, 3000);
}
