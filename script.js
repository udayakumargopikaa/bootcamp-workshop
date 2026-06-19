/**
 * PSGCAS Website — Interactive JavaScript
 * Handles: loader, navigation, theme toggle, scroll animations,
 * stat counters, testimonial carousel, quiz engine, FAQ accordion,
 * and contact form.
 */
document.addEventListener('DOMContentLoaded', () => {
    // ===== Page Loader =====
    const loader = document.getElementById('page-loader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 800);
    });
    // Fallback: hide loader after 3 seconds regardless
    setTimeout(() => loader.classList.add('hidden'), 3000);
    // ===== Navbar Scroll Effect =====
    const navbar = document.getElementById('main-nav');
    const backToTop = document.getElementById('back-to-top');
    const navLinks = document.querySelectorAll('.nav-link:not(.nav-link--cta)');
    const sections = document.querySelectorAll('section[id]');
    function handleScroll() {
        const scrollY = window.scrollY;
        // Navbar background
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        // Back to top visibility
        if (scrollY > 400) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
        // Active nav link
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    // Back to top click
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    // ===== Mobile Navigation =====
    const hamburger = document.getElementById('nav-hamburger');
    const navLinksContainer = document.getElementById('nav-links');
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinksContainer.classList.toggle('active');
    });
    // Close mobile nav on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinksContainer.classList.remove('active');
        });
    });
    // Close mobile nav on outside click
    document.addEventListener('click', (e) => {
        if (!navLinksContainer.contains(e.target) && !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            navLinksContainer.classList.remove('active');
        }
    });
    // ===== Theme Toggle =====
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const htmlElement = document.documentElement;
    // Load saved theme
    const savedTheme = localStorage.getItem('psgcas-theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('psgcas-theme', newTheme);
        updateThemeIcon(newTheme);
    });
    function updateThemeIcon(theme) {
        themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    // ===== Scroll Animations =====
    const animatedElements = document.querySelectorAll('[data-animate]');
    const animationObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.getAttribute('data-delay') || 0;
                setTimeout(() => {
                    entry.target.classList.add('animated');
                }, parseInt(delay));
                animationObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    animatedElements.forEach(el => animationObserver.observe(el));
    // ===== Animated Stat Counters =====
    const statNumbers = document.querySelectorAll('.stat-card__number');
    const statBars = document.querySelectorAll('.stat-card__bar-fill');
    const standoutBars = document.querySelectorAll('.standout-item__meter-fill');
    let statsAnimated = false;
    function animateCounters() {
        statNumbers.forEach(el => {
            const target = parseInt(el.getAttribute('data-target'));
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 2000;
            const startTime = performance.now();
            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.round(eased * target);
                el.textContent = current + suffix;
                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                }
            }
            requestAnimationFrame(updateCounter);
        });
        // Animate stat bars
        statBars.forEach(bar => {
            const width = bar.getAttribute('data-width');
            setTimeout(() => {
                bar.style.width = width + '%';
            }, 300);
        });
    }
    // Animate standout bars separately
    function animateStandoutBars() {
        standoutBars.forEach(bar => {
            const width = bar.getAttribute('data-width');
            bar.style.width = width + '%';
        });
    }
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statsAnimated) {
                statsAnimated = true;
                animateCounters();
                statsObserver.disconnect();
            }
        });
    }, { threshold: 0.3 });
    const placementsSection = document.getElementById('placements');
    if (placementsSection) {
        statsObserver.observe(placementsSection);
    }
    // Standout section observer
    const standoutSection = document.getElementById('standout');
    let standoutAnimated = false;
    if (standoutSection) {
        const standoutObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !standoutAnimated) {
                    standoutAnimated = true;
                    animateStandoutBars();
                    standoutObserver.disconnect();
                }
            });
        }, { threshold: 0.3 });
        standoutObserver.observe(standoutSection);
    }
    // ===== Testimonial Carousel =====
    const track = document.getElementById('testimonial-track');
    const prevBtn = document.getElementById('testimonial-prev');
    const nextBtn = document.getElementById('testimonial-next');
    const dotsContainer = document.getElementById('testimonial-dots');
    const cards = document.querySelectorAll('.testimonial-card');
    let currentSlide = 0;
    const totalSlides = cards.length;
    let autoPlayInterval;
    // Create dots
    cards.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.classList.add('testimonial-dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });
    function goToSlide(index) {
        currentSlide = index;
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        // Update dots
        document.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }
    function nextSlide() {
        goToSlide((currentSlide + 1) % totalSlides);
    }
    function prevSlide() {
        goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
    }
    nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
    });
    prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
    });
    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5000);
    }
    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }
    startAutoPlay();
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            resetAutoPlay();
        }
    }, { passive: true });
    // ===== FAQ Accordion =====
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            // Close all others
            faqItems.forEach(faq => faq.classList.remove('active'));
            // Toggle current
            if (!isActive) {
                item.classList.add('active');
                question.setAttribute('aria-expanded', 'true');
            } else {
                question.setAttribute('aria-expanded', 'false');
            }
        });
    });
    // ===== Interactive Quiz =====
    const quizAnswers = [];
    let currentQuizStep = 1;
    const totalQuizSteps = 4;
    document.querySelectorAll('.quiz-option').forEach(option => {
        option.addEventListener('click', () => {
            const step = option.closest('.quiz-step');
            const stepIndex = parseInt(step.getAttribute('data-step'));
            // Mark selected
            step.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            // Store answer
            quizAnswers[stepIndex - 1] = option.getAttribute('data-value');
            // Advance after brief delay
            setTimeout(() => {
                if (stepIndex < totalQuizSteps) {
                    step.classList.remove('active');
                    const nextStep = document.querySelector(`[data-step="${stepIndex + 1}"]`);
                    nextStep.classList.add('active');
                    currentQuizStep = stepIndex + 1;
                    // Update progress bar
                    const progressBar = document.getElementById('quiz-progress-bar');
                    progressBar.style.width = ((stepIndex) / totalQuizSteps * 100) + '%';
                } else {
                    // Show result
                    showQuizResult();
                }
            }, 400);
        });
    });
    function showQuizResult() {
        // Hide all steps
        document.querySelectorAll('.quiz-step').forEach(s => s.classList.remove('active'));
        // Update progress to 100%
        document.getElementById('quiz-progress-bar').style.width = '100%';
        // Determine department
        const result = determineDepartment(quizAnswers);
        document.getElementById('quiz-result-dept').textContent = result.department;
        document.getElementById('quiz-result-desc').textContent = result.description;
        document.getElementById('quiz-result').style.display = 'block';
    }
    function determineDepartment(answers) {
        const scores = {
            'Computer Science': 0,
            'Visual Communication': 0,
            'Commerce & Management': 0,
            'Biotechnology': 0,
            'Mathematics': 0,
            'English Literature': 0,
            'Physics': 0,
            'Chemistry': 0
        };
        // Question 1: What excites you
        const q1Map = {
            'tech': { 'Computer Science': 5, 'Mathematics': 2, 'Physics': 1 },
            'creative': { 'Visual Communication': 5, 'English Literature': 2 },
            'business': { 'Commerce & Management': 5, 'Mathematics': 1 },
            'science': { 'Biotechnology': 3, 'Physics': 3, 'Chemistry': 3, 'Mathematics': 1 },
            'humanities': { 'English Literature': 5, 'Visual Communication': 1 }
        };
        // Question 2: How do you learn
        const q2Map = {
            'hands-on': { 'Computer Science': 3, 'Visual Communication': 2, 'Chemistry': 2 },
            'visual': { 'Visual Communication': 4, 'Computer Science': 2 },
            'analytical': { 'Mathematics': 4, 'Computer Science': 2, 'Commerce & Management': 2 },
            'reading': { 'English Literature': 4, 'Commerce & Management': 2 },
            'lab': { 'Biotechnology': 4, 'Physics': 3, 'Chemistry': 3 }
        };
        // Question 3: Dream career
        const q3Map = {
            'engineer': { 'Computer Science': 5, 'Mathematics': 2 },
            'designer': { 'Visual Communication': 5 },
            'entrepreneur': { 'Commerce & Management': 5, 'Computer Science': 1 },
            'researcher': { 'Biotechnology': 3, 'Physics': 3, 'Chemistry': 3, 'Mathematics': 2 },
            'educator': { 'English Literature': 4, 'Mathematics': 3 }
        };
        // Question 4: What matters
        const q4Map = {
            'placement': { 'Computer Science': 3, 'Commerce & Management': 3 },
            'creativity': { 'Visual Communication': 4, 'English Literature': 2 },
            'networking': { 'Commerce & Management': 4, 'Computer Science': 2 },
            'research': { 'Biotechnology': 3, 'Physics': 3, 'Chemistry': 2, 'Mathematics': 2 },
            'holistic': { 'English Literature': 2, 'Visual Communication': 2, 'Commerce & Management': 2 }
        };
        const maps = [q1Map, q2Map, q3Map, q4Map];
        answers.forEach((answer, i) => {
            if (answer && maps[i][answer]) {
                Object.entries(maps[i][answer]).forEach(([dept, score]) => {
                    scores[dept] += score;
                });
            }
        });
        // Find highest scoring department
        let maxScore = 0;
        let bestDept = 'Computer Science';
        Object.entries(scores).forEach(([dept, score]) => {
            if (score > maxScore) {
                maxScore = score;
                bestDept = dept;
            }
        });
        const descriptions = {
            'Computer Science': 'Perfect for tech enthusiasts! Dive into AI, Machine Learning, Full-Stack Development, and Data Science. PSGCAS CS department boasts a 98% placement rate with top tech companies.',
            'Visual Communication': 'Unleash your creativity! Explore filmmaking, photography, graphic design, and digital media. Our VisComm department has produced award-winning media professionals.',
            'Commerce & Management': 'Build your business acumen! Learn accounting, finance, marketing, and entrepreneurship. Our Commerce graduates lead major corporations across India.',
            'Biotechnology': 'Explore the frontiers of science! From genetic engineering to bioinformatics, our Biotech lab facilities are world-class with funded research opportunities.',
            'Mathematics': 'Numbers are your superpower! Pure math, applied math, and statistics open doors to data science, actuarial science, and academic research.',
            'English Literature': 'Words are your canvas! Study creative writing, linguistics, and cultural studies. Our English dept produces acclaimed writers and media professionals.',
            'Physics': 'Understand the universe! From quantum mechanics to astrophysics, our Physics department offers cutting-edge research and modern lab facilities.',
            'Chemistry': 'Transform matter and minds! Organic, inorganic, and analytical chemistry with industry-ready lab experiences and research paper publications.'
        };
        return {
            department: bestDept,
            description: descriptions[bestDept]
        };
    }
    // Reset quiz (global function)
    window.resetQuiz = function() {
        quizAnswers.length = 0;
        currentQuizStep = 1;
        document.getElementById('quiz-result').style.display = 'none';
        document.getElementById('quiz-progress-bar').style.width = '0%';
        document.querySelectorAll('.quiz-step').forEach(step => step.classList.remove('active'));
        document.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
        document.querySelector('[data-step="1"]').classList.add('active');
    };
    // ===== Contact Form =====
    const form = document.getElementById('inquiry-form');
    const formSuccess = document.getElementById('form-success');
    const submitBtn = document.getElementById('form-submit');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        // Simulate submission
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        setTimeout(() => {
            form.style.display = 'none';
            formSuccess.style.display = 'block';
        }, 1500);
    });
    // ===== Keyboard Navigation for Mobile Menu =====
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hamburger.classList.remove('active');
            navLinksContainer.classList.remove('active');
            // Close any active FAQ
            faqItems.forEach(item => item.classList.remove('active'));
        }
    });
});
