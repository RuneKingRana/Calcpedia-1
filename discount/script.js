document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const originalPriceInput = document.getElementById('original-price');
    const discountsList = document.getElementById('discounts-list');
    const addDiscountBtn = document.getElementById('add-discount');
    const includeTaxCheckbox = document.getElementById('include-tax');
    const taxSection = document.querySelector('.tax-input');
    const taxRow = document.querySelector('.tax-row');
    const taxRateInput = document.getElementById('tax-rate');
    const resetButton = document.getElementById('reset');

    let chart = null;
    const historyList = document.querySelector('.history-list');
    const maxHistoryItems = 10;

    // Initialize Chart
    function initChart() {
        const ctx = document.getElementById('savingsChart').getContext('2d');
        chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Final Price', 'Savings'],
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

    // Add new discount entry
    function addDiscountEntry() {
        const entry = document.createElement('div');
        entry.className = 'discount-entry';
        
        // Get the current number of discounts and use that for the new entry
        const currentDiscounts = discountsList.querySelectorAll('.discount-entry');
        const newDiscountNumber = currentDiscounts.length + 1;
        
        entry.innerHTML = `
            <div class="discount-header">
                <span class="discount-title">Discount ${newDiscountNumber}</span>
                <button class="remove-discount" title="Remove discount">×</button>
            </div>
            <div class="discount-options">
                <button class="active" data-type="percentage">Percentage (%)</button>
                <button data-type="amount">Amount (₹)</button>
            </div>
            <div class="input-wrapper">
                <span class="unit">%</span>
                <input type="number" class="discount-input" placeholder="Enter discount" min="0" step="0.1">
            </div>
            <div class="discount-slider">
                <input type="range" class="discount-range" min="0" max="100" step="1" value="0">
                <div class="quick-discounts">
                </div>
            </div>
        `;

        discountsList.appendChild(entry);
        initDiscountEntryListeners(entry);
        updateDiscountNumbers();
    }

    // Update discount numbers to be sequential
    function updateDiscountNumbers() {
        const discounts = discountsList.querySelectorAll('.discount-entry');
        discounts.forEach((discount, index) => {
            const title = discount.querySelector('.discount-title');
            title.textContent = `Discount ${index + 1}`;
        });
    }

    // Initialize listeners for a discount entry
    function initDiscountEntryListeners(entry) {
        const discountInput = entry.querySelector('.discount-input');
        const discountRange = entry.querySelector('.discount-range');
        const discountOptions = entry.querySelectorAll('.discount-options button');
        const quickDiscountBtns = entry.querySelectorAll('.quick-discounts button');
        const removeBtn = entry.querySelector('.remove-discount');

        discountInput.addEventListener('input', () => {
            const isPercentage = entry.querySelector('.discount-options button.active').dataset.type === 'percentage';
            if (isPercentage) {
                discountRange.value = discountInput.value;
            } else {
                const originalPrice = parseFloat(originalPriceInput.value) || 0;
                discountRange.value = (discountInput.value / originalPrice * 100) || 0;
            }
            calculateTotal();
        });

        discountRange.addEventListener('input', () => {
            const isPercentage = entry.querySelector('.discount-options button.active').dataset.type === 'percentage';
            if (isPercentage) {
                discountInput.value = discountRange.value;
            } else {
                const originalPrice = parseFloat(originalPriceInput.value) || 0;
                discountInput.value = (originalPrice * discountRange.value / 100).toFixed(2);
            }
            calculateTotal();
        });

        discountOptions.forEach(button => {
            button.addEventListener('click', () => {
                discountOptions.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                const isPercentage = button.dataset.type === 'percentage';
                entry.querySelector('.unit').textContent = isPercentage ? '%' : '₹';
                
                const originalPrice = parseFloat(originalPriceInput.value) || 0;
                const currentValue = parseFloat(discountInput.value) || 0;
                
                if (isPercentage) {
                    discountInput.value = ((currentValue / originalPrice) * 100).toFixed(1);
                    discountRange.value = discountInput.value;
                } else {
                    discountInput.value = ((currentValue / 100) * originalPrice).toFixed(2);
                    discountRange.value = (currentValue / originalPrice * 100) || 0;
                }
                
                calculateTotal();
            });
        });

        quickDiscountBtns.forEach(button => {
            button.addEventListener('click', () => {
                const value = button.dataset.value;
                discountInput.value = value;
                discountRange.value = value;
                
                // Ensure percentage mode is active
                const percentageBtn = entry.querySelector('.discount-options button[data-type="percentage"]');
                percentageBtn.click();
                
                calculateTotal();
            });
        });

        removeBtn.addEventListener('click', () => {
            entry.remove();
            updateDiscountNumbers();
            calculateTotal();
        });
    }

    // Calculate total price after all discounts
    function calculateTotal() {
        const originalPrice = parseFloat(originalPriceInput.value) || 0;
        let currentPrice = originalPrice;
        let totalSavings = 0;
        const discounts = [];

        // Calculate each discount
        discountsList.querySelectorAll('.discount-entry').forEach(entry => {
            const discountInput = entry.querySelector('.discount-input');
            const discountValue = parseFloat(discountInput.value) || 0;
            const isPercentage = entry.querySelector('.discount-options button.active').dataset.type === 'percentage';
            
            let discountAmount;
            if (isPercentage) {
                discountAmount = (currentPrice * discountValue) / 100;
            } else {
                discountAmount = Math.min(discountValue, currentPrice);
            }
            
            currentPrice -= discountAmount;
            totalSavings += discountAmount;
            
            discounts.push({
                type: isPercentage ? 'percentage' : 'amount',
                value: discountValue,
                amount: discountAmount
            });
        });

        // Apply tax if enabled
        let taxAmount = 0;
        if (includeTaxCheckbox.checked) {
            const taxRate = parseFloat(taxRateInput.value) || 0;
            taxAmount = (currentPrice * taxRate) / 100;
            currentPrice += taxAmount;
        }

        updateDisplay(originalPrice, totalSavings, taxAmount, currentPrice, discounts);
        updateChart(currentPrice, totalSavings);
        updateComparisonBars(originalPrice, currentPrice);
        addToHistory(originalPrice, discounts, taxAmount, currentPrice);
    }

    function updateDisplay(originalPrice, totalSavings, taxAmount, finalPrice, discounts) {
        // Update price breakdown
        document.querySelector('.original-price-display').textContent = `₹${originalPrice.toFixed(2)}`;
        document.querySelector('.discount-amount').textContent = `-₹${totalSavings.toFixed(2)}`;
        document.querySelector('.tax-amount').textContent = `+₹${taxAmount.toFixed(2)}`;
        document.querySelector('.final-price').textContent = `₹${finalPrice.toFixed(2)}`;
        document.querySelector('.amount').textContent = `₹${totalSavings.toFixed(2)}`;

        // Update comparison bars
        const originalBar = document.querySelector('.bar.original');
        const finalBar = document.querySelector('.bar.final');
        
        originalBar.innerHTML = `<div class="bar-label">₹${originalPrice.toFixed(2)}</div>`;
        finalBar.innerHTML = `<div class="bar-label">₹${finalPrice.toFixed(2)}</div>`;
        
        const percentage = (finalPrice / originalPrice) * 100;
        finalBar.style.setProperty('--final-height', `${percentage}%`);
        finalBar.querySelector('::after').style.height = `${percentage}%`;

        // Animate the saved amount
        const amountElement = document.querySelector('.amount');
        amountElement.style.animation = 'none';
        amountElement.offsetHeight; // Trigger reflow
        amountElement.style.animation = 'pulse 0.5s ease';
    }

    function updateChart(finalPrice, savings) {
        chart.data.datasets[0].data = [finalPrice, savings];
        chart.update();
    }

    function updateComparisonBars(originalPrice, finalPrice) {
        const finalBar = document.querySelector('.bar.final');
        const percentage = (finalPrice / originalPrice) * 100 || 0;
        finalBar.style.setProperty('--final-height', `${percentage}%`);
        finalBar.querySelector('::after').style.height = `${percentage}%`;
    }

    function addToHistory(originalPrice, discounts, taxAmount, finalPrice) {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const time = new Date().toLocaleTimeString();
        const discountsText = discounts.map(d => 
            `${d.type === 'percentage' ? d.value + '%' : '₹' + d.value} (-₹${d.amount.toFixed(2)})`
        ).join('<br>');
        
        historyItem.innerHTML = `
            <div class="time">${time}</div>
            <div class="details">
                <div>Original: ₹${originalPrice.toFixed(2)}</div>
                <div>Discounts:<br>${discountsText}</div>
                ${taxAmount > 0 ? `<div>Tax: +₹${taxAmount.toFixed(2)}</div>` : ''}
                <div>Final: ₹${finalPrice.toFixed(2)}</div>
            </div>
        `;

        historyList.insertBefore(historyItem, historyList.firstChild);

        // Limit history items
        while (historyList.children.length > maxHistoryItems) {
            historyList.removeChild(historyList.lastChild);
        }
    }

    // Event Listeners
    originalPriceInput.addEventListener('input', calculateTotal);
    addDiscountBtn.addEventListener('click', addDiscountEntry);

    // Tax toggle
    includeTaxCheckbox.addEventListener('change', () => {
        taxSection.classList.toggle('hidden');
        taxRow.classList.toggle('hidden');
        calculateTotal();
    });

    taxRateInput.addEventListener('input', calculateTotal);

    // Reset button
    resetButton.addEventListener('click', () => {
        originalPriceInput.value = '';
        taxRateInput.value = '18';
        includeTaxCheckbox.checked = false;
        taxSection.classList.add('hidden');
        taxRow.classList.add('hidden');
        
        // Remove all discount entries except the first one
        const entries = discountsList.querySelectorAll('.discount-entry');
        entries.forEach((entry, index) => {
            if (index > 0) entry.remove();
        });
        
        // Reset first discount entry
        const firstEntry = discountsList.querySelector('.discount-entry');
        if (firstEntry) {
            firstEntry.querySelector('.discount-input').value = '';
            firstEntry.querySelector('.discount-range').value = 0;
            firstEntry.querySelector('.discount-options button[data-type="percentage"]').click();
        }
        
        updateDiscountNumbers();
        
        // Reset displays
        document.querySelector('.original-price-display').textContent = '₹0.00';
        document.querySelector('.discount-amount').textContent = '-₹0.00';
        document.querySelector('.tax-amount').textContent = '+₹0.00';
        document.querySelector('.final-price').textContent = '₹0.00';
        document.querySelector('.amount').textContent = '₹0.00';
        
        updateChart(0, 0);
        updateComparisonBars(0, 0);
    });

    // Initialize first discount entry listeners
    initDiscountEntryListeners(discountsList.querySelector('.discount-entry'));
    initChart();
});
