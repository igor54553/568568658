/**
 * ===== PAYMENT SYSTEM - WAYFORPAY INTEGRATION =====
 * 
 * Чистий код з обробкою помилок та оптимізацією
 * 
 * @author Senior Developer
 * @version 2.0
 */

// ===== КОНФІГУРАЦІЯ WAYFORPAY =====
const WAYFORPAY_CONFIG = {
    merchantAccount: 'igor54553_github_io1',
    merchantSecretKey: 'da1ee57610f45f7fd1674a3e051a3aee73cf8b9a',
    merchantPassword: '9a060d2670831e4fb319a72fbf6c67c0',
    merchantDomainName: window.location.hostname,
    returnUrl: window.location.origin + '/success.html',
    failureUrl: window.location.origin + '/failure.html'
};

// ===== КОНФІГУРАЦІЯ КУРСІВ =====
const COURSE_LINKS = {
    basic: 'https://www.instagram.com/',
    premium: 'https://your-course-platform.com/premium-course'
};

// ===== СТАН ДОДАТКУ =====
let currentCourse = null;

// ===== УТІЛІТИ =====
/**
 * Валідація email адреси
 * @param {string} email - Email для перевірки
 * @returns {boolean} - true якщо email валідний
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email?.trim() || '');
};

/**
 * Збереження даних про оплату
 * @param {Object} data - Дані для збереження
 */
const savePaymentData = (data) => {
    try {
        const paymentData = {
            ...data,
            timestamp: Date.now()
        };
        
        // Зберігаємо в обох сховищах для надійності
        localStorage.setItem('paymentData', JSON.stringify(paymentData));
        localStorage.setItem('buyer_email', data.email || '');
        sessionStorage.setItem('paymentData', JSON.stringify(paymentData));
        sessionStorage.setItem('buyer_email', data.email || '');
        
        console.log('💾 Дані збережено:', paymentData);
    } catch (error) {
        console.error('❌ Помилка збереження даних:', error);
    }
};

// Відкриття модального вікна оплати (з обробкою помилок)
function openPaymentModal(courseType, courseName, coursePrice, wayForPayUrl = null) {
    try {
        // Посилання на WayForPay кнопки для курсів
        // ВАЖЛИВО: У кабінеті WayForPay треба налаштувати returnUrl для цих кнопок:
        // 1. Зайдіть в кабінет WayForPay (https://merchant.wayforpay.com/)
        // 2. Перейдіть в розділ "Кнопки оплати" або "Widget"
        // 3. Для кожної кнопки (basic та premium) встановіть:
        //    - returnUrl: https://ваш-домен.com/success.html
        //    - failureUrl: https://ваш-домен.com/failure.html
        // 4. ВИМКНІТЬ опцію "Відправка POST на returnUrl" або "POST callback" 
        //    (це викликає 405 помилку, оскільки success.html не обробляє POST)
        // 5. Збережіть зміни
        const defaultWayForPayUrls = {
            starter: 'https://secure.wayforpay.com/button/b58de65b60395',
            basic: 'https://secure.wayforpay.com/button/b58de65b60395',
            standard: 'https://secure.wayforpay.com/button/b58de65b60395',
            premium: 'https://secure.wayforpay.com/button/bfa934ae8c60a',
            vip: 'https://secure.wayforpay.com/button/bfa934ae8c60a'
        };
        
        currentCourse = {
            type: courseType,
            name: courseName || 'Курс',
            price: coursePrice || 0,
            wayForPayUrl: wayForPayUrl || (defaultWayForPayUrls[courseType] || null)
        };
        
        const courseTitleEl = document.getElementById('courseTitle');
        if (courseTitleEl) {
            courseTitleEl.textContent = currentCourse.name;
        }
        
        const coursePriceEl = document.getElementById('coursePrice');
        if (coursePriceEl) {
            coursePriceEl.textContent = currentCourse.price + ' грн';
        }
        
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.classList.add('active');
        }
        
        if (document.body) {
            document.body.style.overflow = 'hidden';
        }
        
        // Фокус на поле email
        setTimeout(function() {
            try {
                const emailInput = document.getElementById('email');
                if (emailInput) {
                    emailInput.focus();
                }
            } catch (e) {
                // Ігноруємо помилки фокусу
            }
        }, 300);
    } catch (error) {
        console.warn('⚠️ Помилка відкриття модального вікна:', error.message || error);
        showError('Помилка відкриття форми оплати. Спробуйте ще раз.');
    }
}

// Закриття модального вікна оплати (з обробкою помилок)
function closePaymentModal() {
    try {
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.classList.remove('active');
        }
        
        if (document.body) {
            document.body.style.overflow = '';
        }
        
        const form = document.getElementById('paymentForm');
        if (form) {
            form.reset();
        }
        
        const wayForPayContainer = document.getElementById('wayForPayButtonContainer');
        if (wayForPayContainer) {
            wayForPayContainer.style.display = 'none';
        }
        
        currentCourse = null;
    } catch (error) {
        console.warn('⚠️ Помилка закриття модального вікна:', error.message || error);
    }
}

// ===== ОБРОБКА ПЛАТЕЖІВ =====

/**
 * Обробка кліку на кнопку WayForPay
 * @param {Event} event - Подія кліку
 */
function handleWayForPayClick(event) {
    event.preventDefault();
    
    // Валідація курсу
    if (!currentCourse) {
        showError('Помилка: курс не вибрано');
        return;
    }
    
    // Отримання та валідація email
    const emailInput = document.getElementById('email');
    const email = emailInput?.value.trim() || '';
    
    if (!email || !isValidEmail(email)) {
        showError('Будь ласка, спочатку введіть коректний email адрес');
        emailInput?.focus();
        return;
    }
    
    // Валідація посилання WayForPay
    if (!currentCourse.wayForPayUrl) {
        showError('Помилка: посилання на оплату не знайдено');
        return;
    }
    
    // Збереження даних
    savePaymentData({
        email,
        courseType: currentCourse.type,
        courseName: currentCourse.name,
        price: currentCourse.price,
        wayForPayUrl: currentCourse.wayForPayUrl
    });
    
    // Закриття модального вікна
    closePaymentModal();
    
    // Підготовка URL з параметрами
    try {
        const wayForPayUrl = new URL(currentCourse.wayForPayUrl);
        wayForPayUrl.searchParams.set('courseType', currentCourse.type);
        wayForPayUrl.searchParams.set('buyerEmail', encodeURIComponent(email));
        window.open(wayForPayUrl.toString(), '_blank');
    } catch (error) {
        console.error('❌ Помилка відкриття WayForPay:', error);
        window.open(currentCourse.wayForPayUrl, '_blank');
    }
}

// Обробка відправки форми оплати
async function handlePaymentSubmit(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
        showError('Будь ласка, введіть коректний email адрес');
        return;
    }
    
    if (!currentCourse) {
        showError('Помилка: курс не вибрано');
        return;
    }
    
    // Показуємо індикатор завантаження
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Обробка...';
    
    try {
        // Якщо є посилання на WayForPay кнопку (для базового або преміум курсу)
        if (currentCourse.wayForPayUrl && (currentCourse.type === 'basic' || currentCourse.type === 'premium')) {
            // Перевіряємо, чи посилання валідне
            if (!currentCourse.wayForPayUrl || currentCourse.wayForPayUrl === '') {
                showError('Помилка: посилання на оплату не знайдено');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                return;
            }
            
            // Зберігаємо email в localStorage та sessionStorage перед переходом на WayForPay
            const paymentDataToSave = {
                email: email,
                courseType: currentCourse.type,
                courseName: currentCourse.name,
                price: currentCourse.price,
                wayForPayUrl: currentCourse.wayForPayUrl,
                timestamp: Date.now() // Додаємо timestamp для перевірки актуальності
            };
            
            // Зберігаємо в localStorage (для основної вкладки)
            localStorage.setItem('paymentData', JSON.stringify(paymentDataToSave));
            localStorage.setItem('buyer_email', email);
            
            // Також зберігаємо в sessionStorage (для синхронізації між вкладками)
            sessionStorage.setItem('paymentData', JSON.stringify(paymentDataToSave));
            sessionStorage.setItem('buyer_email', email);
            
            console.log('💾 Дані збережено перед переходом на WayForPay:', paymentDataToSave);
            
            // Відкриваємо WayForPay в новій вкладці
            // Додаємо дані до URL як параметри (на випадок, якщо WayForPay передасть їх назад)
            const wayForPayUrlWithParams = new URL(currentCourse.wayForPayUrl);
            wayForPayUrlWithParams.searchParams.set('courseType', currentCourse.type);
            wayForPayUrlWithParams.searchParams.set('buyerEmail', encodeURIComponent(email));
            
            window.open(wayForPayUrlWithParams.toString(), '_blank');
            
            return;
        }
        
        // Стандартна обробка для інших курсів (якщо потрібно)
        // Перевіряємо, чи налаштований merchantAccount
        if (!WAYFORPAY_CONFIG.merchantAccount || WAYFORPAY_CONFIG.merchantAccount === 'YOUR_MERCHANT_ACCOUNT' || WAYFORPAY_CONFIG.merchantAccount === '') {
            showError('Помилка: merchant account не налаштовано. Будь ласка, зверніться до адміністратора.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            return;
        }
        
        // Створюємо унікальний orderReference
        const orderReference = 'ORDER_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Підготовка даних для WayForPay
        const orderDate = Math.floor(Date.now() / 1000);
        const amount = currentCourse.price;
        
        // Створюємо підпис для WayForPay
        const merchantSignature = createWayForPaySignature({
            merchantAccount: WAYFORPAY_CONFIG.merchantAccount,
            merchantDomainName: WAYFORPAY_CONFIG.merchantDomainName,
            orderReference: orderReference,
            orderDate: orderDate,
            amount: amount,
            currency: 'UAH',
            productName: currentCourse.name,
            productCount: 1,
            productPrice: amount
        });
        
        // Зберігаємо дані в localStorage для подальшої обробки
        localStorage.setItem('paymentData', JSON.stringify({
            email: email,
            courseType: currentCourse.type,
            courseName: currentCourse.name,
            orderReference: orderReference,
            amount: amount
        }));
        // Також зберігаємо як buyer_email для сумісності
        localStorage.setItem('buyer_email', email);
        
        // Створюємо форму для WayForPay
        const wayForPayForm = document.createElement('form');
        wayForPayForm.method = 'POST';
        wayForPayForm.action = 'https://secure.wayforpay.com/pay';
        wayForPayForm.style.display = 'none';
        
        const fields = {
            merchantAccount: WAYFORPAY_CONFIG.merchantAccount,
            merchantDomainName: WAYFORPAY_CONFIG.merchantDomainName,
            orderReference: orderReference,
            orderDate: orderDate,
            amount: amount,
            currency: 'UAH',
            productName: currentCourse.name,
            productCount: 1,
            productPrice: amount,
            merchantSignature: merchantSignature,
            returnUrl: WAYFORPAY_CONFIG.returnUrl,
            failureUrl: WAYFORPAY_CONFIG.failureUrl,
            clientEmail: email,
            language: 'UA'
        };
        
        for (const [key, value] of Object.entries(fields)) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value;
            wayForPayForm.appendChild(input);
        }
        
        document.body.appendChild(wayForPayForm);
        wayForPayForm.submit();
        
    } catch (error) {
        console.warn('⚠️ Помилка при обробці оплати:', error.message || error);
        showError('Сталася помилка. Спробуйте ще раз.');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }
}

// Створення підпису для WayForPay
function createWayForPaySignature(data) {
    const signatureString = [
        data.merchantAccount,
        data.merchantDomainName,
        data.orderReference,
        data.orderDate,
        data.amount,
        data.currency,
        data.productName,
        data.productCount,
        data.productPrice
    ].join(';');
    
    // Використовуємо CryptoJS для створення HMAC-MD5 (WayForPay використовує MD5)
    if (typeof CryptoJS !== 'undefined' && CryptoJS.HmacMD5) {
        return CryptoJS.HmacMD5(signatureString, WAYFORPAY_CONFIG.merchantSecretKey).toString();
    } else {
        // Fallback - якщо CryptoJS не завантажено
        console.warn('⚠️ CryptoJS не завантажено. Будь ласка, перезавантажте сторінку.');
        // Не викидаємо помилку, щоб не ламати роботу сайту
        return '';
    }
}

// Показ помилки (без викидання винятків)
function showError(message) {
    try {
        if (!message || typeof message !== 'string') {
            console.warn('⚠️ showError: невалідне повідомлення');
            return;
        }
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'payment-error';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        
        const form = document.getElementById('paymentForm');
        if (form) {
            // Видаляємо попередні помилки
            const existingErrors = form.querySelectorAll('.payment-error');
            existingErrors.forEach(function(err) {
                try {
                    err.remove();
                } catch (e) {
                    // Ігноруємо помилки видалення
                }
            });
            
            // Додаємо нову помилку
            form.insertBefore(errorDiv, form.firstChild);
            
            // Автоматично видаляємо через 5 секунд
            setTimeout(function() {
                try {
                    if (errorDiv.parentNode) {
                        errorDiv.remove();
                    }
                } catch (e) {
                    // Ігноруємо помилки видалення
                }
            }, 5000);
        } else {
            // Якщо форма не знайдена, показуємо в консолі
            console.warn('⚠️ ' + message);
        }
    } catch (error) {
        // Якщо щось пішло не так, просто логуємо
        console.warn('⚠️ Помилка відображення повідомлення:', error);
        console.warn('⚠️ ' + message);
    }
}

// Відкриття модального вікна успіху
function openSuccessModal(courseLink) {
    if (courseLink) {
        document.getElementById('courseLink').href = courseLink;
        document.getElementById('courseLinkContainer').style.display = 'block';
    }
    document.getElementById('successModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Закриття модального вікна успіху
function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('active');
    document.body.style.overflow = '';
}


// Закриття модальних вікон по ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closePaymentModal();
        closeSuccessModal();
    }
});

