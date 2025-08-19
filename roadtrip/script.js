document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle
    const themeSwitch = document.getElementById('themeSwitch');
    themeSwitch.addEventListener('change', () => {
        document.body.setAttribute('data-theme', themeSwitch.checked ? 'light' : 'dark');
    });

    // Unit Toggle
    const unitButtons = document.querySelectorAll('.unit-toggle button');
    unitButtons.forEach(button => {
        button.addEventListener('click', () => {
            unitButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            convertDistance();
        });
    });

    // Vehicle Selection
    const vehicleButtons = document.querySelectorAll('.vehicle-btn');
    vehicleButtons.forEach(button => {
        button.addEventListener('click', () => {
            vehicleButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });

    // Add Toll Button
    const addTollBtn = document.getElementById('addToll');
    const tollList = document.getElementById('tollList');

    addTollBtn.addEventListener('click', () => {
        const tollEntry = document.createElement('div');
        tollEntry.className = 'toll-entry';
        tollEntry.innerHTML = `
            <input type="number" placeholder="Toll amount" class="toll-amount">
            <button class="remove-toll"><i class="fas fa-times"></i></button>
        `;
        tollList.appendChild(tollEntry);

        // Add remove functionality to new toll entry
        const removeBtn = tollEntry.querySelector('.remove-toll');
        removeBtn.addEventListener('click', () => tollEntry.remove());
    });

    // Calculate Button
    const calculateBtn = document.getElementById('calculateBtn');
    calculateBtn.addEventListener('click', calculateTripCost);

    // Save Trip Button
    const saveTrip = document.getElementById('saveTrip');
    saveTrip.addEventListener('click', saveTripDetails);

    // Share Trip Button
    const shareTrip = document.getElementById('shareTrip');
    shareTrip.addEventListener('click', shareTripDetails);
});

function convertDistance() {
    const distance = document.getElementById('distance');
    const unitButtons = document.querySelectorAll('.unit-toggle button');
    const activeUnit = Array.from(unitButtons).find(btn => btn.classList.contains('active')).dataset.unit;
    
    if (distance.value) {
        if (activeUnit === 'miles') {
            distance.value = (parseFloat(distance.value) * 1.60934).toFixed(2);
        } else {
            distance.value = (parseFloat(distance.value) / 1.60934).toFixed(2);
        }
    }
}

function calculateTripCost() {
    // Get input values
    const distance = parseFloat(document.getElementById('distance').value) || 0;
    const fuelPrice = parseFloat(document.getElementById('fuelPrice').value) || 0;
    const vehicle = document.querySelector('.vehicle-btn.active');
    const efficiency = parseFloat(vehicle.dataset.efficiency);
    const vehicleType = vehicle.querySelector('span').textContent;
    const currency = document.getElementById('currency').value;
    const currencySymbol = getCurrencySymbol(currency);

    // Calculate fuel cost based on vehicle type
    let fuelRequired, fuelCost;
    if (vehicleType === 'Electric') {
        // For electric vehicles, calculate in kWh
        const kwhPrice = fuelPrice * 0.12; // Assuming electricity cost is 12% of fuel price
        fuelRequired = distance / efficiency; // in kWh
        fuelCost = fuelRequired * kwhPrice;
    } else {
        // For regular vehicles
        fuelRequired = distance / efficiency;
        fuelCost = fuelRequired * fuelPrice;
    }

    // Calculate toll cost
    const tollInputs = document.querySelectorAll('.toll-amount');
    const tollCost = Array.from(tollInputs)
        .reduce((sum, input) => sum + (parseFloat(input.value) || 0), 0);

    // Calculate additional costs
    let additionalCost = 0;
    if (document.getElementById('includeFood').checked) {
        additionalCost += calculateFoodCost(distance);
    }
    if (document.getElementById('includeBreaks').checked) {
        additionalCost += calculateBreaksCost(distance);
    }
    if (document.getElementById('includeEmergency').checked) {
        additionalCost += calculateEmergencyFund(fuelCost + tollCost);
    }
    if (document.getElementById('returnTrip').checked) {
        additionalCost *= 2;
    }

    // Calculate total cost
    const totalCost = fuelCost + tollCost + additionalCost;

    // Update results
    document.getElementById('fuelCost').textContent = `${currencySymbol}${fuelCost.toFixed(2)}`;
    document.getElementById('tollCost').textContent = `${currencySymbol}${tollCost.toFixed(2)}`;
    document.getElementById('additionalCost').textContent = `${currencySymbol}${additionalCost.toFixed(2)}`;
    document.getElementById('totalCost').textContent = `${currencySymbol}${totalCost.toFixed(2)}`;

    // Update trip statistics
    updateTripStatistics(distance, fuelRequired, vehicleType);

    // Update environmental impact
    updateEnvironmentalImpact(fuelRequired, vehicleType);

    // Show results section
    document.querySelector('.results-section').style.display = 'block';

    // Update chart
    updateCostBreakdownChart(fuelCost, tollCost, additionalCost);

    // Add animation to results
    animateResults();
}

function calculateFoodCost(distance) {
    const stopsNeeded = Math.ceil(distance / 200); // One food stop every 200 km
    const costPerStop = 500; // Average cost per food stop
    return stopsNeeded * costPerStop;
}

function calculateBreaksCost(distance) {
    const breaksNeeded = Math.ceil(distance / 300); // One break every 300 km
    const costPerBreak = 200; // Average cost per break
    return breaksNeeded * costPerBreak;
}

function calculateEmergencyFund(baseCost) {
    return baseCost * 0.1; // 10% of base cost for emergency
}

function updateTripStatistics(distance, fuelRequired, vehicleType) {
    // Calculate average speed based on vehicle type
    const speeds = {
        'Motorcycle': 70,
        'Hatchback': 60,
        'Sedan': 65,
        'SUV': 60,
        'Pickup': 55,
        'Off-Road': 50,
        'Heavy Truck': 45,
        'Electric': 65,
        'Hybrid': 65
    };
    const avgSpeed = speeds[vehicleType] || 60;
    
    const timeInHours = distance / avgSpeed;
    const hours = Math.floor(timeInHours);
    const minutes = Math.round((timeInHours - hours) * 60);
    
    document.getElementById('estimatedTime').textContent = `${hours}h ${minutes}m`;
    document.getElementById('fuelRequired').textContent = vehicleType === 'Electric' ? 
        `${fuelRequired.toFixed(2)} kWh` : 
        `${fuelRequired.toFixed(2)}L`;
    document.getElementById('restStops').textContent = Math.ceil(distance / 300);
    document.getElementById('foodStops').textContent = Math.ceil(distance / 200);
}

function updateEnvironmentalImpact(fuelRequired, vehicleType) {
    let co2Emissions;
    
    if (vehicleType === 'Electric') {
        // Average CO2 emissions for electricity generation: 0.5 kg per kWh
        co2Emissions = fuelRequired * 0.5;
    } else if (vehicleType === 'Hybrid') {
        // Hybrid vehicles emit about 30% less than regular vehicles
        co2Emissions = (fuelRequired * 2.31) * 0.7;
    } else {
        // Regular vehicles: 2.31 kg per liter of fuel
        co2Emissions = fuelRequired * 2.31;
    }
    
    // Average tree absorbs 22 kg of CO2 per year
    const treesNeeded = Math.ceil(co2Emissions / 22);
    
    document.getElementById('co2Emissions').textContent = `${co2Emissions.toFixed(2)} kg`;
    document.getElementById('treesNeeded').textContent = `${treesNeeded} trees`;
}

function updateCostBreakdownChart(fuelCost, tollCost, additionalCost) {
    const ctx = document.getElementById('costBreakdownChart').getContext('2d');
    
    if (window.costChart) {
        window.costChart.destroy();
    }
    
    window.costChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Fuel Cost', 'Toll Cost', 'Additional Costs'],
            datasets: [{
                data: [fuelCost, tollCost, additionalCost],
                backgroundColor: ['#00fff2', '#ff00f7', '#7700ff'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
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

function getCurrencySymbol(currency) {
    const symbols = {
        'INR': '₹',
        'USD': '$',
        'EUR': '€'
    };
    return symbols[currency] || currency;
}

function animateResults() {
    const cards = document.querySelectorAll('.cost-card');
    cards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.5s ease forwards ${index * 0.1}s`;
    });
}

function saveTripDetails() {
    const tripData = {
        distance: document.getElementById('distance').value,
        vehicle: document.querySelector('.vehicle-btn.active').querySelector('span').textContent,
        totalCost: document.getElementById('totalCost').textContent,
        date: new Date().toLocaleDateString()
    };

    const savedTrips = JSON.parse(localStorage.getItem('savedTrips') || '[]');
    savedTrips.push(tripData);
    localStorage.setItem('savedTrips', JSON.stringify(savedTrips));

    updateSavedTrips();
    showNotification('Trip saved successfully!');
}

function updateSavedTrips() {
    const savedTrips = JSON.parse(localStorage.getItem('savedTrips') || '[]');
    const tripsList = document.getElementById('savedTrips');
    
    tripsList.innerHTML = savedTrips.map(trip => `
        <div class="saved-trip-card">
            <div class="trip-info">
                <span>${trip.date}</span>
                <strong>${trip.distance} km</strong>
                <span>${trip.vehicle}</span>
            </div>
            <div class="trip-cost">${trip.totalCost}</div>
        </div>
    `).join('');
}

function shareTripDetails() {
    const tripDetails = {
        distance: document.getElementById('distance').value,
        totalCost: document.getElementById('totalCost').textContent,
        fuelRequired: document.getElementById('fuelRequired').textContent,
        co2Emissions: document.getElementById('co2Emissions').textContent
    };

    const text = `🚗 Road Trip Details:\n
Distance: ${tripDetails.distance} km
Total Cost: ${tripDetails.totalCost}
Fuel Required: ${tripDetails.fuelRequired}
CO2 Emissions: ${tripDetails.co2Emissions}`;

    if (navigator.share) {
        navigator.share({
            title: 'Road Trip Cost Details',
            text: text
        }).catch(console.error);
    } else {
        navigator.clipboard.writeText(text)
            .then(() => showNotification('Trip details copied to clipboard!'))
            .catch(console.error);
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}
