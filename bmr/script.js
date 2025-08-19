// DOM Elements
const ageInput = document.getElementById('age');
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const activitySelect = document.getElementById('activity');
const genderBtns = document.querySelectorAll('.gender-btn');
const bmrDisplay = document.getElementById('bmr');
const weightLossDisplay = document.getElementById('weightLoss');
const maintenanceDisplay = document.getElementById('maintenance');
const weightGainDisplay = document.getElementById('weightGain');
const proteinDisplay = document.getElementById('protein');
const carbsDisplay = document.getElementById('carbs');
const fatsDisplay = document.getElementById('fats');

// State
let currentGender = 'male';

// Event Listeners for gender buttons
genderBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        genderBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentGender = btn.dataset.gender;
        calculate();
    });
});

// Event listeners for inputs
[ageInput, heightInput, weightInput, activitySelect].forEach(input => {
    ['input', 'change'].forEach(event => {
        input.addEventListener(event, calculate);
    });
});

// Age slider display update
function updateAgeDisplay() {
    const value = ageInput.value;
    const display = ageInput.parentElement.querySelector('.value-display');
    const percent = (value - ageInput.min) / (ageInput.max - ageInput.min);
    display.textContent = value;
    display.style.left = `${percent * 100}%`;
}

ageInput.addEventListener('input', updateAgeDisplay);

function calculate() {
    // Get input values
    const age = parseFloat(ageInput.value) || 0;
    const height = parseFloat(heightInput.value) || 0;
    const weight = parseFloat(weightInput.value) || 0;
    const activity = parseFloat(activitySelect.value) || 1.2;

    // Calculate BMR using Harris-Benedict Formula
    let bmr = 0;
    if (currentGender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    // Calculate TDEE and other values
    const tdee = bmr * activity;
    const roundedBmr = Math.round(bmr);
    const roundedTdee = Math.round(tdee);
    const weightLoss = Math.max(0, roundedTdee - 500);
    const weightGain = roundedTdee + 500;

    // Update displays
    bmrDisplay.textContent = roundedBmr;
    weightLossDisplay.textContent = weightLoss;
    maintenanceDisplay.textContent = roundedTdee;
    weightGainDisplay.textContent = weightGain;

    // Calculate and update macros
    const protein = Math.max(0, Math.round(weight * 2.2));
    const fats = Math.max(0, Math.round((tdee * 0.25) / 9));
    const carbs = Math.max(0, Math.round((tdee - (protein * 4) - (fats * 9)) / 4));

    proteinDisplay.textContent = `${protein}g`;
    carbsDisplay.textContent = `${carbs}g`;
    fatsDisplay.textContent = `${fats}g`;

    // Update chart
    if (window.weeklyChart) {
        weeklyChart.data.datasets[0].data = Array(7).fill(roundedTdee);
        weeklyChart.update();
    }
}

// Initialize Chart
const ctx = document.getElementById('weeklyChart').getContext('2d');
const weeklyChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
            label: 'Daily Calories',
            data: Array(7).fill(0),
            borderColor: '#00fff2',
            backgroundColor: 'rgba(0, 255, 242, 0.1)',
            tension: 0.4
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                }
            },
            x: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                }
            }
        }
    }
});

// Set initial values and calculate
window.addEventListener('DOMContentLoaded', () => {
    // Set default values
    ageInput.value = '21';
    heightInput.value = '167';
    weightInput.value = '52';
    
    // Update age display
    updateAgeDisplay();
    
    // Calculate initial values
    calculate();
});
