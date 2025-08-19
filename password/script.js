document.addEventListener('DOMContentLoaded', () => {
    const passwordChecker = {
        commonPasswords: [
            'password', '123456', 'qwerty', 'admin', 'letmein',
            'welcome', 'monkey', 'football', 'abc123', 'password123'
        ],

        init() {
            this.passwordInput = document.getElementById('password');
            this.toggleBtn = document.querySelector('.toggle-password');
            this.meterFill = document.querySelector('.meter-fill');
            this.strengthLabel = document.querySelector('.strength-label');
            this.generateBtn = document.getElementById('generateBtn');
            
            this.setupEventListeners();
        },

        setupEventListeners() {
            this.passwordInput.addEventListener('input', () => this.checkPassword());
            this.toggleBtn.addEventListener('click', () => this.togglePasswordVisibility());
            this.generateBtn.addEventListener('click', () => this.generatePassword());
        },

        checkPassword() {
            const password = this.passwordInput.value;
            const score = this.calculateScore(password);
            this.updateMeter(score);
            this.updateRequirements(password);
            this.updateAnalysis(password);
            this.updateSuggestions(password);
        },

        calculateScore(password) {
            let score = 0;
            
            // Length check
            if (password.length >= 8) score += 20;
            if (password.length >= 12) score += 10;
            if (password.length >= 16) score += 10;
            
            // Character types
            if (/[A-Z]/.test(password)) score += 10;
            if (/[a-z]/.test(password)) score += 10;
            if (/[0-9]/.test(password)) score += 10;
            if (/[^A-Za-z0-9]/.test(password)) score += 15;
            
            // Complexity
            if (/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,}$/.test(password)) {
                score += 15;
            }
            
            // Common password check
            if (this.commonPasswords.includes(password.toLowerCase())) {
                score = 0;
            }

            return Math.min(score, 100);
        },

        updateMeter(score) {
            this.meterFill.style.width = `${score}%`;
            this.meterFill.className = 'meter-fill';
            
            if (score >= 80) {
                this.meterFill.classList.add('perfect');
                this.strengthLabel.textContent = 'Perfect!';
            } else if (score >= 60) {
                this.meterFill.classList.add('strong');
                this.strengthLabel.textContent = 'Strong';
            } else if (score >= 40) {
                this.meterFill.classList.add('medium');
                this.strengthLabel.textContent = 'Medium';
            } else {
                this.meterFill.classList.add('weak');
                this.strengthLabel.textContent = 'Weak';
            }
        },

        updateRequirements(password) {
            const requirements = {
                length: password.length >= 8,
                uppercase: /[A-Z]/.test(password),
                lowercase: /[a-z]/.test(password),
                number: /[0-9]/.test(password),
                special: /[^A-Za-z0-9]/.test(password),
                nocommon: !this.commonPasswords.includes(password.toLowerCase())
            };

            for (const [req, valid] of Object.entries(requirements)) {
                const element = document.querySelector(`[data-requirement="${req}"]`);
                element.classList.toggle('valid', valid);
            }
        },

        updateAnalysis(password) {
            // Crack time estimation
            let crackTime = this.estimateCrackTime(password);
            document.getElementById('crackTime').textContent = crackTime;

            // Entropy calculation
            let entropy = this.calculateEntropy(password);
            document.getElementById('entropy').textContent = `${entropy.toFixed(1)} bits`;

            // Pattern detection
            let pattern = this.detectPattern(password);
            document.getElementById('pattern').textContent = pattern;
        },

        estimateCrackTime(password) {
            const length = password.length;
            const hasUpper = /[A-Z]/.test(password);
            const hasLower = /[a-z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecial = /[^A-Za-z0-9]/.test(password);
            
            let possibleChars = 0;
            if (hasUpper) possibleChars += 26;
            if (hasLower) possibleChars += 26;
            if (hasNumber) possibleChars += 10;
            if (hasSpecial) possibleChars += 32;
            
            const combinations = Math.pow(possibleChars, length);
            const guessesPerSecond = 1000000000; // Assume 1 billion guesses per second
            const seconds = combinations / guessesPerSecond;
            
            if (seconds < 1) return 'Instantly';
            if (seconds < 60) return `${Math.round(seconds)} seconds`;
            if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
            if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
            if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
            return `${Math.round(seconds / 31536000)} years`;
        },

        calculateEntropy(password) {
            const length = password.length;
            let poolSize = 0;
            
            if (/[a-z]/.test(password)) poolSize += 26;
            if (/[A-Z]/.test(password)) poolSize += 26;
            if (/[0-9]/.test(password)) poolSize += 10;
            if (/[^A-Za-z0-9]/.test(password)) poolSize += 32;
            
            return length * Math.log2(poolSize);
        },

        detectPattern(password) {
            if (password.length === 0) return '-';
            if (/^[0-9]+$/.test(password)) return 'Numbers only';
            if (/^[a-zA-Z]+$/.test(password)) return 'Letters only';
            if (/^[a-z]+$/.test(password)) return 'Lowercase only';
            if (/^[A-Z]+$/.test(password)) return 'Uppercase only';
            if (/^[a-zA-Z0-9]+$/.test(password)) return 'Alphanumeric';
            return 'Mixed characters';
        },

        updateSuggestions(password) {
            const suggestions = [];
            
            if (password.length < 12) {
                suggestions.push('Make your password longer (at least 12 characters)');
            }
            if (!/[A-Z]/.test(password)) {
                suggestions.push('Add uppercase letters');
            }
            if (!/[a-z]/.test(password)) {
                suggestions.push('Add lowercase letters');
            }
            if (!/[0-9]/.test(password)) {
                suggestions.push('Add numbers');
            }
            if (!/[^A-Za-z0-9]/.test(password)) {
                suggestions.push('Add special characters');
            }
            if (this.commonPasswords.includes(password.toLowerCase())) {
                suggestions.push('This is a commonly used password. Choose something unique.');
            }
            
            const suggestionsContainer = document.getElementById('suggestions');
            if (suggestions.length === 0) {
                suggestionsContainer.innerHTML = '<div class="suggestion-item">Your password looks good!</div>';
            } else {
                suggestionsContainer.innerHTML = suggestions
                    .map(s => `<div class="suggestion-item">${s}</div>`)
                    .join('');
            }
        },

        togglePasswordVisibility() {
            const type = this.passwordInput.type === 'password' ? 'text' : 'password';
            this.passwordInput.type = type;
            this.toggleBtn.innerHTML = `<i class="fas fa-eye${type === 'password' ? '' : '-slash'}"></i>`;
        },

        generatePassword() {
            const length = parseInt(document.getElementById('genLength').value);
            const includeNumbers = document.getElementById('genNumbers').checked;
            const includeSymbols = document.getElementById('genSymbols').checked;
            
            let chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
            if (includeNumbers) chars += '0123456789';
            if (includeSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
            
            let password = '';
            for (let i = 0; i < length; i++) {
                password += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            
            this.passwordInput.value = password;
            this.checkPassword();

            // Animate the button
            this.generateBtn.classList.add('generated');
            setTimeout(() => this.generateBtn.classList.remove('generated'), 300);
        }
    };

    passwordChecker.init();
});
