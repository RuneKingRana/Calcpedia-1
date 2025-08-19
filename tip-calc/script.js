document.addEventListener('DOMContentLoaded', () => {
    const tipCalculator = {
        billAmount: 0,
        tipPercentage: 20,
        manualTipAmount: 0,
        splitCount: 1,
        serviceRating: 3,
        customSplits: [],

        init() {
            this.setupEventListeners();
            this.updateResults();
        },

        setupEventListeners() {
            // Bill amount input
            document.getElementById('billAmount').addEventListener('input', (e) => {
                this.billAmount = parseFloat(e.target.value) || 0;
                this.updateResults();
            });

            // Manual tip input
            document.getElementById('manualTip').addEventListener('input', (e) => {
                this.manualTipAmount = parseFloat(e.target.value) || 0;
                if (this.manualTipAmount > 0) {
                    // Clear percentage-based selections
                    document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
                    document.getElementById('customTip').value = '';
                    this.tipPercentage = 0;
                }
                this.updateResults();
            });

            // Tip buttons
            document.querySelectorAll('.tip-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.tipPercentage = parseFloat(btn.dataset.tip);
                    // Clear manual tip when using percentage
                    document.getElementById('manualTip').value = '';
                    this.manualTipAmount = 0;
                    document.getElementById('customTip').value = '';
                    this.updateResults();
                });
            });

            // Custom tip input
            document.getElementById('customTip').addEventListener('input', (e) => {
                const value = parseFloat(e.target.value) || 0;
                if (value >= 0 && value <= 100) {
                    document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
                    this.tipPercentage = value;
                    // Clear manual tip when using percentage
                    document.getElementById('manualTip').value = '';
                    this.manualTipAmount = 0;
                    this.updateResults();
                }
            });

            // Rating stars
            document.querySelectorAll('.rating-stars i').forEach(star => {
                star.addEventListener('click', () => {
                    const rating = parseInt(star.dataset.rating);
                    this.updateRating(rating);
                });

                star.addEventListener('mouseover', () => {
                    const rating = parseInt(star.dataset.rating);
                    this.highlightStars(rating);
                });
            });

            document.querySelector('.rating-stars').addEventListener('mouseleave', () => {
                this.highlightStars(this.serviceRating);
            });

            // Split controls
            document.getElementById('decreaseSplit').addEventListener('click', () => {
                if (this.splitCount > 1) {
                    this.splitCount--;
                    this.updateSplitCount();
                    this.updateResults();
                }
            });

            document.getElementById('increaseSplit').addEventListener('click', () => {
                this.splitCount++;
                this.updateSplitCount();
                this.updateResults();
            });

            // Feature buttons
            document.getElementById('roundUpBtn').addEventListener('click', () => this.roundUp());
            document.getElementById('splitEvenlyBtn').addEventListener('click', () => this.splitEvenly());
            document.getElementById('splitCustomBtn').addEventListener('click', () => this.showCustomSplit());
            document.getElementById('saveBtn').addEventListener('click', () => this.saveBill());

            // Modal buttons
            document.getElementById('cancelCustomSplit').addEventListener('click', () => {
                document.getElementById('customSplitModal').classList.remove('active');
            });

            document.getElementById('applyCustomSplit').addEventListener('click', () => {
                this.applyCustomSplit();
            });
        },

        updateResults() {
            let tipAmount;
            if (this.manualTipAmount > 0) {
                tipAmount = this.manualTipAmount;
            } else {
                tipAmount = this.billAmount * (this.tipPercentage / 100);
            }
            
            const totalAmount = this.billAmount + tipAmount;
            const tipPerPerson = tipAmount / this.splitCount;
            const totalPerPerson = totalAmount / this.splitCount;

            document.getElementById('tipAmount').textContent = `₹${tipAmount.toFixed(2)}`;
            document.getElementById('totalAmount').textContent = `₹${totalAmount.toFixed(2)}`;
            document.getElementById('tipPerPerson').textContent = `(₹${tipPerPerson.toFixed(2)} / person)`;
            document.getElementById('totalPerPerson').textContent = `(₹${totalPerPerson.toFixed(2)} / person)`;

            // Animate the numbers
            this.animateValue('tipAmount', tipAmount);
            this.animateValue('totalAmount', totalAmount);
        },

        updateRating(rating) {
            this.serviceRating = rating;
            this.highlightStars(rating);
            
            // Update suggested tip based on rating
            let suggestedTip;
            switch(rating) {
                case 1: suggestedTip = 10; break;
                case 2: suggestedTip = 15; break;
                case 3: suggestedTip = 20; break;
                case 4: suggestedTip = 22; break;
                case 5: suggestedTip = 25; break;
            }

            const ratingTexts = {
                1: 'Poor (Suggested: 10%)',
                2: 'Fair (Suggested: 15%)',
                3: 'Good (Suggested: 20%)',
                4: 'Great (Suggested: 22%)',
                5: 'Excellent (Suggested: 25%)'
            };

            document.querySelector('.rating-text').textContent = ratingTexts[rating];

            // Auto-select suggested tip
            document.querySelectorAll('.tip-btn').forEach(btn => {
                if (parseInt(btn.dataset.tip) === suggestedTip) {
                    btn.click();
                }
            });
        },

        highlightStars(rating) {
            document.querySelectorAll('.rating-stars i').forEach(star => {
                const starRating = parseInt(star.dataset.rating);
                star.classList.toggle('active', starRating <= rating);
            });
        },

        updateSplitCount() {
            document.getElementById('splitCount').textContent = this.splitCount;
            document.querySelector('.people-text').textContent = this.splitCount === 1 ? 'person' : 'people';
        },

        roundUp() {
            const totalAmount = this.billAmount + (this.billAmount * (this.tipPercentage / 100));
            const roundedTotal = Math.ceil(totalAmount);
            const difference = roundedTotal - totalAmount;
            const newTipPercentage = ((roundedTotal - this.billAmount) / this.billAmount) * 100;

            this.tipPercentage = newTipPercentage;
            document.getElementById('customTip').value = newTipPercentage.toFixed(1);
            document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
            this.updateResults();

            // Add animation effect
            document.getElementById('totalAmount').classList.add('highlight');
            setTimeout(() => document.getElementById('totalAmount').classList.remove('highlight'), 500);
        },

        showCustomSplit() {
            const modal = document.getElementById('customSplitModal');
            const list = document.getElementById('customSplitList');
            list.innerHTML = '';

            for (let i = 0; i < this.splitCount; i++) {
                const personDiv = document.createElement('div');
                personDiv.className = 'custom-split-item';
                personDiv.innerHTML = `
                    <label>Person ${i + 1}</label>
                    <input type="number" class="split-amount" value="${(100 / this.splitCount).toFixed(1)}" min="0" max="100">
                    <span class="percent">%</span>
                `;
                list.appendChild(personDiv);
            }

            modal.classList.add('active');
        },

        applyCustomSplit() {
            const inputs = document.querySelectorAll('.split-amount');
            const splits = Array.from(inputs).map(input => parseFloat(input.value) || 0);
            const total = splits.reduce((sum, split) => sum + split, 0);

            if (Math.abs(total - 100) > 0.1) {
                alert('Split percentages must add up to 100%');
                return;
            }

            this.customSplits = splits;
            document.getElementById('customSplitModal').classList.remove('active');
            this.updateResults();
        },

        saveBill() {
            const bill = {
                amount: this.billAmount,
                tip: this.manualTipAmount > 0 ? this.manualTipAmount : (this.billAmount * (this.tipPercentage / 100)),
                total: this.billAmount + (this.manualTipAmount > 0 ? this.manualTipAmount : (this.billAmount * (this.tipPercentage / 100))),
                split: this.splitCount,
                date: new Date().toLocaleDateString()
            };

            let history = JSON.parse(localStorage.getItem('tipHistory') || '[]');
            history.unshift(bill);
            history = history.slice(0, 5); // Keep only last 5 bills
            localStorage.setItem('tipHistory', JSON.stringify(history));

            this.updateHistory();
            document.getElementById('historyPanel').style.display = 'block';
        },

        updateHistory() {
            const history = JSON.parse(localStorage.getItem('tipHistory') || '[]');
            const list = document.getElementById('historyList');
            list.innerHTML = '';

            history.forEach(bill => {
                const item = document.createElement('div');
                item.className = 'history-item';
                item.innerHTML = `
                    <div class="history-details">
                        <div>Bill: ₹${bill.amount.toFixed(2)}</div>
                        <div>Tip: ₹${bill.tip.toFixed(2)}</div>
                    </div>
                    <div class="history-total">
                        Total: ₹${bill.total.toFixed(2)}
                    </div>
                    <div class="history-meta">
                        ${bill.date} • ${bill.split} ${bill.split === 1 ? 'person' : 'people'}
                    </div>
                `;
                list.appendChild(item);
            });
        },

        animateValue(elementId, value) {
            const element = document.getElementById(elementId);
            element.classList.add('updating');
            setTimeout(() => element.classList.remove('updating'), 300);
        }
    };

    tipCalculator.init();
});
