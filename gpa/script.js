const gradePoints = {
    'O': 10,
    'E': 9,
    'A': 8,
    'B': 7,
    'C': 6,
    'D': 5,
    'F': 4
};

const subjectCountInput = document.getElementById('subjectCount');
const dropdown1 = document.getElementById('dropdown1');
const dropdown2 = document.getElementById('dropdown2');
const subjectInputs = document.getElementById('subjectInputs');
const calculateBtn = document.getElementById('calculateBtn');
const cgpaValue = document.getElementById('cgpaValue');

let currentOptions = [];

// Update dropdown2 options based on dropdown1 selection
dropdown1.addEventListener('change', () => {
    const selectedValue = dropdown1.value;
    dropdown2.innerHTML = '<option value="">Select Option</option>';
    
    if (selectedValue) {
        const options = ['credit', 'creditPoints'];
        if (selectedValue === 'credit') {
            options.splice(options.indexOf('credit'), 1);
        }
        
        options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option;
            optionElement.textContent = option.charAt(0).toUpperCase() + option.slice(1);
            dropdown2.appendChild(optionElement);
        });
    }
    
    // Recreate subject inputs when dropdown1 changes
    if (subjectCountInput.value > 0) {
        createSubjectInputs(parseInt(subjectCountInput.value));
    }
});

// Add event listener for dropdown2
dropdown2.addEventListener('change', () => {
    if (subjectCountInput.value > 0) {
        createSubjectInputs(parseInt(subjectCountInput.value));
    }
});

// Create subject input fields
subjectCountInput.addEventListener('change', () => {
    const count = parseInt(subjectCountInput.value);
    if (count > 0) {
        createSubjectInputs(count);
    }
});

function createSubjectInputs(count) {
    subjectInputs.innerHTML = '';
    const options = [dropdown1.value, dropdown2.value];
    
    if (!options[0] || !options[1]) return; // Don't create inputs if either dropdown is not selected
    
    for (let i = 0; i < count; i++) {
        const row = document.createElement('div');
        row.className = 'subject-row';
        
        // Add subject number heading
        const subjectHeading = document.createElement('h3');
        subjectHeading.className = 'subject-heading';
        subjectHeading.textContent = `${i + 1}${getOrdinalSuffix(i + 1)} Subject`;
        row.appendChild(subjectHeading);
        
        const inputsContainer = document.createElement('div');
        inputsContainer.className = 'inputs-container';
        
        options.forEach((option, index) => {
            const inputContainer = document.createElement('div');
            inputContainer.className = 'input-field';
            const label = document.createElement('label');
            
            // Format the option text for display
            let displayText = option;
            if (option === 'creditPoints') {
                displayText = 'Credit Points';
            } else {
                displayText = option.charAt(0).toUpperCase() + option.slice(1);
            }
            label.textContent = displayText + ':';
            
            let input;
            
            if (option === 'grade') {
                input = document.createElement('select');
                input.className = 'futuristic-select grade-select';
                
                // Add default option
                const defaultOption = document.createElement('option');
                defaultOption.value = '';
                defaultOption.textContent = 'Select Grade';
                input.appendChild(defaultOption);
                
                // Add grade options
                Object.keys(gradePoints).forEach(grade => {
                    const option = document.createElement('option');
                    option.value = grade;
                    option.textContent = grade;
                    input.appendChild(option);
                });
            } else {
                input = document.createElement('input');
                input.type = 'number';
                input.step = '0.01';
                input.min = '0';
                input.className = 'futuristic-input';
                input.placeholder = displayText;
            }
            
            inputContainer.appendChild(label);
            inputContainer.appendChild(input);
            inputsContainer.appendChild(inputContainer);
        });
        
        row.appendChild(inputsContainer);
        subjectInputs.appendChild(row);
    }
}

function getOrdinalSuffix(num) {
    const j = num % 10,
          k = num % 100;
    if (j == 1 && k != 11) {
        return 'st';
    }
    if (j == 2 && k != 12) {
        return 'nd';
    }
    if (j == 3 && k != 13) {
        return 'rd';
    }
    return 'th';
}

// Calculate CGPA
calculateBtn.addEventListener('click', () => {
    const rows = document.querySelectorAll('.subject-row');
    let totalCreditPoints = 0;
    let totalCredits = 0;
    
    rows.forEach(row => {
        const inputs = row.querySelectorAll('input, select');
        const option1 = dropdown1.value;
        const option2 = dropdown2.value;
        
        let credit, creditPoints;
        
        if (option1 === 'grade' && option2 === 'credit') {
            const grade = inputs[0].value.toUpperCase();
            credit = parseFloat(inputs[1].value);
            creditPoints = gradePoints[grade] * credit;
        } else if (option1 === 'grade' && option2 === 'creditPoints') {
            const grade = inputs[0].value.toUpperCase();
            creditPoints = parseFloat(inputs[1].value);
            credit = creditPoints / gradePoints[grade];
        } else if (option1 === 'points' && option2 === 'credit') {
            const points = parseFloat(inputs[0].value);
            credit = parseFloat(inputs[1].value);
            creditPoints = points * credit;
        } else if (option1 === 'points' && option2 === 'creditPoints') {
            const points = parseFloat(inputs[0].value);
            creditPoints = parseFloat(inputs[1].value);
            credit = creditPoints / points;
        } else if (option1 === 'credit' && option2 === 'creditPoints') {
            credit = parseFloat(inputs[0].value);
            creditPoints = parseFloat(inputs[1].value);
        }
        
        totalCreditPoints += creditPoints;
        totalCredits += credit;
    });
    
    const cgpa = totalCreditPoints / totalCredits;
    cgpaValue.textContent = cgpa.toFixed(2);
    
    // Add animation to result
    const resultSection = document.querySelector('.result-section');
    resultSection.style.animation = 'none';
    resultSection.offsetHeight; // Trigger reflow
    resultSection.style.animation = 'fadeIn 0.5s ease-in-out';
}); 