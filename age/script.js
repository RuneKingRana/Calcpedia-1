document.addEventListener('DOMContentLoaded', () => {
    const birthDateInput = document.getElementById('birthDate');
    const calculateBtn = document.getElementById('calculateBtn');
    const yearsElement = document.getElementById('years');
    const monthsElement = document.getElementById('months');
    const daysElement = document.getElementById('days');
    const totalDaysElement = document.getElementById('totalDays');
    const totalHoursElement = document.getElementById('totalHours');
    const totalMinutesElement = document.getElementById('totalMinutes');
    const heartbeatsElement = document.getElementById('heartbeats');
    const fullMoonsElement = document.getElementById('fullMoons');
    const sunrisesElement = document.getElementById('sunrises');
    const nextBirthdayElement = document.getElementById('nextBirthday');
    const nextBirthdayDayElement = document.getElementById('nextBirthdayDay');
    const birthdayCountdownElement = document.getElementById('birthdayCountdown');
    const birthDayNameElement = document.getElementById('birthDayName');

    // Set max date to today
    const today = new Date();
    birthDateInput.max = today.toISOString().split('T')[0];

    calculateBtn.addEventListener('click', () => {
        if (!birthDateInput.value) {
            alert('Please select your birth date');
            return;
        }

        const birthDate = new Date(birthDateInput.value);
        const ageDetails = calculateAge(birthDate);
        
        // Animate numbers
        animateNumber(yearsElement, ageDetails.years);
        animateNumber(monthsElement, ageDetails.months);
        animateNumber(daysElement, ageDetails.days);

        // Update time stats
        const timeStats = calculateTimeStats(birthDate);
        animateNumber(totalDaysElement.querySelector('.value'), timeStats.totalDays);
        animateNumber(totalHoursElement.querySelector('.value'), timeStats.totalHours);
        animateNumber(totalMinutesElement.querySelector('.value'), timeStats.totalMinutes);

        // Update fun facts
        const funFacts = calculateFunFacts(birthDate);
        animateNumber(heartbeatsElement, funFacts.heartbeats);
        animateNumber(fullMoonsElement, funFacts.fullMoons);
        animateNumber(sunrisesElement, funFacts.sunrises);

        // Update birth day name
        const birthDayName = birthDate.toLocaleDateString('en-US', { weekday: 'long' });
        birthDayNameElement.textContent = birthDayName;

        // Update next birthday
        const nextBirthday = calculateNextBirthday(birthDate);
        nextBirthdayElement.textContent = nextBirthday.date;
        nextBirthdayDayElement.textContent = nextBirthday.dayName;
        birthdayCountdownElement.textContent = nextBirthday.countdown;

        // Add animation to calculate button
        calculateBtn.classList.add('clicked');
        setTimeout(() => calculateBtn.classList.remove('clicked'), 500);
    });
});

function calculateAge(birthDate) {
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
        months--;
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, birthDate.getDate());
        days = Math.floor((today - lastMonth) / (1000 * 60 * 60 * 24));
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    return { years, months, days };
}

function calculateTimeStats(birthDate) {
    const today = new Date();
    const diffTime = Math.abs(today - birthDate);
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;

    return {
        totalDays: totalDays.toLocaleString(),
        totalHours: totalHours.toLocaleString(),
        totalMinutes: totalMinutes.toLocaleString()
    };
}

function calculateFunFacts(birthDate) {
    const today = new Date();
    const diffTime = Math.abs(today - birthDate);
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Average heartbeats per day (70 beats per minute)
    const heartbeats = Math.floor(totalDays * 24 * 60 * 70);
    
    // Full moons occur approximately every 29.53 days
    const fullMoons = Math.floor(totalDays / 29.53);
    
    // One sunrise per day
    const sunrises = totalDays;

    return {
        heartbeats: heartbeats.toLocaleString(),
        fullMoons: fullMoons.toLocaleString(),
        sunrises: sunrises.toLocaleString()
    };
}

function calculateNextBirthday(birthDate) {
    const today = new Date();
    let nextBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
    
    if (nextBirthday < today) {
        nextBirthday.setFullYear(today.getFullYear() + 1);
    }

    const daysUntilBirthday = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));
    
    return {
        date: nextBirthday.toLocaleDateString('en-US', { 
            month: 'long', 
            day: 'numeric', 
            year: 'numeric' 
        }),
        dayName: nextBirthday.toLocaleDateString('en-US', { 
            weekday: 'long' 
        }),
        countdown: `${daysUntilBirthday} days away`
    };
}

function animateNumber(element, value) {
    element.classList.add('animate');
    element.textContent = value;
    setTimeout(() => element.classList.remove('animate'), 500);
}
