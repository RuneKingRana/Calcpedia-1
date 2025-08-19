document.addEventListener('DOMContentLoaded', () => {
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const startDayName = document.getElementById('startDayName');
    const endDayName = document.getElementById('endDayName');
    const calculateBtn = document.getElementById('calculateBtn');
    const swapBtn = document.getElementById('swapBtn');
    
    const yearsElement = document.getElementById('years');
    const monthsElement = document.getElementById('months');
    const daysElement = document.getElementById('days');
    
    const totalWeeksElement = document.getElementById('totalWeeks');
    const totalDaysElement = document.getElementById('totalDays');
    const totalHoursElement = document.getElementById('totalHours');
    const workingDaysElement = document.getElementById('workingDays');
    const weekendsElement = document.getElementById('weekends');
    const fullMoonsElement = document.getElementById('fullMoons');
    const sunrisesElement = document.getElementById('sunrises');
    const flightsElement = document.getElementById('flights');

    // Set max date to today for both inputs
    const today = new Date();
    const maxDate = today.toISOString().split('T')[0];
    startDateInput.max = maxDate;
    endDateInput.max = maxDate;

    // Update day names when dates are selected
    startDateInput.addEventListener('change', () => {
        updateDayName(startDateInput, startDayName);
    });

    endDateInput.addEventListener('change', () => {
        updateDayName(endDateInput, endDayName);
    });

    // Swap dates button
    swapBtn.addEventListener('click', () => {
        const tempDate = startDateInput.value;
        startDateInput.value = endDateInput.value;
        endDateInput.value = tempDate;

        updateDayName(startDateInput, startDayName);
        updateDayName(endDateInput, endDayName);

        swapBtn.classList.add('rotating');
        setTimeout(() => swapBtn.classList.remove('rotating'), 500);
    });

    calculateBtn.addEventListener('click', () => {
        if (!startDateInput.value || !endDateInput.value) {
            alert('Please select both dates');
            return;
        }

        const startDate = new Date(startDateInput.value);
        const endDate = new Date(endDateInput.value);

        if (endDate < startDate) {
            alert('End date must be after start date');
            return;
        }

        const difference = calculateDateDifference(startDate, endDate);
        
        // Animate numbers
        animateNumber(yearsElement, difference.years);
        animateNumber(monthsElement, difference.months);
        animateNumber(daysElement, difference.days);

        // Update time stats
        const timeStats = calculateTimeStats(startDate, endDate);
        animateNumber(totalWeeksElement, timeStats.weeks);
        animateNumber(totalDaysElement, timeStats.days);
        animateNumber(totalHoursElement, timeStats.hours);

        // Update business days
        const businessDays = calculateBusinessDays(startDate, endDate);
        animateNumber(workingDaysElement, businessDays.workingDays);
        animateNumber(weekendsElement, businessDays.weekends);

        // Update fun facts
        const funFacts = calculateFunFacts(startDate, endDate);
        animateNumber(fullMoonsElement, funFacts.fullMoons);
        animateNumber(sunrisesElement, funFacts.sunrises);
        animateNumber(flightsElement, funFacts.flights);

        // Add animation to calculate button
        calculateBtn.classList.add('clicked');
        setTimeout(() => calculateBtn.classList.remove('clicked'), 500);
    });
});

function updateDayName(input, element) {
    if (input.value) {
        const date = new Date(input.value);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        element.textContent = dayName;
    } else {
        element.textContent = 'Select a date';
    }
}

function calculateDateDifference(startDate, endDate) {
    let years = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth() - startDate.getMonth();
    let days = endDate.getDate() - startDate.getDate();

    if (days < 0) {
        months--;
        const lastMonth = new Date(endDate.getFullYear(), endDate.getMonth() - 1, startDate.getDate());
        days = Math.floor((endDate - lastMonth) / (1000 * 60 * 60 * 24));
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    return { years, months, days };
}

function calculateTimeStats(startDate, endDate) {
    const diffTime = Math.abs(endDate - startDate);
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    return {
        weeks: Math.floor(days / 7).toLocaleString(),
        days: days.toLocaleString(),
        hours: (days * 24).toLocaleString()
    };
}

function calculateBusinessDays(startDate, endDate) {
    let workingDays = 0;
    let weekends = 0;
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        const dayOfWeek = currentDate.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            weekends++;
        } else {
            workingDays++;
        }
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return {
        workingDays: workingDays.toLocaleString(),
        weekends: weekends.toLocaleString()
    };
}

function calculateFunFacts(startDate, endDate) {
    const diffTime = Math.abs(endDate - startDate);
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Full moons occur approximately every 29.53 days
    const fullMoons = Math.floor(days / 29.53);
    
    // One sunrise per day
    const sunrises = days;

    // Average commercial flight speed around Earth (at equator) takes about 47 hours
    const flights = Math.floor((days * 24) / 47);

    return {
        fullMoons: fullMoons.toLocaleString(),
        sunrises: sunrises.toLocaleString(),
        flights: flights.toLocaleString()
    };
}

function animateNumber(element, value) {
    element.classList.add('animate');
    element.textContent = value;
    setTimeout(() => element.classList.remove('animate'), 500);
}
