document.addEventListener('DOMContentLoaded', () => {
    const sourceTime = document.getElementById('sourceTime');
    const sourceAmPm = document.getElementById('sourceAmPm');
    const sourceTimezone = document.getElementById('sourceTimezone');
    const targetTimezone = document.getElementById('targetTimezone');
    const currentTimeBtn = document.getElementById('currentTimeBtn');
    const convertBtn = document.getElementById('convertBtn');
    const swapBtn = document.getElementById('swapBtn');
    const sourceDisplay = document.getElementById('sourceDisplay');
    const targetDisplay = document.getElementById('targetDisplay');
    const sourceCity = document.getElementById('sourceCity');
    const targetCity = document.getElementById('targetCity');
    const hourDiff = document.getElementById('hourDiff');
    const minuteDiff = document.getElementById('minuteDiff');
    const sourceDayPeriod = document.getElementById('sourceDayPeriod');
    const targetDayPeriod = document.getElementById('targetDayPeriod');
    const dateDiff = document.getElementById('dateDiff');
    const quickTimes = document.getElementById('quickTimes');
    const diffStatus = document.getElementById('diffStatus');

    // Get all available timezones
    const timezones = Intl.supportedValuesOf('timeZone').map(zone => {
        const label = zone.replace(/_/g, ' ').replace(/\//g, ' / ');
        const now = new Date();
        const offset = new Intl.DateTimeFormat('en-US', {
            timeZone: zone,
            timeZoneName: 'longOffset'
        }).format(now).split(' ').pop();
        return {
            value: zone,
            label: `${label} (${offset})`
        };
    }).sort((a, b) => a.label.localeCompare(b.label));

    // Populate timezone dropdowns
    timezones.forEach(tz => {
        sourceTimezone.add(new Option(tz.label, tz.value));
        targetTimezone.add(new Option(tz.label, tz.value));
    });

    // Set default timezones
    sourceTimezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
    targetTimezone.value = 'UTC';

    // Use current time button
    currentTimeBtn.addEventListener('click', () => {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        sourceTime.value = `${String(hours % 12 || 12).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        sourceAmPm.value = hours >= 12 ? 'PM' : 'AM';
        convertTime();
    });

    // Swap button
    swapBtn.addEventListener('click', () => {
        const tempZone = sourceTimezone.value;
        sourceTimezone.value = targetTimezone.value;
        targetTimezone.value = tempZone;

        convertTime();
        swapBtn.classList.add('rotating');
        setTimeout(() => swapBtn.classList.remove('rotating'), 500);
    });

    // Convert button
    convertBtn.addEventListener('click', convertTime);

    // Auto-convert on input change
    [sourceTime, sourceAmPm, sourceTimezone, targetTimezone].forEach(element => {
        element.addEventListener('change', convertTime);
    });

    function convertTime() {
        if (!sourceTime.value) {
            alert('Please enter a time');
            return;
        }

        // Parse source time
        const [hours, minutes] = sourceTime.value.split(':');
        let sourceHours = parseInt(hours);
        if (sourceAmPm.value === 'PM' && sourceHours !== 12) sourceHours += 12;
        if (sourceAmPm.value === 'AM' && sourceHours === 12) sourceHours = 0;

        // Create date objects
        const sourceDate = new Date();
        sourceDate.setHours(sourceHours, parseInt(minutes), 0, 0);

        // Convert to target timezone
        const sourceStr = sourceDate.toLocaleString('en-US', {
            timeZone: sourceTimezone.value,
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        
        const targetStr = sourceDate.toLocaleString('en-US', {
            timeZone: targetTimezone.value,
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });

        // Update displays with animation
        updateTimeDisplay(sourceDisplay, sourceStr);
        updateTimeDisplay(targetDisplay, targetStr);

        // Update city names
        sourceCity.textContent = getTimezoneCity(sourceTimezone.value);
        targetCity.textContent = getTimezoneCity(targetTimezone.value);

        // Calculate and display time difference
        const timeDiff = calculateTimeDifference(sourceTimezone.value, targetTimezone.value);
        hourDiff.textContent = Math.abs(timeDiff.hours);
        minuteDiff.textContent = Math.abs(timeDiff.minutes);

        // Update day/night periods
        updateDayPeriod(sourceDayPeriod, sourceHours);
        updateDayPeriod(targetDayPeriod, getTargetHours(sourceHours, timeDiff.hours));

        // Check if dates are different
        updateDateDifference(sourceTimezone.value, targetTimezone.value);

        // Update quick conversions
        updateQuickConversions(sourceTime.value, sourceAmPm.value, sourceTimezone.value);

        // Button animation
        convertBtn.classList.add('clicked');
        setTimeout(() => convertBtn.classList.remove('clicked'), 500);
    }

    function updateTimeDisplay(element, timeStr) {
        element.classList.add('animate');
        element.textContent = timeStr;
        setTimeout(() => element.classList.remove('animate'), 500);
    }

    function getTimezoneCity(timezone) {
        return timezone.split('/').pop().replace('_', ' ');
    }

    function calculateTimeDifference(source, target) {
        // Create a fixed date to compare both timezones
        const date = new Date();
        
        // Get time in source timezone
        const sourceTime = new Date(date.toLocaleString('en-US', { timeZone: source }));
        
        // Get time in target timezone
        const targetTime = new Date(date.toLocaleString('en-US', { timeZone: target }));
        
        // Calculate difference in minutes
        let diffMinutes = (targetTime - sourceTime) / (1000 * 60);
        
        // Convert to hours and minutes
        const hours = Math.floor(Math.abs(diffMinutes) / 60);
        const minutes = Math.abs(diffMinutes) % 60;
        
        // Update the difference status text
        if (diffMinutes === 0) {
            diffStatus.textContent = 'Same time';
            diffStatus.className = 'status-text';
        } else if (diffMinutes < 0) {
            diffStatus.textContent = 'Source is ahead of target';
            diffStatus.className = 'status-text ahead';
        } else {
            diffStatus.textContent = 'Source is behind the target';
            diffStatus.className = 'status-text behind';
        }
        
        return {
            hours: hours,
            minutes: Math.round(minutes)
        };
    }

    function updateDayPeriod(element, hours) {
        if (hours >= 6 && hours < 18) {
            element.textContent = 'Day';
            element.style.color = '#FFD700';
        } else {
            element.textContent = 'Night';
            element.style.color = '#7F7FFF';
        }
    }

    function getTargetHours(sourceHours, diffHours) {
        let targetHours = sourceHours + diffHours;
        if (targetHours >= 24) targetHours -= 24;
        if (targetHours < 0) targetHours += 24;
        return targetHours;
    }

    function updateDateDifference(source, target) {
        const now = new Date();
        
        // Get dates in both timezones
        const sourceDate = new Date(now.toLocaleString('en-US', { timeZone: source }));
        const targetDate = new Date(now.toLocaleString('en-US', { timeZone: target }));
        
        // Compare dates
        const sourceDayOfMonth = sourceDate.getDate();
        const targetDayOfMonth = targetDate.getDate();
        
        if (sourceDayOfMonth === targetDayOfMonth) {
            dateDiff.textContent = 'Same day';
        } else if (targetDayOfMonth > sourceDayOfMonth) {
            dateDiff.textContent = 'Next day';
        } else {
            dateDiff.textContent = 'Previous day';
        }
    }

    function updateQuickConversions(time, ampm, sourceZone) {
        quickTimes.innerHTML = '';
        const majorCities = [
            { city: 'New York', zone: 'America/New_York' },
            { city: 'London', zone: 'Europe/London' },
            { city: 'Tokyo', zone: 'Asia/Tokyo' }
        ];

        const [hours, minutes] = time.split(':');
        let sourceHours = parseInt(hours);
        if (ampm === 'PM' && sourceHours !== 12) sourceHours += 12;
        if (ampm === 'AM' && sourceHours === 12) sourceHours = 0;

        const sourceDate = new Date();
        sourceDate.setHours(sourceHours, parseInt(minutes), 0, 0);

        majorCities.forEach(city => {
            if (city.zone !== sourceZone) {
                const cityTime = sourceDate.toLocaleString('en-US', {
                    timeZone: city.zone,
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });

                const div = document.createElement('div');
                div.className = 'quick-time';
                div.innerHTML = `
                    <span class="city">${city.city}</span>
                    <span class="time">${cityTime}</span>
                `;
                quickTimes.appendChild(div);
            }
        });
    }
});
