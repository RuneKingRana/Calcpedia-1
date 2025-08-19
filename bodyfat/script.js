document.addEventListener('DOMContentLoaded', () => {
    const genderBtns = document.querySelectorAll('.gender-btn');
    const heightInput = document.getElementById('height');
    const neckInput = document.getElementById('neck');
    const waistInput = document.getElementById('waist');
    const hipInput = document.getElementById('hip');
    const hipField = document.querySelector('.hip-field');
    const heightUnit = document.getElementById('height-unit');
    const neckUnit = document.getElementById('neck-unit');
    const waistUnit = document.getElementById('waist-unit');
    const hipUnit = document.getElementById('hip-unit');
    const calculateBtn = document.getElementById('calculate');
    const fatNumber = document.getElementById('fat-number');
    const categoryValue = document.getElementById('category-value');
    const result = document.getElementById('result');
    const scaleMarkers = document.querySelectorAll('.scale-marker');

    let currentGender = 'male';

    // Gender selection
    genderBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            genderBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentGender = btn.dataset.gender;
            hipField.style.display = currentGender === 'female' ? 'block' : 'none';
        });
    });

    calculateBtn.addEventListener('click', calculateBodyFat);

    function convertToInches(value, unit) {
        return unit === 'cm' ? value / 2.54 : value;
    }

    function calculateBodyFat() {
        // Convert all measurements to inches
        const height = convertToInches(parseFloat(heightInput.value), heightUnit.value);
        const neck = convertToInches(parseFloat(neckInput.value), neckUnit.value);
        const waist = convertToInches(parseFloat(waistInput.value), waistUnit.value);
        const hip = currentGender === 'female' ? 
            convertToInches(parseFloat(hipInput.value), hipUnit.value) : 0;

        if (!validateInputs(height, neck, waist, hip)) {
            alert('Please enter valid measurements');
            return;
        }

        let bodyFat;
        if (currentGender === 'male') {
            bodyFat = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(height) + 36.76;
        } else {
            bodyFat = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(height) - 78.387;
        }

        const roundedFat = Math.max(0, Math.min(bodyFat, 100)).toFixed(1);
        displayResult(roundedFat);
    }

    function validateInputs(height, neck, waist, hip) {
        if (!height || !neck || !waist || height <= 0 || neck <= 0 || waist <= 0) {
            return false;
        }
        if (currentGender === 'female' && (!hip || hip <= 0)) {
            return false;
        }
        return true;
    }

    function getCategory(bodyFat) {
        bodyFat = parseFloat(bodyFat);
        if (currentGender === 'male') {
            if (bodyFat >= 2 && bodyFat <= 5) return { category: 'Essential', index: 0 };
            if (bodyFat >= 6 && bodyFat <= 13) return { category: 'Athlete', index: 1 };
            if (bodyFat >= 14 && bodyFat <= 17) return { category: 'Fitness', index: 2 };
            if (bodyFat >= 18 && bodyFat <= 24) return { category: 'Average', index: 3 };
            return { category: 'Obese', index: 4 };
        } else {
            if (bodyFat >= 10 && bodyFat <= 13) return { category: 'Essential', index: 0 };
            if (bodyFat >= 14 && bodyFat <= 20) return { category: 'Athlete', index: 1 };
            if (bodyFat >= 21 && bodyFat <= 24) return { category: 'Fitness', index: 2 };
            if (bodyFat >= 25 && bodyFat <= 31) return { category: 'Average', index: 3 };
            return { category: 'Obese', index: 4 };
        }
    }

    function displayResult(bodyFat) {
        const { category, index } = getCategory(bodyFat);
        const colorClass = `fat-${category.toLowerCase()}`;

        result.classList.add('show');

        // Remove previous color classes
        const colorClasses = ['fat-essential', 'fat-athlete', 'fat-fitness', 'fat-average', 'fat-obese'];
        fatNumber.classList.remove(...colorClasses);
        categoryValue.classList.remove(...colorClasses);

        // Add new color class
        fatNumber.classList.add(colorClass);
        categoryValue.classList.add(colorClass);

        fatNumber.innerHTML = `${bodyFat}<small>%</small>`;
        categoryValue.textContent = category;

        // Remove active class from all markers first
        scaleMarkers.forEach(marker => marker.classList.remove('active'));
        // Add active class to the correct marker
        if (scaleMarkers[index]) {
            scaleMarkers[index].classList.add('active');
        }

        fatNumber.style.animation = 'pulse 0.5s ease';
        setTimeout(() => {
            fatNumber.style.animation = '';
        }, 500);
    }
});
