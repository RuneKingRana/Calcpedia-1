document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const priceInput = document.getElementById('price');
    const priceSlider = document.getElementById('price-slider');
    const downpaymentInput = document.getElementById('downpayment');
    const downpaymentSlider = document.getElementById('downpayment-slider');
    const interestInput = document.getElementById('interest');
    const termSelect = document.getElementById('term');
    const calculateBtn = document.getElementById('calculate');
    const resetBtn = document.getElementById('reset');
    const frequencyBtns = document.querySelectorAll('.payment-frequency button');
    
    let paymentChart = null;
    const DEFAULT_INTEREST_RATE = 11.5;

    // Function to get current interest rate
    function getCurrentInterest() {
        const inputValue = interestInput.value.trim();
        return inputValue === '' ? DEFAULT_INTEREST_RATE : parseFloat(inputValue);
    }

    // Function to auto calculate EMI
    function autoCalculateEMI() {
        const price = parseFloat(priceInput.value) || 0;
        const downpayment = parseFloat(downpaymentInput.value) || 0;
        
        if (price > 0) {
            calculateEMI();
        }
    }

    // Calculate EMI
    function calculateEMI() {
        const price = parseFloat(priceInput.value) || 0;
        const downpayment = parseFloat(downpaymentInput.value) || 0;
        const interest = getCurrentInterest();
        const term = parseInt(termSelect.value);
        const isMonthly = document.querySelector('.payment-frequency button.active').dataset.frequency === 'monthly';
        
        const loanAmount = price - downpayment;
        const monthlyRate = (interest / 100) / 12;
        const totalPayments = isMonthly ? term * 12 : term * 26;
        const paymentRate = isMonthly ? monthlyRate : (monthlyRate * 12) / 26;

        if (loanAmount <= 0 || interest <= 0 || term <= 0) {
            showError('Please enter valid values');
            return;
        }

        const emi = (loanAmount * paymentRate * Math.pow(1 + paymentRate, totalPayments)) / 
                   (Math.pow(1 + paymentRate, totalPayments) - 1);
        
        const totalAmount = emi * totalPayments;
        const totalInterest = totalAmount - loanAmount;
        const savedInterest = calculateSavedInterest(price, downpayment, interest, term, isMonthly);

        updateResults(emi, totalInterest, savedInterest);
        updateChart(loanAmount, totalInterest);
        updateSchedule(emi, loanAmount, paymentRate, totalPayments);
        animateResults();
    }

    // Initialize Chart
    function initChart() {
        const ctx = document.getElementById('paymentChart').getContext('2d');
        paymentChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Principal', 'Interest'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: ['#00ffdd', '#ff00bb'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff'
                        }
                    }
                }
            }
        });
    }

    // Initialize timeline markers
    function initTimeline() {
        const timeline = document.querySelector('.timeline');
        const term = parseInt(termSelect.value);
        timeline.innerHTML = '';
        
        for (let i = 0; i <= term; i++) {
            const marker = document.createElement('div');
            marker.className = 'timeline-marker';
            marker.style.left = `${(i / term) * 100}%`;
            marker.style.position = 'absolute';
            marker.style.width = '8px';
            marker.style.height = '8px';
            marker.style.background = '#00ffdd';
            marker.style.borderRadius = '50%';
            marker.style.transform = 'translate(-50%, -50%)';
            timeline.appendChild(marker);
            
            const label = document.createElement('div');
            label.className = 'timeline-label';
            label.textContent = `Year ${i}`;
            label.style.position = 'absolute';
            label.style.top = '15px';
            label.style.left = `${(i / term) * 100}%`;
            label.style.transform = 'translateX(-50%)';
            label.style.fontSize = '12px';
            timeline.appendChild(label);
        }
    }

    // Update sliders and inputs
    function updatePrice() {
        const price = parseFloat(priceInput.value) || 0;
        priceSlider.value = price;
        updateDownpaymentMax();
    }

    function updateDownpayment() {
        const price = parseFloat(priceInput.value) || 0;
        const downpayment = parseFloat(downpaymentInput.value) || 0;
        const percentage = (downpayment / price * 100) || 0;
        downpaymentSlider.value = percentage;
        document.querySelector('.percentage').textContent = percentage.toFixed(1) + '%';
    }

    function updateDownpaymentMax() {
        const price = parseFloat(priceInput.value) || 0;
        downpaymentInput.max = price;
    }

    function calculateSavedInterest(price, downpayment, interest, term, isMonthly) {
        const noDownpaymentEMI = calculateBaseEMI(price, interest, term, isMonthly);
        const withDownpaymentEMI = calculateBaseEMI(price - downpayment, interest, term, isMonthly);
        const payments = isMonthly ? term * 12 : term * 26;
        return (noDownpaymentEMI - withDownpaymentEMI) * payments;
    }

    function calculateBaseEMI(principal, interest, term, isMonthly) {
        const monthlyRate = (interest / 100) / 12;
        const totalPayments = isMonthly ? term * 12 : term * 26;
        const paymentRate = isMonthly ? monthlyRate : (monthlyRate * 12) / 26;
        return (principal * paymentRate * Math.pow(1 + paymentRate, totalPayments)) / 
               (Math.pow(1 + paymentRate, totalPayments) - 1);
    }

    function updateResults(emi, totalInterest, savedInterest) {
        document.querySelector('.emi-result .amount').textContent = '₹' + emi.toFixed(2);
        document.querySelector('.total-interest .amount').textContent = '₹' + totalInterest.toFixed(2);
        document.querySelector('.interest-saved .amount').textContent = '₹' + savedInterest.toFixed(2);
    }

    function updateChart(principal, interest) {
        paymentChart.data.datasets[0].data = [principal, interest];
        paymentChart.update();
    }

    function updateSchedule(emi, principal, rate, totalPayments) {
        const tbody = document.querySelector('.payment-table tbody');
        tbody.innerHTML = '';
        
        let remainingPrincipal = principal;
        
        for (let i = 1; i <= Math.min(totalPayments, 24); i++) {
            const interestPayment = remainingPrincipal * rate;
            const principalPayment = emi - interestPayment;
            remainingPrincipal -= principalPayment;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${i}</td>
                <td>₹${emi.toFixed(2)}</td>
                <td>₹${principalPayment.toFixed(2)}</td>
                <td>₹${interestPayment.toFixed(2)}</td>
                <td>₹${Math.max(0, remainingPrincipal).toFixed(2)}</td>
            `;
            
            // Add animation delay based on row number
            row.style.animation = `fadeIn 0.3s ease-out ${i * 0.05}s both`;
            tbody.appendChild(row);
        }
    }

    function animateResults() {
        const elements = document.querySelectorAll('.amount');
        elements.forEach(el => {
            el.style.animation = 'none';
            el.offsetHeight; // Trigger reflow
            el.style.animation = 'glow 0.5s ease-in-out';
        });
    }

    function showError(message) {
        // Create and show error modal
        const modal = document.createElement('div');
        modal.className = 'error-modal';
        modal.innerHTML = `
            <div class="error-content">
                <p>${message}</p>
                <button onclick="this.parentElement.parentElement.remove()">OK</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Add styles if not already present
        if (!document.querySelector('#error-styles')) {
            const style = document.createElement('style');
            style.id = 'error-styles';
            style.textContent = `
                .error-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.8);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                .error-content {
                    background: #ff00bb;
                    padding: 2rem;
                    border-radius: 10px;
                    text-align: center;
                }
                .error-content button {
                    margin-top: 1rem;
                    padding: 0.5rem 2rem;
                    border: none;
                    border-radius: 5px;
                    background: white;
                    cursor: pointer;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Event listeners
    priceInput.addEventListener('input', () => {
        updatePrice();
        autoCalculateEMI();
    });
    
    priceSlider.addEventListener('input', () => {
        priceInput.value = priceSlider.value;
        updateDownpaymentMax();
        autoCalculateEMI();
    });

    downpaymentInput.addEventListener('input', () => {
        updateDownpayment();
        autoCalculateEMI();
    });
    
    downpaymentSlider.addEventListener('input', () => {
        const price = parseFloat(priceInput.value) || 0;
        const percentage = parseFloat(downpaymentSlider.value) || 0;
        downpaymentInput.value = (price * percentage / 100).toFixed(2);
        document.querySelector('.percentage').textContent = percentage.toFixed(1) + '%';
        autoCalculateEMI();
    });

    interestInput.addEventListener('input', autoCalculateEMI);

    frequencyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            frequencyBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            autoCalculateEMI();
        });
    });

    termSelect.addEventListener('change', () => {
        initTimeline();
        autoCalculateEMI();
    });

    calculateBtn.style.display = 'none'; // Hide calculate button since it's automatic now

    resetBtn.addEventListener('click', () => {
        priceInput.value = '';
        downpaymentInput.value = '';
        interestInput.value = ''; // Clear interest rate to use default
        termSelect.value = '1';
        updatePrice();
        updateDownpayment();
        paymentChart.data.datasets[0].data = [0, 0];
        paymentChart.update();
        document.querySelector('.schedule-container').innerHTML = '';
        document.querySelectorAll('.amount').forEach(el => el.textContent = '₹0');
        initTimeline();
    });

    // Initialize
    initChart();
    initTimeline();
});
