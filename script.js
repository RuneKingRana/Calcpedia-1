document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const navbarToggle = document.querySelector('.navbar-toggle');
    const navbarMenu = document.querySelector('.navbar-menu');
    
    if (navbarToggle && navbarMenu) {
        navbarToggle.addEventListener('click', () => {
            navbarToggle.classList.toggle('active');
            navbarMenu.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navbarToggle.contains(e.target) && !navbarMenu.contains(e.target)) {
                navbarToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
            }
        });

        // Close menu when clicking on a link
        navbarMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navbarToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
            });
        });
    }

    // Add particle effects to the logo
    const logoContainer = document.querySelector('.logo-container');
    if (logoContainer) {
        for (let i = 0; i < 5; i++) {
            const particle = document.createElement('div');
            particle.className = 'logo-particle';
            particle.style.setProperty('--delay', `${i * 0.5}s`);
            particle.style.setProperty('--x', `${Math.random() * 40 - 20}px`);
            particle.style.setProperty('--y', `${Math.random() * 40 - 20}px`);
            logoContainer.appendChild(particle);
        }
    }

    // Add hover effect for calculator boxes
    const calculatorBoxes = document.querySelectorAll('.calculator-box');
    calculatorBoxes.forEach(box => {
        box.addEventListener('mouseenter', () => {
            const arrow = box.querySelector('.hover-arrow');
            if (arrow) {
                arrow.style.transform = 'translate(10px, -50%)';
                arrow.style.opacity = '1';
            }
        });

        box.addEventListener('mouseleave', () => {
            const arrow = box.querySelector('.hover-arrow');
            if (arrow) {
                arrow.style.transform = 'translate(0, -50%)';
                arrow.style.opacity = '0';
            }
        });
    });
});

// Add smooth page transitions
window.addEventListener('beforeunload', () => {
    document.body.classList.add('fade-out');
});
