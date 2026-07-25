/**
 * ExOut Landing Page Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------------------------------------------
    // 1. Theme Toggle Logic (Light / Dark Mode)
    // ------------------------------------------------------------------
    const themeToggleBtn = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;

    // Check localStorage or preferred color scheme
    const savedTheme = localStorage.getItem('exout_theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
    } else if (systemPrefersDark) {
        htmlElement.setAttribute('data-theme', 'dark');
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('exout_theme', newTheme);
    });

    // ------------------------------------------------------------------
    // 2. Hamburger Mobile & Tablet Menu Logic
    // ------------------------------------------------------------------
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navOverlay = document.getElementById('navOverlay');
    const navLinks = document.querySelectorAll('.nav-link');

    function toggleMenu() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        navOverlay.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    }

    function closeMenu() {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        navOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (hamburger) hamburger.addEventListener('click', toggleMenu);
    if (navOverlay) navOverlay.addEventListener('click', closeMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // ------------------------------------------------------------------
    // 3. Active Nav Link Scroll Highlighting
    // ------------------------------------------------------------------
    const sections = document.querySelectorAll('section[id]');

    function handleScrollActive() {
        const scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');
            const correspondingNavLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

            if (correspondingNavLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    correspondingNavLink.classList.add('active');
                } else {
                    correspondingNavLink.classList.remove('active');
                }
            }
        });
    }

    window.addEventListener('scroll', handleScrollActive);

    // ------------------------------------------------------------------
    // 4. Interactive Demo Section
    // ------------------------------------------------------------------
    const toggleRemoveBtn = document.getElementById('toggleRemoveBtn');
    const resetDemoBtn = document.getElementById('resetDemoBtn');
    const targetPerson = document.getElementById('targetPerson');
    const sparkleLayer = document.getElementById('sparkleLayer');
    const demoStatus = document.getElementById('demoStatus');
    const demoBtnText = document.getElementById('demoBtnText');

    let isPersonRemoved = false;

    if (toggleRemoveBtn) {
        toggleRemoveBtn.addEventListener('click', () => {
            if (!isPersonRemoved) {
                // Show sparkles animation
                sparkleLayer.classList.add('active');
                
                setTimeout(() => {
                    targetPerson.classList.add('removed');
                    demoStatus.textContent = "✨ Ex Successfully Removed!";
                    demoStatus.style.background = "rgba(16, 185, 129, 0.85)";
                    demoBtnText.textContent = "Re-add Person";
                    isPersonRemoved = true;
                }, 400);

                setTimeout(() => {
                    sparkleLayer.classList.remove('active');
                }, 1200);
            } else {
                resetDemo();
            }
        });
    }

    if (resetDemoBtn) {
        resetDemoBtn.addEventListener('click', resetDemo);
    }

    function resetDemo() {
        targetPerson.classList.remove('removed');
        demoStatus.textContent = "Original Photo";
        demoStatus.style.background = "rgba(15, 23, 42, 0.8)";
        demoBtnText.textContent = "Remove Unwanted Person";
        sparkleLayer.classList.remove('active');
        isPersonRemoved = false;
    }

    // ------------------------------------------------------------------
    // 5. Live Subscribers List & Form Submission
    // ------------------------------------------------------------------
    const subscriberForm = document.getElementById('subscriberForm');
    const subscriberNameInput = document.getElementById('subscriberName');
    const subscriberEmailInput = document.getElementById('subscriberEmail');
    const subscribersListContainer = document.getElementById('subscribersList');
    const subscriberCountElement = document.getElementById('subscriberCount');
    const formSuccessMessage = document.getElementById('formSuccessMessage');

    // Default mock subscribers
    const defaultSubscribers = [
        { name: "Elena Rostova", time: "2 minutes ago", avatar: "ER" },
        { name: "Marcus Vance", time: "15 minutes ago", avatar: "MV" },
        { name: "Sophia Taylor", time: "1 hour ago", avatar: "ST" },
        { name: "David Chen", time: "3 hours ago", avatar: "DC" },
        { name: "Liam O'Connor", time: "5 hours ago", avatar: "LO" },
        { name: "Aria Patel", time: "1 day ago", avatar: "AP" }
    ];

    // Load subscribers from localStorage or initialize
    function getSubscribers() {
        const stored = localStorage.getItem('exout_subscribers');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error("Error parsing subscribers localStorage", e);
            }
        }
        return defaultSubscribers;
    }

    function saveSubscribers(list) {
        localStorage.setItem('exout_subscribers', JSON.stringify(list));
    }

    function getInitials(name) {
        if (!name) return "EX";
        const parts = name.trim().split(" ");
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    }

    function renderSubscribers() {
        const subscribers = getSubscribers();
        subscribersListContainer.innerHTML = '';

        subscribers.forEach(sub => {
            const card = document.createElement('div');
            card.className = 'subscriber-card';
            card.innerHTML = `
                <div class="sub-avatar">${sub.avatar || getInitials(sub.name)}</div>
                <div class="sub-info">
                    <div class="sub-name">${escapeHTML(sub.name)}</div>
                    <div class="sub-date"><i class="fa-regular fa-clock"></i> ${sub.time}</div>
                </div>
            `;
            subscribersListContainer.appendChild(card);
        });

        // Update count text with base number + subscribers count
        const totalBaseCount = 12480;
        const total = totalBaseCount + subscribers.length;
        animateCount(subscriberCountElement, total);
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    function animateCount(element, target) {
        const current = parseInt(element.textContent.replace(/,/g, '')) || 0;
        if (current === target) {
            element.textContent = target.toLocaleString();
            return;
        }

        const duration = 1000;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const value = Math.floor(progress * (target - current) + current);
            element.textContent = value.toLocaleString();
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }
        requestAnimationFrame(step);
    }

    if (subscriberForm) {
        subscriberForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = subscriberNameInput.value.trim();
            if (!name) return;

            const newSubscriber = {
                name: name,
                time: "Just now",
                avatar: getInitials(name)
            };

            const subscribers = getSubscribers();
            subscribers.unshift(newSubscriber); // Add to top
            saveSubscribers(subscribers);

            renderSubscribers();

            // Reset inputs
            subscriberNameInput.value = '';
            if (subscriberEmailInput) subscriberEmailInput.value = '';

            // Show success message
            formSuccessMessage.classList.remove('hidden');
            setTimeout(() => {
                formSuccessMessage.classList.add('hidden');
            }, 5000);
        });
    }

    // Initial render
    renderSubscribers();

    // Set dynamic current year in footer
    const currentYearEl = document.getElementById('currentYear');
    if (currentYearEl) {
        currentYearEl.textContent = new Date().getFullYear();
    }
});
