document.addEventListener('DOMContentLoaded', () => {
    const statsCalculator = {
        data: [],
        chart: null,
        currentChartType: 'histogram',

        init() {
            this.setupEventListeners();
            this.initChart();
        },

        setupEventListeners() {
            document.getElementById('dataInput').addEventListener('input', () => this.processInput());
            document.getElementById('clearBtn').addEventListener('click', () => this.clearData());
            document.getElementById('sampleDataBtn').addEventListener('click', () => this.loadSampleData());
            document.getElementById('pasteBtn').addEventListener('click', () => this.pasteFromClipboard());
            
            document.querySelectorAll('.viz-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.viz-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.currentChartType = btn.dataset.chart;
                    this.updateChart();
                });
            });
        },

        initChart() {
            const ctx = document.getElementById('statsChart').getContext('2d');
            this.chart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Frequency',
                        data: [],
                        backgroundColor: 'rgba(0, 255, 221, 0.5)',
                        borderColor: 'rgba(0, 255, 221, 1)',
                        borderWidth: 1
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
                                color: '#ffffff'
                            }
                        }
                    }
                }
            });
        },

        processInput() {
            const input = document.getElementById('dataInput').value;
            this.data = input
                .split(/[,\s\n]+/)
                .map(num => parseFloat(num.trim()))
                .filter(num => !isNaN(num));

            this.updateStats();
            this.updateChart();
            this.updateInsights();
        },

        updateStats() {
            if (this.data.length === 0) {
                this.resetStats();
                return;
            }

            document.getElementById('dataCount').textContent = `${this.data.length} numbers`;
            document.getElementById('dataRange').textContent = `Range: ${Math.min(...this.data)} to ${Math.max(...this.data)}`;

            // Basic Statistics
            document.getElementById('mean').textContent = this.calculateMean().toFixed(2);
            document.getElementById('median').textContent = this.calculateMedian().toFixed(2);
            document.getElementById('mode').textContent = this.calculateMode();

            // Dispersion
            document.getElementById('stdDev').textContent = this.calculateStdDev().toFixed(2);
            document.getElementById('variance').textContent = this.calculateVariance().toFixed(2);
            document.getElementById('range').textContent = this.calculateRange().toFixed(2);

            // Percentiles
            document.getElementById('q1').textContent = this.calculatePercentile(25).toFixed(2);
            document.getElementById('q2').textContent = this.calculatePercentile(50).toFixed(2);
            document.getElementById('q3').textContent = this.calculatePercentile(75).toFixed(2);
        },

        updateChart() {
            if (this.data.length === 0) {
                this.chart.data.labels = [];
                this.chart.data.datasets[0].data = [];
                this.chart.update();
                return;
            }

            switch (this.currentChartType) {
                case 'histogram':
                    this.updateHistogram();
                    break;
                case 'box':
                    this.updateBoxPlot();
                    break;
                case 'scatter':
                    this.updateScatterPlot();
                    break;
            }
        },

        updateHistogram() {
            const min = Math.min(...this.data);
            const max = Math.max(...this.data);
            const binCount = Math.min(10, Math.ceil(Math.sqrt(this.data.length)));
            const binWidth = (max - min) / binCount;
            
            const bins = Array(binCount).fill(0);
            this.data.forEach(num => {
                const binIndex = Math.min(Math.floor((num - min) / binWidth), binCount - 1);
                bins[binIndex]++;
            });

            const labels = Array(binCount).fill(0).map((_, i) => 
                `${(min + i * binWidth).toFixed(1)} - ${(min + (i + 1) * binWidth).toFixed(1)}`
            );

            this.chart.type = 'bar';
            this.chart.data.labels = labels;
            this.chart.data.datasets[0].data = bins;
            this.chart.data.datasets[0].label = 'Frequency';
            this.chart.update();
        },

        updateBoxPlot() {
            const sorted = [...this.data].sort((a, b) => a - b);
            const q1 = this.calculatePercentile(25);
            const q2 = this.calculatePercentile(50);
            const q3 = this.calculatePercentile(75);
            const min = Math.min(...this.data);
            const max = Math.max(...this.data);

            this.chart.type = 'boxplot';
            this.chart.data.labels = ['Distribution'];
            this.chart.data.datasets[0].data = [{
                q1, q2, q3,
                whiskerMin: min,
                whiskerMax: max
            }];
            this.chart.update();
        },

        updateScatterPlot() {
            this.chart.type = 'scatter';
            this.chart.data.labels = [];
            this.chart.data.datasets[0].data = this.data.map((value, index) => ({
                x: index + 1,
                y: value
            }));
            this.chart.data.datasets[0].label = 'Values';
            this.chart.update();
        },

        updateInsights() {
            if (this.data.length === 0) {
                document.getElementById('insights').textContent = 'Enter data to see insights';
                return;
            }

            const mean = this.calculateMean();
            const stdDev = this.calculateStdDev();
            const skewness = this.calculateSkewness();
            const kurtosis = this.calculateKurtosis();

            let insights = [];
            
            // Distribution insights
            if (Math.abs(skewness) < 0.5) {
                insights.push('The data appears to be approximately symmetric.');
            } else if (skewness > 0) {
                insights.push('The data is positively skewed (right-tailed).');
            } else {
                insights.push('The data is negatively skewed (left-tailed).');
            }

            // Spread insights
            const cv = (stdDev / mean) * 100;
            if (cv < 30) {
                insights.push('The data shows relatively low variability.');
            } else if (cv > 70) {
                insights.push('The data shows high variability.');
            }

            // Outliers
            const outliers = this.detectOutliers();
            if (outliers.length > 0) {
                insights.push(`Detected ${outliers.length} potential outlier(s).`);
            }

            document.getElementById('insights').innerHTML = insights.map(i => `<p>${i}</p>`).join('');
        },

        calculateMean() {
            return this.data.reduce((sum, num) => sum + num, 0) / this.data.length;
        },

        calculateMedian() {
            const sorted = [...this.data].sort((a, b) => a - b);
            const mid = Math.floor(sorted.length / 2);
            return sorted.length % 2 === 0
                ? (sorted[mid - 1] + sorted[mid]) / 2
                : sorted[mid];
        },

        calculateMode() {
            const counts = {};
            let maxCount = 0;
            let modes = [];

            this.data.forEach(num => {
                counts[num] = (counts[num] || 0) + 1;
                if (counts[num] > maxCount) {
                    maxCount = counts[num];
                    modes = [num];
                } else if (counts[num] === maxCount) {
                    modes.push(num);
                }
            });

            return modes.length === this.data.length
                ? 'No mode'
                : modes.map(n => n.toFixed(2)).join(', ');
        },

        calculateVariance() {
            const mean = this.calculateMean();
            return this.data.reduce((sum, num) => sum + Math.pow(num - mean, 2), 0) / this.data.length;
        },

        calculateStdDev() {
            return Math.sqrt(this.calculateVariance());
        },

        calculateRange() {
            return Math.max(...this.data) - Math.min(...this.data);
        },

        calculatePercentile(p) {
            const sorted = [...this.data].sort((a, b) => a - b);
            const index = (p / 100) * (sorted.length - 1);
            const lower = Math.floor(index);
            const upper = Math.ceil(index);
            const weight = index - lower;
            return sorted[lower] * (1 - weight) + sorted[upper] * weight;
        },

        calculateSkewness() {
            const mean = this.calculateMean();
            const stdDev = this.calculateStdDev();
            const n = this.data.length;
            
            return (1 / n) * this.data.reduce((sum, num) => 
                sum + Math.pow((num - mean) / stdDev, 3), 0
            );
        },

        calculateKurtosis() {
            const mean = this.calculateMean();
            const stdDev = this.calculateStdDev();
            const n = this.data.length;
            
            return (1 / n) * this.data.reduce((sum, num) => 
                sum + Math.pow((num - mean) / stdDev, 4), 0
            ) - 3;
        },

        detectOutliers() {
            const q1 = this.calculatePercentile(25);
            const q3 = this.calculatePercentile(75);
            const iqr = q3 - q1;
            const lowerBound = q1 - 1.5 * iqr;
            const upperBound = q3 + 1.5 * iqr;
            
            return this.data.filter(num => num < lowerBound || num > upperBound);
        },

        resetStats() {
            document.getElementById('dataCount').textContent = '0 numbers';
            document.getElementById('dataRange').textContent = 'Range: -';
            
            ['mean', 'median', 'mode', 'stdDev', 'variance', 'range', 'q1', 'q2', 'q3'].forEach(id => {
                document.getElementById(id).textContent = '-';
            });
        },

        clearData() {
            document.getElementById('dataInput').value = '';
            this.data = [];
            this.updateStats();
            this.updateChart();
            this.updateInsights();
        },

        loadSampleData() {
            const samples = [
                [12, 15, 18, 22, 25, 28, 30, 35, 38, 40, 42, 45, 48, 50],
                [10, 15, 15, 20, 20, 20, 25, 25, 30, 30, 35, 40],
                [5, 8, 10, 12, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40]
            ];
            const randomSample = samples[Math.floor(Math.random() * samples.length)];
            document.getElementById('dataInput').value = randomSample.join(', ');
            this.processInput();
        },

        async pasteFromClipboard() {
            try {
                const text = await navigator.clipboard.readText();
                document.getElementById('dataInput').value = text;
                this.processInput();
            } catch (err) {
                console.error('Failed to read clipboard:', err);
            }
        }
    };

    statsCalculator.init();
});
