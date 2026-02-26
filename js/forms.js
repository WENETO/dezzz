// ===== ОБРАБОТКА ФОРМ С ОТПРАВКОЙ В TELEGRAM =====

// НАСТРОЙКИ TELEGRAM - ВСТАВЬТЕ СВОИ ДАННЫЕ!
const TELEGRAM_CONFIG = {
    token: '8791864673:AAFJNXdyJ3HmJ_kKyhw-bfLuB6JoicpxTng', // Ваш токен
    chatId: '2068108259'      // Ваш Chat ID
};

// Человеческие названия для услуг
const serviceNames = {
    cockroach: 'Уничтожение тараканов',
    bedbug: 'Уничтожение клопов',
    rodent: 'Уничтожение грызунов',
    disinfection: 'Дезинфекция помещений',
    complex: 'Комплексная обработка'
};

// Человеческие названия для объектов
const propertyNames = {
    flat: 'Квартира',
    house: 'Частный дом',
    office: 'Офис',
    cafe: 'Кафе/ресторан',
    warehouse: 'Склад/производство'
};

// Человеческие названия для опций
const optionNames = {
    urgent: 'Срочный выезд (+20%)',
    strengthened: 'Усиленная защита (+15%)',
    barrier: 'Барьерная защита (+20%)',
    odorless: 'Препараты без запаха (+20%)',
    sticker: 'Наклейка сеточки от тараканов (+5%)'
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Forms.js загружен и работает');
    console.log('🔧 Токен Telegram:', TELEGRAM_CONFIG.token ? 'Установлен' : 'Не установлен');
    
    // Инициализируем все формы
    initAllForms();
});

// Инициализация всех форм
function initAllForms() {
    console.log('Поиск форм на странице...');
    
    // ФОРМА КОНСУЛЬТАЦИИ
    const consultForm = document.getElementById('consultForm');
    if (consultForm) {
        console.log('✅ Найдена форма консультации');
        consultForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('📤 Отправка формы консультации');
            submitConsultForm(this);
        });
    }
    
    // ФОРМА ЗАКАЗА (самая важная!)
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        console.log('✅ Найдена форма заказа');
        
        // Добавляем проверку чекбокса
        const memoCheckbox = orderForm.querySelector('#clientMemoAgreement');
        const submitBtn = orderForm.querySelector('button[type="submit"]');
        
        if (memoCheckbox && submitBtn) {
            submitBtn.disabled = true;
            memoCheckbox.addEventListener('change', function() {
                submitBtn.disabled = !this.checked;
                console.log('Чекбокс изменен, кнопка:', submitBtn.disabled ? 'заблокирована' : 'активна');
            });
        }
        
        // Обработчик отправки
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('📤 Отправка формы заказа');
            submitOrderForm(this);
        });
    } else {
        console.warn('❌ Форма заказа не найдена!');
    }
    
    // ФОРМА В ФУТЕРЕ
    const footerForm = document.getElementById('footerForm');
    if (footerForm) {
        console.log('✅ Найдена форма в футере');
        footerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('📤 Отправка формы футера');
            submitFooterForm(this);
        });
    }
    
    // ФОРМА КАЛЬКУЛЯТОРА
    const calculatorForm = document.getElementById('calculatorForm');
    if (calculatorForm) {
        console.log('✅ Найдена форма калькулятора');
        calculatorForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('📤 Открытие окна заказа из калькулятора');
            openOrderModalFromCalculator();
        });
    }
    
    // ФОРМА ОТЗЫВА
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        console.log('✅ Найдена форма отзыва');
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('📤 Отправка формы отзыва');
            submitReviewForm(this);
        });
    }
    
    // КНОПКИ CTA
    const ctaBtn = document.querySelector('.cta-btn[data-modal="consult"]');
    if (ctaBtn) {
        console.log('✅ Найдена CTA кнопка');
        ctaBtn.addEventListener('click', function() {
            console.log('📤 Открытие окна консультации из CTA');
            // Данные автоматически подхватятся через data-modal атрибут
        });
    }
}

// ОТПРАВКА ФОРМЫ КОНСУЛЬТАЦИИ
async function submitConsultForm(form) {
    const formData = new FormData(form);
    const data = {
        name: formData.get('name') || 'Не указано',
        phone: formData.get('phone') || 'Не указан',
        message: formData.get('message') || 'Не указано',
        formType: 'Бесплатная консультация',
        timestamp: new Date().toLocaleString('ru-RU'),
        pageUrl: window.location.href
    };
    
    console.log('Данные консультации:', data);
    
    const success = await sendToTelegram(data);
    
    if (success) {
        showNotification('✓ Заявка на консультацию отправлена!', 'success');
        closeModal(form.closest('.modal'));
        form.reset();
    }
}

// ОТПРАВКА ФОРМЫ ЗАКАЗА (исправленная!)
async function submitOrderForm(form) {
    console.log('🔍 Начало отправки формы заказа');
    
    const formData = new FormData(form);
    
    // Проверка согласия с памяткой
    const memoAgreement = formData.get('clientMemoAgreement');
    if (!memoAgreement) {
        console.warn('❌ Нет согласия с памяткой');
        showNotification('Необходимо подтвердить согласие с Памяткой клиенту', 'error');
        return;
    }
    
    // Собираем данные
    const data = {
        name: formData.get('name') || 'Не указано',
        phone: formData.get('phone') || 'Не указан',
        service: formData.get('service') || 'Не указана',
        address: formData.get('address') || 'Не указан',
        formType: 'Заказ услуги',
        timestamp: new Date().toLocaleString('ru-RU'),
        pageUrl: window.location.href
    };
    
    console.log('📦 Данные заказа:', data);
    
    // Получаем данные калькулятора из sessionStorage
    const calculatorData = sessionStorage.getItem('calculatorData');
    if (calculatorData) {
        data.calculator = JSON.parse(calculatorData);
        console.log('📊 Данные калькулятора:', data.calculator);
        sessionStorage.removeItem('calculatorData');
    }
    
    // Отправляем в Telegram
    const success = await sendToTelegram(data);
    
    if (success) {
        console.log('✅ Заявка успешно отправлена в Telegram');
        showNotification('✓ Заказ оформлен! Мы свяжемся с вами.', 'success');
        
        // Закрываем модальное окно
        const modal = form.closest('.modal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        
        // Очищаем форму
        form.reset();
        
        // Сбрасываем чекбокс
        const memoCheckbox = form.querySelector('#clientMemoAgreement');
        const submitBtn = form.querySelector('button[type="submit"]');
        if (memoCheckbox && submitBtn) {
            memoCheckbox.checked = false;
            submitBtn.disabled = true;
        }
    } else {
        console.error('❌ Ошибка отправки в Telegram');
        showNotification('Ошибка отправки. Попробуйте позже.', 'error');
    }
}

// ОТПРАВКА ФОРМЫ В ФУТЕРЕ
async function submitFooterForm(form) {
    const formData = new FormData(form);
    const data = {
        name: formData.get('name') || 'Не указано',
        phone: formData.get('phone') || 'Не указан',
        formType: 'Обратный звонок (футер)',
        timestamp: new Date().toLocaleString('ru-RU'),
        pageUrl: window.location.href
    };
    
    console.log('Данные футера:', data);
    
    const success = await sendToTelegram(data);
    
    if (success) {
        showNotification('✓ Заявка на звонок отправлена!', 'success');
        form.reset();
    }
}

// ОТПРАВКА ФОРМЫ ОТЗЫВА
async function submitReviewForm(form) {
    const formData = new FormData(form);
    const data = {
        name: formData.get('name') || 'Не указано',
        city: formData.get('city') || 'Не указан',
        service: formData.get('service') || 'Не указана',
        rating: formData.get('rating') || '5',
        review: formData.get('review') || 'Не указан',
        formType: 'Отзыв клиента',
        timestamp: new Date().toLocaleString('ru-RU'),
        pageUrl: window.location.href
    };
    
    console.log('Данные отзыва:', data);
    
    const success = await sendToTelegram(data);
    
    if (success) {
        showNotification('✓ Спасибо за отзыв!', 'success');
        closeModal(form.closest('.modal'));
        form.reset();
        resetReviewStars();
    }
}

// ОТКРЫТИЕ ОКНА ЗАКАЗА ИЗ КАЛЬКУЛЯТОРА (исправленная!)
function openOrderModalFromCalculator() {
    console.log('🔍 Открытие окна заказа из калькулятора');
    
    // Получаем данные из калькулятора
    const serviceType = document.getElementById('serviceType');
    const propertyType = document.getElementById('propertyType');
    const area = document.getElementById('area');
    const totalPrice = document.getElementById('totalPrice');
    
    if (!serviceType || !propertyType || !area || !totalPrice) {
        showNotification('Ошибка: не найдены поля калькулятора', 'error');
        return;
    }
    
    // Проверяем, выбраны ли услуги
    if (!serviceType.value || !propertyType.value) {
        showNotification('Пожалуйста, выберите услугу и тип объекта', 'error');
        return;
    }
    
    // Получаем человеческие названия
    const serviceText = serviceNames[serviceType.value] || serviceType.options[serviceType.selectedIndex]?.text || 'Не выбрано';
    const propertyText = propertyNames[propertyType.value] || propertyType.options[propertyType.selectedIndex]?.text || 'Не выбрано';
    const areaValue = area.value;
    const priceValue = totalPrice.textContent;
    
    // Получаем выбранные опции
    const selectedOptions = [];
    const checkboxes = document.querySelectorAll('input[name="options"]:checked');
    checkboxes.forEach(checkbox => {
        selectedOptions.push(optionNames[checkbox.value] || checkbox.value);
    });
    
    console.log('📊 Данные из калькулятора:', {
        service: serviceText,
        property: propertyText,
        area: areaValue,
        options: selectedOptions,
        price: priceValue
    });
    
    // Формируем текст услуги
    let serviceText_full = `${serviceText} для ${propertyText} (${areaValue} м²)`;
    if (selectedOptions.length > 0) {
        serviceText_full += ` + ${selectedOptions.join(', ')}`;
    }
    serviceText_full += ` - ${priceValue}`;
    
    // Сохраняем данные калькулятора
    const calculatorData = {
        service: serviceText,
        property: propertyText,
        area: areaValue,
        options: selectedOptions,
        price: priceValue
    };
    sessionStorage.setItem('calculatorData', JSON.stringify(calculatorData));
    
    // Заполняем поле услуги в форме заказа
    const serviceInput = document.getElementById('serviceInput');
    if (serviceInput) {
        serviceInput.value = serviceText_full;
        console.log('✅ Поле услуги заполнено:', serviceText_full);
    } else {
        console.error('❌ Поле serviceInput не найдено!');
    }
    
    // Открываем модальное окно заказа
    const orderModal = document.getElementById('orderModal');
    if (orderModal) {
        console.log('✅ Открываем модальное окно заказа');
        
        // Закрываем все другие модальные окна
        closeAllModals();
        
        // Открываем окно заказа
        orderModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Сбрасываем состояние кнопки
        const submitBtn = orderModal.querySelector('button[type="submit"]');
        const memoCheckbox = orderModal.querySelector('#clientMemoAgreement');
        if (submitBtn && memoCheckbox) {
            submitBtn.disabled = true;
            memoCheckbox.checked = false;
            console.log('✅ Кнопка отправки заблокирована, чекбокс сброшен');
        }
    } else {
        console.error('❌ Модальное окно orderModal не найдено!');
        showNotification('Ошибка: не найдено окно заказа', 'error');
    }
}

// ОТПРАВКА В TELEGRAM
async function sendToTelegram(data) {
    console.log('📤 Отправка в Telegram...', data);
    
    const message = formatTelegramMessage(data);
    
    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_CONFIG.token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CONFIG.chatId,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        const result = await response.json();
        console.log('📨 Ответ от Telegram:', result);
        
        return result.ok;
    } catch (error) {
        console.error('❌ Ошибка отправки в Telegram:', error);
        return false;
    }
}

// ФОРМАТИРОВАНИЕ СООБЩЕНИЯ
function formatTelegramMessage(data) {
    let message = `<b>🔔 НОВАЯ ЗАЯВКА С САЙТА DEZ-ONE</b>\n`;
    message += `━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `<b>📋 Форма:</b> ${data.formType}\n`;
    message += `<b>📅 Дата:</b> ${data.timestamp}\n`;
    message += `<b>🌐 Страница:</b> ${data.pageUrl}\n`;
    message += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    message += `<b>📝 ДАННЫЕ КЛИЕНТА:</b>\n`;
    
    if (data.name) message += `<b>Имя:</b> ${data.name}\n`;
    if (data.phone) message += `<b>Телефон:</b> ${data.phone}\n`;
    if (data.email) message += `<b>Email:</b> ${data.email}\n`;
    if (data.service) message += `<b>Услуга:</b> ${data.service}\n`;
    if (data.address) message += `<b>Адрес:</b> ${data.address}\n`;
    if (data.message) message += `<b>Сообщение:</b> ${data.message}\n`;
    if (data.city) message += `<b>Город:</b> ${data.city}\n`;
    if (data.rating) {
        const stars = '★'.repeat(parseInt(data.rating)) + '☆'.repeat(5 - parseInt(data.rating));
        message += `<b>Оценка:</b> ${stars} (${data.rating}/5)\n`;
    }
    if (data.review) message += `<b>Отзыв:</b> ${data.review}\n`;
    
    if (data.calculator) {
        message += `\n<b>📊 ДЕТАЛИ КАЛЬКУЛЯТОРА:</b>\n`;
        message += `<b>Услуга:</b> ${data.calculator.service}\n`;
        message += `<b>Объект:</b> ${data.calculator.property}\n`;
        message += `<b>Площадь:</b> ${data.calculator.area} м²\n`;
        if (data.calculator.options && data.calculator.options.length > 0) {
            message += `<b>Опции:</b> ${data.calculator.options.join(', ')}\n`;
        }
        message += `<b>Цена:</b> ${data.calculator.price}\n`;
    }
    
    message += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `📱 <b>DEZ-ONE</b> | Профессиональная дезинсекция`;
    
    return message;
}

// ПОКАЗ УВЕДОМЛЕНИЯ
function showNotification(message, type = 'info') {
    console.log('🔔 Уведомление:', message, type);
    
    const oldNotification = document.querySelector('.notification');
    if (oldNotification) oldNotification.remove();
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    let bgColor = '#f9a826';
    if (type === 'success') bgColor = '#2a6b3f';
    if (type === 'error') bgColor = '#dc3545';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        font-family: 'Open Sans', sans-serif;
        font-size: 14px;
        max-width: 400px;
        animation: slideIn 0.3s ease;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ЗАКРЫТЬ МОДАЛЬНОЕ ОКНО
function closeModal(modal) {
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ЗАКРЫТЬ ВСЕ МОДАЛЬНЫЕ ОКНА
function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// СБРОС ЗВЕЗД РЕЙТИНГА
function resetReviewStars() {
    const stars = document.querySelectorAll('.star');
    const ratingValue = document.getElementById('ratingValue');
    
    if (stars.length > 0 && ratingValue) {
        stars.forEach(s => {
            s.classList.remove('selected');
            s.style.color = '#ddd';
        });
        if (stars[4]) {
            stars[4].classList.add('selected');
            stars[4].style.color = '#ff9800';
        }
        ratingValue.value = '5';
    }
}

// Добавляем стили для анимаций
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);