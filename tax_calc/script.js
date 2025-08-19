document.addEventListener('DOMContentLoaded', () => {
    // Tax slabs for new regime FY 2024-25
    const newRegimeSlabs2024 = [
        { min: 0, max: 300000, rate: 0 },
        { min: 300001, max: 600000, rate: 5 },
        { min: 600001, max: 900000, rate: 10 },
        { min: 900001, max: 1200000, rate: 15 },
        { min: 1200001, max: 1500000, rate: 20 },
        { min: 1500001, max: Infinity, rate: 30 }
    ];

    // Tax slabs for old regime FY 2024-25
    const oldRegimeSlabs2024 = [
        { min: 0, max: 250000, rate: 0 },
        { min: 250001, max: 500000, rate: 5 },
        { min: 500001, max: 1000000, rate: 20 },
        { min: 1000001, max: Infinity, rate: 30 }
    ];

    // Elements
    const incomeInput = document.getElementById('income');
    const standardDeduction = document.getElementById('standard-deduction');
    const section80C = document.getElementById('80c');
    const section80D = document.getElementById('80d');
    const hraInput = document.getElementById('hra');
    const calculateBtn = document.querySelector('.calculate-btn');
    const taxableIncomeElement = document.getElementById('taxable-income');
    const totalTaxElement = document.getElementById('total-tax');
    const cessElement = document.getElementById('cess');
    const finalTaxElement = document.getElementById('final-tax');
    const taxSlabsContainer = document.getElementById('tax-slabs');
    const newRegimeTaxElement = document.getElementById('new-regime-tax');
    const oldRegimeTaxElement = document.getElementById('old-regime-tax');
    const taxSavingsElement = document.getElementById('tax-savings');
    const regimeButtons = document.querySelectorAll('.regime-selector .glass-btn');
    const yearButtons = document.querySelectorAll('.tax-year-selector .glass-btn');
    const oldRegimeDeductions = document.querySelector('.old-regime-deductions');

    let currentRegime = 'new';
    let currentYear = '2024';

    // Format currency
    function formatCurrency(amount) {
        return '₹' + amount.toLocaleString('en-IN');
    }

    // Calculate tax for a specific slab
    function calculateSlabTax(income, slab) {
        if (income <= slab.min) return 0;
        const taxableInSlab = Math.min(income, slab.max) - slab.min;
        return (taxableInSlab * slab.rate) / 100;
    }

    // Calculate total tax
    function calculateTax(income, slabs) {
        let totalTax = 0;
        slabs.forEach(slab => {
            totalTax += calculateSlabTax(income, slab);
        });
        return totalTax;
    }

    // Update tax slabs visualization
    function updateTaxSlabs(income, slabs) {
        taxSlabsContainer.innerHTML = '';
        slabs.forEach(slab => {
            const slabItem = document.createElement('div');
            slabItem.className = 'slab-item';
            if (income >= slab.min && income <= slab.max) {
                slabItem.classList.add('active');
            }

            const range = slab.max === Infinity 
                ? `Above ${formatCurrency(slab.min)}` 
                : `${formatCurrency(slab.min)} - ${formatCurrency(slab.max)}`;

            slabItem.innerHTML = `
                <span class="slab-range">${range}</span>
                <span class="slab-rate">${slab.rate}%</span>
            `;
            taxSlabsContainer.appendChild(slabItem);
            
            // Add animation delay
            slabItem.style.animationDelay = `${slabs.indexOf(slab) * 0.1}s`;
        });
    }

    // Calculate deductions for old regime
    function calculateDeductions() {
        if (currentRegime === 'new') return 0;
        
        let totalDeductions = 0;
        
        // Standard deduction
        totalDeductions += parseInt(standardDeduction.value) || 0;
        
        // Section 80C
        const section80CAmount = parseInt(section80C.value) || 0;
        totalDeductions += Math.min(section80CAmount, 150000);
        
        // Section 80D
        const section80DAmount = parseInt(section80D.value) || 0;
        totalDeductions += Math.min(section80DAmount, 100000);
        
        // HRA
        totalDeductions += parseInt(hraInput.value) || 0;
        
        return totalDeductions;
    }

    // Calculate and update tax
    function updateTaxCalculation() {
        const income = parseInt(incomeInput.value) || 0;
        const deductions = calculateDeductions();
        const taxableIncome = Math.max(0, income - deductions);
        
        const slabs = currentRegime === 'new' ? newRegimeSlabs2024 : oldRegimeSlabs2024;
        const tax = calculateTax(taxableIncome, slabs);
        const cess = (tax * 4) / 100;
        const totalTax = tax + cess;

        // Update display with animation
        taxableIncomeElement.textContent = formatCurrency(taxableIncome);
        totalTaxElement.textContent = formatCurrency(tax);
        cessElement.textContent = formatCurrency(cess);
        finalTaxElement.textContent = formatCurrency(totalTax);

        // Update tax slabs
        updateTaxSlabs(taxableIncome, slabs);

        // Calculate tax for both regimes for comparison
        const newRegimeTax = calculateTax(income, newRegimeSlabs2024) * 1.04; // Including cess
        const oldRegimeTax = calculateTax(Math.max(0, income - calculateDeductions()), oldRegimeSlabs2024) * 1.04;
        
        newRegimeTaxElement.textContent = formatCurrency(newRegimeTax);
        oldRegimeTaxElement.textContent = formatCurrency(oldRegimeTax);
        
        const savings = Math.max(newRegimeTax, oldRegimeTax) - Math.min(newRegimeTax, oldRegimeTax);
        taxSavingsElement.textContent = formatCurrency(savings);

        // Add glow animation to results
        document.querySelectorAll('.breakdown-item').forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
            item.style.animation = 'none';
            item.offsetHeight; // Trigger reflow
            item.style.animation = 'slideIn 0.3s ease-out forwards';
        });
    }

    // Event listeners
    calculateBtn.addEventListener('click', updateTaxCalculation);

    regimeButtons.forEach(button => {
        button.addEventListener('click', () => {
            regimeButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentRegime = button.dataset.regime;
            oldRegimeDeductions.style.display = currentRegime === 'old' ? 'grid' : 'none';
            updateTaxCalculation();
        });
    });

    yearButtons.forEach(button => {
        button.addEventListener('click', () => {
            yearButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentYear = button.dataset.year;
            updateTaxCalculation();
        });
    });

    // Initialize
    oldRegimeDeductions.style.display = 'none';
    
    // Add input validation
    const numericInputs = document.querySelectorAll('input[type="number"]');
    numericInputs.forEach(input => {
        input.addEventListener('input', () => {
            const value = parseInt(input.value) || 0;
            const max = parseInt(input.getAttribute('max'));
            
            if (max && value > max) {
                input.value = max;
            }
            
            const wrapper = input.closest('.input-wrapper');
            if (wrapper) {
                if (value < 0) {
                    wrapper.style.borderColor = 'var(--secondary)';
                    wrapper.style.boxShadow = '0 0 10px rgba(255, 0, 187, 0.3)';
                } else {
                    wrapper.style.borderColor = 'var(--primary)';
                    wrapper.style.boxShadow = '0 0 10px rgba(0, 255, 221, 0.3)';
                }
            }
        });
    });
});
