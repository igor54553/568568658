// ===== КУРСИ МАНІКЮРУ - ПРЕМІУМ ДИЗАЙН =====

// ===== UTILS (hoisted for use below) =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== MOBILE MENU =====
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const mobileMenuClose = document.getElementById('mobile-menu-close');
const mobileMenuBackdrop = document.getElementById('mobile-menu-backdrop');
const mobileMenuLinks = document.querySelectorAll('.mobile-menu__link');

function openMobileMenu() {
    mobileMenu?.classList.add('active');
    mobileMenuBackdrop?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    mobileMenu?.classList.remove('active');
    mobileMenuBackdrop?.classList.remove('active');
    document.body.style.overflow = '';
}

if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', openMobileMenu);
}

if (mobileMenuClose && mobileMenu) {
    mobileMenuClose.addEventListener('click', closeMobileMenu);
}

if (mobileMenuBackdrop) {
    mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
}

mobileMenuLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

// ===== SIDEBAR ACTIVE LINK — IntersectionObserver (без layout thrashing) =====
const sections = document.querySelectorAll('section[id]');
const sidebarLinks = document.querySelectorAll('.sidebar__link');
const sectionRatios = new Map();

const linkBySection = new Map();
sidebarLinks.forEach(link => {
    const id = link.getAttribute('data-section');
    if (id) linkBySection.set(id, link);
});

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.target.id) sectionRatios.set(entry.target.id, entry.intersectionRatio);
    });
    let maxRatio = 0;
    let activeId = null;
    sectionRatios.forEach((ratio, id) => {
        if (ratio > maxRatio) {
            maxRatio = ratio;
            activeId = id;
        }
    });
    if (activeId) {
        sidebarLinks.forEach(link => link.classList.remove('active'));
        const link = linkBySection.get(activeId);
        if (link) link.classList.add('active');
    }
}, { root: null, rootMargin: '-15% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });

sections.forEach(s => { if (s.id) sectionObserver.observe(s); });

// Scroll listener — один rAF на кадр, без throttle
let rafScheduled = false;
const scrollCallbacks = [];

const runScrollTasks = () => {
    rafScheduled = false;
    const scrollY = window.pageYOffset;
    const scrollH = document.documentElement.scrollHeight - window.innerHeight;
    updateScrollProgress(scrollY, scrollH);
    updateBackToTopVisibility(scrollY);
    scrollCallbacks.forEach(fn => fn(scrollY));
};

const onScroll = () => {
    if (!rafScheduled) {
        rafScheduled = true;
        requestAnimationFrame(runScrollTasks);
    }
};

window.addEventListener('scroll', onScroll, { passive: true });

// ===== SMOOTH SCROLLING — кастомна реалізація без стрибків =====
const getScrollOffset = () => {
    if (window.innerWidth <= 480) return 60;
    if (window.innerWidth <= 1024) return 70;
    return 80;
};

const smoothScrollTo = (targetEl) => {
    if (!targetEl) return;
    const offset = getScrollOffset();
    const targetY = targetEl.getBoundingClientRect().top + window.pageYOffset - offset;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
        window.scrollTo(0, targetY);
        return;
    }

    const startY = window.pageYOffset;
    const distance = targetY - startY;
    const duration = Math.min(700, Math.abs(distance) * 0.4);
    let startTime = null;

    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

    const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutCubic(progress);
        window.scrollTo(0, startY + distance * eased);
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
};

// Делегування — один listener замість N
document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;
    const targetSection = document.getElementById(targetId.slice(1));
    if (!targetSection) return;
    e.preventDefault();
    if (link.closest('.mobile-menu')) {
        closeMobileMenu();
        setTimeout(() => smoothScrollTo(targetSection), 100);
    } else {
        smoothScrollTo(targetSection);
    }
});

// ===== HERO SCROLL INDICATOR =====
const heroScrollIndicator = document.querySelector('.hero__scroll-indicator');
if (heroScrollIndicator) {
    heroScrollIndicator.addEventListener('click', () => {
        const nextSection = document.querySelector('#company');
        if (nextSection) smoothScrollTo(nextSection);
    });
}

// ===== КНОПКА НАВЕРХ =====
const btnBackToTop = document.getElementById('btn-back-to-top');
const BACK_TO_TOP_THRESHOLD = 400;

const updateBackToTopVisibility = (scrollY) => {
    if (btnBackToTop) {
        if (scrollY > BACK_TO_TOP_THRESHOLD) {
            btnBackToTop.classList.add('visible');
        } else {
            btnBackToTop.classList.remove('visible');
        }
    }
};

if (btnBackToTop) {
    btnBackToTop.addEventListener('click', () => {
        const hero = document.querySelector('#about');
        if (hero) smoothScrollTo(hero);
        else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== SCROLL PROGRESS BAR =====
const scrollProgress = document.getElementById('scroll-progress');

const updateScrollProgress = (scrollCurrent, scrollTotal) => {
    if (scrollTotal <= 0 || !scrollProgress) return;
    const scale = Math.min(1, Math.max(0, scrollCurrent / scrollTotal));
    scrollProgress.style.transform = `scaleX(${scale})`;
};

// Scroll progress — обʼєднано з sidebar в один handler вище

// ===== GALLERY — фільтр видалено (3 картки завжди видимі) =====

// ===== TESTIMONIALS CAROUSEL (10 відгуків) =====
let currentTestimonial = 0;
let testimonialInterval;
const testimonialCards = document.querySelectorAll('.testimonials__carousel .testimonial__card');
const dots = document.querySelectorAll('.testimonials__dots .dot');
const prevBtn = document.querySelector('.testimonial__nav-prev');
const nextBtn = document.querySelector('.testimonial__nav-next');
const carousel = document.querySelector('.testimonials__carousel');

const showTestimonial = (index) => {
    // Hide all testimonials
    testimonialCards.forEach(card => {
        card.classList.remove('active');
    });
    
    // Show current testimonial
    if (testimonialCards[index]) {
        testimonialCards[index].classList.add('active');
    }
    
    // Update dots
    if (dots && dots.length > 0) {
        dots.forEach(dot => dot.classList.remove('active'));
        if (dots[index]) dots[index].classList.add('active');
    }
    
    currentTestimonial = index;
};

// Initialize - show first testimonial
if (testimonialCards.length > 0) {
    showTestimonial(0);
}

if (testimonialCards.length === 0) {
    testimonialInterval = null;
}

if (prevBtn && testimonialCards.length > 0) {
    prevBtn.addEventListener('click', () => {
        const newIndex = (currentTestimonial - 1 + testimonialCards.length) % testimonialCards.length;
        showTestimonial(newIndex);
        resetTestimonialInterval();
    });
}

if (nextBtn && testimonialCards.length > 0) {
    nextBtn.addEventListener('click', () => {
        const newIndex = (currentTestimonial + 1) % testimonialCards.length;
        showTestimonial(newIndex);
        resetTestimonialInterval();
    });
}

if (dots && dots.length > 0) {
    const dotsContainer = dots[0].parentElement;
    if (dotsContainer) {
        dotsContainer.addEventListener('click', (e) => {
            const idx = Array.from(dots).indexOf(e.target.closest('.dot'));
            if (idx >= 0) {
                showTestimonial(idx);
                resetTestimonialInterval();
            }
        });
    }
}

// Auto-slide testimonials
const startAutoSlide = () => {
    if (testimonialInterval) {
        clearInterval(testimonialInterval);
    }
    if (testimonialCards.length > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        testimonialInterval = setInterval(() => {
            const newIndex = (currentTestimonial + 1) % testimonialCards.length;
            showTestimonial(newIndex);
        }, 5000);
    }
};

const resetTestimonialInterval = () => {
    startAutoSlide();
};

// Start auto-slide on load
startAutoSlide();

// Очищення інтервалу при виході (запобігання витоку памʼяті)
window.addEventListener('beforeunload', () => {
    if (testimonialInterval) clearInterval(testimonialInterval);
});

// ===== BOOKING FORM =====
const BOOKING_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyXjvHFQsuhcsiPGqjszMhp0lzOKz3qYx-pK_r7aUY_yCJV__MVk9dQ3NYTGAQJbndkXQ/exec';
const bookingForm = document.getElementById('booking-form');

const showBookingNotification = ({ title, message, isError = false }) => {
    const notification = document.createElement('div');
    const gradient = isError
        ? 'linear-gradient(135deg, #d64545 0%, #f05a5a 100%)'
        : 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)';

    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${gradient};
        color: #0a0a0a;
        padding: 40px 60px;
        border-radius: 20px;
        box-shadow: 0 8px 40px rgba(212, 175, 55, 0.4);
        z-index: 10000;
        text-align: center;
        animation: slideIn 0.5s ease;
    `;

    notification.innerHTML = `
        <i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}" style="font-size: 48px; margin-bottom: 20px; display: block;"></i>
        <h3 style="font-size: 28px; margin-bottom: 15px; font-family: 'Cormorant Garamond', serif;">${title}</h3>
        <p style="font-size: 16px; font-weight: 500;">${message}</p>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.5s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 5000);
};

if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = bookingForm.querySelector('button[type="submit"]');
        const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Відправляємо...';
        }

        const formData = new FormData(bookingForm);
        const payload = {
            formType: 'booking',
            name: String(formData.get('name') || '').trim(),
            phone: String(formData.get('phone') || '').trim(),
            email: String(formData.get('email') || '').trim(),
            message: String(formData.get('message') || '').trim(),
            pageUrl: window.location.href,
            sentAt: new Date().toISOString()
        };

        try {
            await fetch(BOOKING_APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            showBookingNotification({
                title: 'Дякуємо за заявку!',
                message: 'Наш адміністратор зв\'яжеться з вами протягом 15 хвилин'
            });

            bookingForm.reset();
        } catch (err) {
            console.warn('Помилка відправки форми:', err);
            showBookingNotification({
                title: 'Не вдалося відправити',
                message: 'Спробуйте ще раз трохи пізніше',
                isError: true
            });
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        }
    });
}

// ===== GALLERY SLIDER — клік по картці, фото або кнопці відкриває слайдер =====
const openGallerySlider = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const frame = e.target.closest('.gallery__card-frame--clickable');
    if (!frame) return;
    const card = frame.closest('.gallery__card');
    if (!card) return;
    const photos = card.querySelectorAll('.gallery__photo img');
    const urls = Array.from(photos).map(img => {
        const s = img.src || '';
        return s.includes('w=') ? s.replace(/w=\d+/, 'w=1200') : s;
    }).filter(Boolean);
    if (urls.length === 0) return;

    const cardTitle = card.querySelector('.gallery__info h4')?.textContent || 'Галерея';

    let currentIndex = 0;

    const modal = document.createElement('div');
    modal.className = 'gallery-slider-modal';
    modal.innerHTML = `
            <button class="gallery-slider__close" aria-label="Закрити"><i class="fas fa-times"></i></button>
            <h3 class="gallery-slider__title">${cardTitle}</h3>
            <button class="gallery-slider__prev" aria-label="Попереднє"><i class="fas fa-chevron-left"></i></button>
            <button class="gallery-slider__next" aria-label="Наступне"><i class="fas fa-chevron-right"></i></button>
            <div class="gallery-slider__track">
                ${urls.map((url, i) => `
                    <div class="gallery-slider__slide ${i === 0 ? 'active' : ''}">
                        <img src="${url}" alt="Фото ${i + 1}">
                    </div>
                `).join('')}
            </div>
            <div class="gallery-slider__dots"></div>
            <span class="gallery-slider__counter">1 / ${urls.length}</span>
        `;

    const style = document.createElement('style');
        style.textContent = `
            .gallery-slider-modal {
                position: fixed; inset: 0; z-index: 10000;
                background: #0a0a0a;
                display: flex; align-items: center; justify-content: center;
                animation: gallerySliderFadeIn 0.3s ease;
                touch-action: pan-y pinch-zoom; overflow: hidden;
                isolation: isolate;
            }
            .gallery-slider-modal.fade-out { animation: gallerySliderFadeOut 0.3s ease forwards; }
            @keyframes gallerySliderFadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes gallerySliderFadeOut { to { opacity: 0; } }
            .gallery-slider__close {
                position: absolute; top: 20px; right: 20px;
                width: 48px; height: 48px; border: none; border-radius: 50%;
                background: rgba(255, 127, 80, 0.2); color: #FFF8DC;
                font-size: 20px; cursor: pointer; transition: all 0.3s ease;
            }
            .gallery-slider__close:hover { background: rgba(255, 127, 80, 0.5); }
            .gallery-slider__title {
                position: absolute; top: 28px; left: 50%; transform: translateX(-50%);
                font-family: 'Cormorant Garamond', serif; font-size: clamp(18px, 2.5vw, 24px);
                font-weight: 600; color: #FFF8DC; margin: 0; white-space: nowrap;
                letter-spacing: 0.02em; text-shadow: 0 2px 12px rgba(0,0,0,0.4);
            }
            .gallery-slider__prev, .gallery-slider__next {
                position: absolute; top: 50%; transform: translateY(-50%);
                width: 56px; height: 56px; border: none; border-radius: 50%;
                background: rgba(255, 127, 80, 0.2); color: #FFF8DC;
                font-size: 22px; cursor: pointer; transition: all 0.3s ease;
            }
            .gallery-slider__prev { left: 20px; }
            .gallery-slider__next { right: 20px; }
            .gallery-slider__prev:hover, .gallery-slider__next:hover {
                background: rgba(255, 127, 80, 0.5); transform: translateY(-50%) scale(1.05);
            }
            .gallery-slider__track {
                position: relative; max-width: 95vw; max-height: 92vh;
                display: flex; align-items: center; justify-content: center;
            }
            .gallery-slider__slide {
                display: none; width: 100%; height: 100%;
                align-items: center; justify-content: center;
            }
            .gallery-slider__slide.active { display: flex !important; }
            .gallery-slider__slide img {
                max-width: 95vw; max-height: 90vh; width: auto; height: auto;
                object-fit: contain; border-radius: 8px;
                box-shadow: 0 24px 80px rgba(0,0,0,0.6);
            }
            .gallery-slider__dots {
                position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
                display: flex; gap: 10px; justify-content: center;
            }
            .gallery-slider__dots span {
                width: 8px; height: 8px; border-radius: 50%;
                background: rgba(255, 248, 220, 0.4); cursor: pointer; transition: all 0.3s;
            }
            .gallery-slider__dots span.active { background: #FF7F50; transform: scale(1.2); }
            .gallery-slider__counter {
                position: absolute; bottom: 24px; right: 24px;
                font-size: 14px; color: rgba(255, 248, 220, 0.8); letter-spacing: 0.05em;
            }
            @media (max-width: 768px) {
                .gallery-slider__close { top: max(12px, env(safe-area-inset-top)); right: max(12px, env(safe-area-inset-right)); width: 44px; height: 44px; min-width: 44px; min-height: 44px; }
                .gallery-slider__title { top: max(20px, env(safe-area-inset-top)); font-size: 16px; white-space: normal; text-align: center; max-width: 70vw; }
                .gallery-slider__prev { left: max(8px, env(safe-area-inset-left)); width: 44px; height: 44px; min-width: 44px; min-height: 44px; font-size: 18px; }
                .gallery-slider__next { right: max(8px, env(safe-area-inset-right)); width: 44px; height: 44px; min-width: 44px; min-height: 44px; font-size: 18px; }
                .gallery-slider__track { max-width: 96vw; max-height: 88vh; }
                .gallery-slider__slide img { max-height: 85vh; max-width: 94vw; }
                .gallery-slider__dots { bottom: max(16px, env(safe-area-inset-bottom)); }
                .gallery-slider__dots span { width: 10px; height: 10px; min-width: 10px; min-height: 10px; padding: 10px; margin: -10px 2px; box-sizing: content-box; }
                .gallery-slider__counter { bottom: max(16px, env(safe-area-inset-bottom)); right: max(16px, env(safe-area-inset-right)); font-size: 12px; }
            }
            @media (max-width: 480px) {
                .gallery-slider__prev { left: 4px; }
                .gallery-slider__next { right: 4px; }
                .gallery-slider__slide img { max-height: 82vh; max-width: 96vw; }
            }
        `;
    document.head.appendChild(style);

    const slides = modal.querySelectorAll('.gallery-slider__slide');
    const dotsContainer = modal.querySelector('.gallery-slider__dots');
    urls.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.classList.toggle('active', i === 0);
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
    });
    const dots = dotsContainer.querySelectorAll('span');
    const counter = modal.querySelector('.gallery-slider__counter');

    const goTo = (index) => {
        currentIndex = (index + urls.length) % urls.length;
        slides.forEach((s, i) => s.classList.toggle('active', i === currentIndex));
        dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
        counter.textContent = `${currentIndex + 1} / ${urls.length}`;
    };

    modal.querySelector('.gallery-slider__prev').addEventListener('click', (e) => { e.stopPropagation(); goTo(currentIndex - 1); });
    modal.querySelector('.gallery-slider__next').addEventListener('click', (e) => { e.stopPropagation(); goTo(currentIndex + 1); });

    const keyHandler = (e) => {
        if (e.key === 'Escape') { close(); document.removeEventListener('keydown', keyHandler); return; }
        if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
        if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    };

    const close = () => {
        document.removeEventListener('keydown', keyHandler);
        modal.classList.add('fade-out');
        setTimeout(() => {
            document.body.removeChild(modal);
            if (style.parentNode) style.remove();
            document.body.style.overflow = '';
        }, 300);
    };

    modal.querySelector('.gallery-slider__close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', keyHandler);

    /* Touch/Swipe для мобільних */
    let touchStartX = 0, touchEndX = 0;
    modal.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches?.[0]?.clientX ?? 0; }, { passive: true });
    modal.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches?.[0]?.clientX ?? 0;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) goTo(currentIndex + 1);
            else goTo(currentIndex - 1);
        }
    }, { passive: true });
};

document.querySelectorAll('.gallery__card-frame--clickable').forEach(frame => {
    frame.addEventListener('click', openGallerySlider);
    frame.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGallerySlider(e); } });
});

// ===== AOS ANIMATION INITIALIZATION =====
if (typeof AOS !== 'undefined') {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    AOS.init({
        duration: prefersReducedMotion ? 0 : 450,
        easing: 'ease-out-quart',
        once: true,
        offset: window.innerWidth < 768 ? 50 : 80,
        delay: prefersReducedMotion ? 0 : 30,
        disable: prefersReducedMotion || window.innerWidth < 768 ? 'mobile' : false
    });
}

// ===== PARALLAX EFFECT ON SCROLL (Desktop Only) =====
const parallaxElements = document.querySelectorAll('[data-parallax]');

// Parallax тільки на десктопі (>= 1024px) — зменшує підвисання
if (window.innerWidth > 1024 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const parallaxScroll = (scrolled) => {
        if (scrolled === undefined) scrolled = window.pageYOffset;
        parallaxElements.forEach(element => {
            const speed = element.getAttribute('data-parallax') || 0.5;
            const yPos = -(scrolled * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });
    };
    scrollCallbacks.push(parallaxScroll);
}

// ===== HERO PARALLAX & MOUSE EFFECT =====
const heroImage = document.querySelector('.hero__image');
const heroPortrait = document.querySelector('.hero__portrait');
const heroSection = document.querySelector('.hero.section');
const heroLeaves = document.querySelectorAll('.hero__leaf');
const heroLargeText = document.querySelector('.hero__large-text');

if (heroSection && window.innerWidth > 1024) {
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = 0;
    let heroParallaxActive = true;
    
    // Mousemove — 50ms throttle (менше навантаження на CPU)
    let mouseThrottle = 0;
    heroSection.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - mouseThrottle < 50) return;
        mouseThrottle = now;
        mouseX = (e.clientX / window.innerWidth - 0.5) * 15;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 15;
    }, { passive: true });
    
    // Smooth mouse follow — пауза коли hero поза екраном
    const animateMouseParallax = () => {
        if (!heroParallaxActive) {
            requestAnimationFrame(animateMouseParallax);
            return;
        }
        currentX += (mouseX - currentX) * 0.05;
        currentY += (mouseY - currentY) * 0.05;
        const scrollOffset = scrollY * 0.2;
        
        if (heroPortrait) {
            heroPortrait.style.transform = `translate(${currentX * 0.2}px, ${currentY * 0.2 - scrollOffset * 0.3}px)`;
        }
        if (heroLargeText) {
            heroLargeText.style.transform = `translate(${currentX * 0.05}px, ${currentY * 0.05}px)`;
        }
        heroLeaves.forEach((leaf, index) => {
            if (index > 1) return;
            const speed = (index + 1) * 0.04;
            const baseTransform = leaf.getAttribute('data-base-transform') || '';
            leaf.style.transform = `${baseTransform} translate(${currentX * speed}px, ${currentY * speed}px)`;
        });
        requestAnimationFrame(animateMouseParallax);
    };
    
    heroLeaves.forEach(leaf => {
        const computedStyle = window.getComputedStyle(leaf);
        leaf.setAttribute('data-base-transform', computedStyle.transform || '');
    });
    
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animateMouseParallax();
    }
    
    scrollCallbacks.push((sy) => { scrollY = sy; });
    
    // Пауза hero parallax коли секція поза viewport або вкладка прихована
    const heroObserver = new IntersectionObserver((entries) => {
        heroParallaxActive = entries[0].isIntersecting && !document.hidden;
    }, { threshold: 0 });
    heroObserver.observe(heroSection);
    document.addEventListener('visibilitychange', () => {
        heroParallaxActive = !document.hidden;
    });
}

// ===== ANIMATED COUNTER =====
const animateValue = (element, start, end, duration) => {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        element.textContent = value + (element.dataset.suffix || '');
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
};

const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
};

const counters = document.querySelectorAll('.stats-number, .master__stat strong');

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            entry.target.classList.add('counted');
            const text = entry.target.textContent;
            const value = parseInt(text.replace(/\D/g, ''));
            const suffix = text.replace(/[\d\s]/g, '');
            entry.target.dataset.suffix = suffix;
            animateValue(entry.target, 0, value, 2000);
        }
    });
}, observerOptions);

counters.forEach(counter => counterObserver.observe(counter));

// ===== CURSOR GLOW EFFECT (тільки широкі екрани, вимкнено для продуктивності) =====
const createCursorGlow = () => {
    // Вимкнено — економить CPU, можна увімкнути змінивши false на true
    if (false && window.matchMedia('(pointer: fine)').matches &&
        window.innerWidth > 1440 &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const cursor = document.createElement('div');
        cursor.className = 'cursor-glow';
        cursor.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            border: 2px solid #D4AF37;
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: transform 0.2s ease;
            display: block;
        `;
        document.body.appendChild(cursor);
        
        const cursorDot = document.createElement('div');
        cursorDot.className = 'cursor-dot';
        cursorDot.style.cssText = `
            position: fixed;
            width: 8px;
            height: 8px;
            background: #D4AF37;
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            display: block;
        `;
        document.body.appendChild(cursorDot);
        
        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;
        let cursorScale = 1;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        }, { passive: true });
        
        let cursorActive = true;
        const animateCursor = () => {
            if (!cursorActive) { requestAnimationFrame(animateCursor); return; }
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            cursor.style.transform = `translate(${cursorX - 10}px, ${cursorY - 10}px) scale(${cursorScale})`;
            cursorDot.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
            requestAnimationFrame(animateCursor);
        };
        document.addEventListener('visibilitychange', () => { cursorActive = !document.hidden; });
        animateCursor();
        
        const interactiveElements = document.querySelectorAll('a, button, input, textarea, select');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => { cursorScale = 1.5; });
            el.addEventListener('mouseleave', () => { cursorScale = 1; });
        });
    }
};

createCursorGlow();

// ===== PRELOADER — елегантний, під стиль сайту =====
const initPreloader = () => {
    const loader = document.getElementById('preloader');
    if (!loader) return;

    const progressBar = loader.querySelector('.preloader__progress-bar');
    const nails = loader.querySelectorAll('.preloader__nail');
    const minLoadTime = 350;
    const maxLoadTime = 3200;
    const startTime = Date.now();
    let progress = 0;
    let pageLoaded = document.readyState === 'complete';
    let hidden = false;

    const tryHide = () => {
        if (hidden) return;
        const elapsed = Date.now() - startTime;
        if (!pageLoaded || progress < 100 || elapsed < minLoadTime) return;
        hidden = true;
        loader.classList.add('hidden');
        setTimeout(() => {
            loader.remove();
            document.getElementById('preloader-critical')?.remove();
        }, 550);
    };

    const updateProgress = () => {
        progress += Math.random() * 18 + 10;
        if (progress > 100) progress = 100;

        if (progressBar) progressBar.style.width = progress + '%';

        nails.forEach((nail, i) => {
            const threshold = (i + 1) * 20;
            if (progress >= threshold) nail.classList.add('painted');
        });

        if (progress < 100) {
            setTimeout(updateProgress, 35 + Math.random() * 40);
        } else {
            tryHide();
        }
    };

    setTimeout(updateProgress, 50);

    if (pageLoaded) {
        setTimeout(tryHide, minLoadTime);
    } else {
        window.addEventListener('load', () => {
            pageLoaded = true;
            setTimeout(tryHide, Math.max(0, minLoadTime - (Date.now() - startTime)));
        }, { once: true });
    }

    setTimeout(() => {
        progress = 100;
        if (progressBar) progressBar.style.width = '100%';
        nails.forEach(nail => nail.classList.add('painted'));
        pageLoaded = true;
        tryHide();
    }, maxLoadTime);
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreloader);
} else {
    initPreloader();
}

// ===== BOOKING BUTTON ACTIONS =====
const bookingButtons = document.querySelectorAll('[data-modal="booking"]');

bookingButtons.forEach(button => {
    button.addEventListener('click', () => {
        const bookingSection = document.getElementById('booking');
        if (bookingSection) {
            smoothScrollTo(bookingSection);
            
            // Focus on first input after scroll
            setTimeout(() => {
                const firstInput = bookingSection.querySelector('input');
                if (firstInput) {
                    firstInput.focus();
                }
            }, 800);
        }
    });
});

// Додатковий fade observer прибрано — він конфліктував з AOS і каруселлю відгуків

// ===== DATE PICKER SETUP =====
const dateInput = document.querySelector('input[type="date"]');
if (dateInput) {
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
}

// ===== CONSOLE MESSAGE =====
console.log('%c✨ Курси манікюру ✨', 'font-size: 24px; font-weight: bold; color: #FF7F50; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);');
console.log('%cМистецтво красивих нігтів', 'font-size: 14px; color: #a0a0a0;');
console.log('%cСайт завантажено успішно!', 'font-size: 12px; color: #FF7F50;');

// ===== PERFORMANCE MONITORING =====
window.addEventListener('load', () => {
    const loadTime = performance.now();
    console.log(`⚡ Page loaded in ${(loadTime / 1000).toFixed(2)}s`);
    updateBackToTopVisibility();

    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
    const deviceType = isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop';
    console.log(`📱 Device: ${deviceType} (${window.innerWidth}x${window.innerHeight})`);
});

// ===== HANDLE ORIENTATION CHANGE & RESIZE (один debounce) =====
const handleResizeOrOrientation = () => {
    if (typeof AOS !== 'undefined') AOS.refresh();
    updateScrollProgress();
};
const debouncedResize = debounce(handleResizeOrOrientation, 250);

window.addEventListener('orientationchange', debouncedResize);
window.addEventListener('resize', debouncedResize, { passive: true });

// ===== ДОДАТКОВІ ОПТИМІЗАЦІЇ ПРОДУКТИВНОСТІ =====


// AOS вже ініціалізовано вище - не дублювати

// ===== ДОДАТКОВІ ФІЧІ =====

// Countdown до старту курсу (3 квітня)
const countdownEl = document.getElementById('countdown-value');
if (countdownEl) {
    const now = new Date();
    let courseStart = new Date(now.getFullYear(), 3, 3); // 3 квітня
    if (now >= courseStart) courseStart = new Date(now.getFullYear() + 1, 3, 3);
    const updateCountdown = () => {
        const n = new Date();
        if (n >= courseStart) {
            countdownEl.textContent = 'Старт!';
            return;
        }
        const diff = courseStart - n;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        countdownEl.textContent = days + ' дн. ' + hours + ' год.';
    };
    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 60000);
    window.addEventListener('beforeunload', () => clearInterval(countdownInterval));
}

// Copy to clipboard + Toast
const toastCopy = document.getElementById('toast-copy');
const showToast = () => {
    if (!toastCopy) return;
    toastCopy.classList.add('visible');
    setTimeout(() => toastCopy.classList.remove('visible'), 2000);
};

// Copy при кліку на кнопки з data-copy
document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(this.dataset.copy).then(showToast);
        }
    });
});

// Footer Share
const pageUrl = encodeURIComponent(window.location.href);
document.querySelectorAll('.footer__share-tg').forEach(a => {
    a.href = 'https://t.me/share/url?url=' + pageUrl;
});
document.querySelectorAll('.footer__share-fb').forEach(a => {
    a.href = 'https://www.facebook.com/sharer/sharer.php?u=' + pageUrl;
});

document.querySelector('[data-share="copy"]')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(window.location.href).then(showToast);
    }
});

// ===== ESC ЗАКРИВАЄ МОДАЛКИ =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (typeof closePaymentModal === 'function') closePaymentModal();
        if (typeof closeSuccessModal === 'function') closeSuccessModal();
        document.querySelector('.gallery-slider-modal .gallery-slider__close')?.click();
    }
});

