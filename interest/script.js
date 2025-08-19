document.addEventListener('DOMContentLoaded', () => {
    const calculator = {
        mode: 'simple',
        chart: null,
        comparisons: [],

        init() {
            this.setupEventListeners();
            this.initChart();
        },

        setupEventListeners() {
            // Mode switching
            document.querySelectorAll('.mode-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.mode = btn.dataset.mode;
                    this.toggleCompoundInputs();
                });
            });

            // Calculate button
            document.getElementById('calculate').addEventListener('click', () => {
                this.calculateInterest();
            });

            // Add comparison button
            document.getElementById('addComparison').addEventListener('click', () => {
                this.addComparisonRate();
            });

            // Input validation
            ['principal', 'rate', 'time'].forEach(id => {
                const input = document.getElementById(id);
                input.addEventListener('input', () => {
                    if (input.value < 0) input.value = 0;
                });
            });
        },

        initChart() {
            const ctx = document.getElementById('interestGraph').getContext('2d');
            this.chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Total Amount',
                        data: [],
                        borderColor: '#00ffdd',
                        backgroundColor: 'rgba(0, 255, 221, 0.1)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                color: '#ffffff'
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            ticks: {
                                color: '#ffffff'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            ticks: {
                                color: '#ffffff',
                                callback: value => '$' + value.toLocaleString()
                            }
                        }
                    }
                }
            });
        },

        toggleCompoundInputs() {
            const compoundInputs = document.querySelectorAll('.compound-only');
            compoundInputs.forEach(input => {
                input.style.display = this.mode === 'compound' ? 'block' : 'none';
            });
        },

        calculateInterest() {
            const principal = parseFloat(document.getElementById('principal').value) || 0;
            const rate = parseFloat(document.getElementById('rate').value) || 0;
            const time = parseFloat(document.getElementById('time').value) || 0;
            const timeUnit = document.getElementById('timeUnit').value;
            const frequency = parseInt(document.getElementById('frequency').value) || 1;

            let timeInYears = timeUnit === 'years' ? time : time / 12;
            let interest = 0;
            let total = 0;
            let effectiveRate = 0;

            if (this.mode === 'simple') {
                interest = principal * (rate / 100) * timeInYears;
                total = principal + interest;
                effectiveRate = rate;
            } else {
                const n = frequency;
                total = principal * Math.pow(1 + (rate / 100) / n, n * timeInYears);
                interest = total - principal;
                effectiveRate = (Math.pow(total / principal, 1 / timeInYears) - 1) * 100;
            }

            this.updateResults(principal, interest, total, effectiveRate);
            this.updateChart(principal, total, timeInYears);
        },

        updateResults(principal, interest, total, effectiveRate) {
            document.getElementById('result-principal').textContent = '$' + principal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
            document.getElementById('result-interest').textContent = '$' + interest.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
            document.getElementById('result-total').textContent = '$' + total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
            document.getElementById('result-effective-rate').textContent = effectiveRate.toFixed(2) + '%';
        },

        updateChart(principal, total, time) {
            const steps = 20;
            const labels = [];
            const data = [];
            
            for (let i = 0; i <= steps; i++) {
                const currentTime = (time * i) / steps;
                labels.push(currentTime.toFixed(1) + ' years');
                
                if (this.mode === 'simple') {
                    const currentTotal = principal + (total - principal) * (i / steps);
                    data.push(currentTotal);
                } else {
                    const frequency = parseInt(document.getElementById('frequency').value) || 1;
                    const rate = parseFloat(document.getElementById('rate').value) || 0;
                    const currentTotal = principal * Math.pow(1 + (rate / 100) / frequency, frequency * currentTime);
                    data.push(currentTotal);
                }
            }

            this.chart.data.labels = labels;
            this.chart.data.datasets[0].data = data;
            this.chart.update();
        },

        addComparisonRate() {
            const rate = parseFloat(document.getElementById('rate').value) || 0;
            if (!this.comparisons.includes(rate)) {
                this.comparisons.push(rate);
                this.updateComparisons();
            }
        },

        updateComparisons() {
            const container = document.getElementById('comparisonResults');
            container.innerHTML = '';
            
            this.comparisons.forEach(rate => {
                const principal = parseFloat(document.getElementById('principal').value) || 0;
                const time = parseFloat(document.getElementById('time').value) || 0;
                const timeUnit = document.getElementById('timeUnit').value;
                const timeInYears = timeUnit === 'years' ? time : time / 12;
                
                let total;
                if (this.mode === 'simple') {
                    total = principal * (1 + (rate / 100) * timeInYears);
                } else {
                    const frequency = parseInt(document.getElementById('frequency').value) || 1;
                    total = principal * Math.pow(1 + (rate / 100) / frequency, frequency * timeInYears);
                }
                
                const div = document.createElement('div');
                div.className = 'result-item fade-in';
                div.innerHTML = `
                    <span class="label">${rate}%:</span>
                    <span class="value">$${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                `;
                container.appendChild(div);
            });
        }
    };

    calculator.init();
});
