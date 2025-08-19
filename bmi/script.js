document.addEventListener('DOMContentLoaded', () => {
    const heightInput = document.getElementById('height');
    const weightInput = document.getElementById('weight');
    const heightUnit = document.getElementById('height-unit');
    const weightUnit = document.getElementById('weight-unit');
    const calculateBtn = document.getElementById('calculate');
    const bmiNumber = document.getElementById('bmi-number');
    const categoryValue = document.getElementById('category-value');
    const result = document.getElementById('result');
    const scaleMarkers = document.querySelectorAll('.scale-marker');

    calculateBtn.addEventListener('click', calculateBMI);
    heightInput.addEventListener('keypress', handleEnter);
    weightInput.addEventListener('keypress', handleEnter);

    function handleEnter(e) {
        if (e.key === 'Enter') {
            calculateBMI();
        }
    }

    function convertHeight(height, unit) {
        switch(unit) {
            case 'cm':
                return height / 100; // Convert to meters
            case 'inch':
                return height * 0.0254; // Convert to meters
            case 'foot':
                return height * 0.3048; // Convert to meters
            default:
                return height / 100;
        }
    }

    function convertWeight(weight, unit) {
        switch(unit) {
            case 'kg':
                return weight;
            case 'pound':
                return weight * 0.453592; // Convert to kg
            default:
                return weight;
        }
    }

    function calculateBMI() {
        const height = parseFloat(heightInput.value);
        const weight = parseFloat(weightInput.value);

        if (!height || !weight || height <= 0 || weight <= 0) {
            alert('Please enter valid height and weight values');
            return;
        }

        const heightInMeters = convertHeight(height, heightUnit.value);
        const weightInKg = convertWeight(weight, weightUnit.value);
        
        const bmi = weightInKg / (heightInMeters * heightInMeters);
        const roundedBMI = bmi.toFixed(2);

        displayResult(roundedBMI);
    }

    function displayResult(bmi) {
        let category;
        let activeMarker;
        let colorClass;

        if (bmi < 18.5) {
            category = 'Underweight';
            activeMarker = 0;
            colorClass = 'bmi-underweight';
        } else if (bmi < 25) {
            category = 'Normal';
            activeMarker = 1;
            colorClass = 'bmi-normal';
        } else if (bmi < 30) {
            category = 'Overweight';
            activeMarker = 2;
            colorClass = 'bmi-overweight';
        } else {
            category = 'Obese';
            activeMarker = 3;
            colorClass = 'bmi-obese';
        }

        result.classList.add('show');
        
        // Remove previous color classes
        bmiNumber.classList.remove('bmi-underweight', 'bmi-normal', 'bmi-overweight', 'bmi-obese');
        categoryValue.classList.remove('bmi-underweight', 'bmi-normal', 'bmi-overweight', 'bmi-obese');
        
        // Add new color class
        bmiNumber.classList.add(colorClass);
        categoryValue.classList.add(colorClass);
        
        bmiNumber.textContent = bmi;
        categoryValue.textContent = category;

        scaleMarkers.forEach(marker => marker.classList.remove('active'));
        scaleMarkers[activeMarker].classList.add('active');

        bmiNumber.style.animation = 'pulse 0.5s ease';
        setTimeout(() => {
            bmiNumber.style.animation = '';
        }, 500);
    }
});
