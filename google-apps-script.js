/**
 * Google Apps Script для відправки email після успішної оплати
 * та для прийому заявок з форми у футері/контактах
 * 
 * ІНСТРУКЦІЯ З НАЛАШТУВАННЯ:
 * 1. Відкрийте https://script.google.com/
 * 2. Створіть новий проект
 * 3. Вставте цей код
 * 4. Збережіть проект
 * 5. Натисніть "Розгорнути" -> "Нове розгортання"
 * 6. Виберіть тип "Веб-додаток"
 * 7. Виконайте як: "Я"
 * 8. Права доступу: "Доступ для всіх"
 * 9. Натисніть "Розгорнути"
 * 10. Скопіюйте URL розгортання та вставте його в success.html як APPS_SCRIPT_URL
 */

function doPost(e) {
    try {
        // Отримуємо дані з POST запиту
        var data = JSON.parse(e.postData.contents || "{}");
        
        // Витягуємо дані
        var formType = (data.formType || data.type || "").trim();

        // ===== ЗАЯВКИ З ФОРМИ =====
        if (formType === "booking") {
            var adminEmail = "info@example.ua"; // TODO: замініть на реальну пошту
            var name = (data.name || "").trim();
            var phone = (data.phone || "").trim();
            var email = (data.email || "").trim();
            var message = (data.message || "").trim();
            var pageUrl = (data.pageUrl || "").trim();
            var sentAt = (data.sentAt || "").trim();

            if (!name || !phone || !message) {
                return ContentService
                    .createTextOutput(JSON.stringify({
                        ok: false,
                        error: "missing name, phone or message"
                    }))
                    .setMimeType(ContentService.MimeType.JSON);
            }

            var subject = "Нова заявка з сайту";
            var htmlBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">';
            htmlBody += '<h2 style="color: #2d1b0f;">Нова заявка з форми</h2>';
            htmlBody += '<p><strong>Ім\'я:</strong> ' + name + '</p>';
            htmlBody += '<p><strong>Телефон:</strong> ' + phone + '</p>';
            htmlBody += '<p><strong>Email:</strong> ' + (email || 'Не вказано') + '</p>';
            htmlBody += '<p><strong>Повідомлення:</strong><br>' + message + '</p>';
            if (pageUrl) {
                htmlBody += '<p><strong>Сторінка:</strong> ' + pageUrl + '</p>';
            }
            if (sentAt) {
                htmlBody += '<p><strong>Час:</strong> ' + sentAt + '</p>';
            }
            htmlBody += '</div>';

            var mailOptions = {
                to: adminEmail,
                subject: subject,
                htmlBody: htmlBody
            };
            if (email) {
                mailOptions.replyTo = email;
            }

            MailApp.sendEmail(mailOptions);

            return ContentService
                .createTextOutput(JSON.stringify({
                    ok: true,
                    message: "Booking request sent"
                }))
                .setMimeType(ContentService.MimeType.JSON);
        }

        // ===== ОПЛАТА =====
        var email = (data.email || "").trim();
        var courseType = (data.courseType || "").trim();
        var courseName = (data.courseName || "").trim();
        var courseLink = (data.courseLink || "").trim();

        // Перевірка обов'язкових полів
        if (!email || !courseType) {
            return ContentService
                .createTextOutput(JSON.stringify({
                    ok: false,
                    error: "missing email or courseType"
                }))
                .setMimeType(ContentService.MimeType.JSON);
        }
        
        // Визначаємо назву курсу та посилання
        var finalCourseName = courseName || (courseType === 'basic' ? 'Базовий курс' : 'Преміум курс');
        var finalCourseLink = courseLink || (courseType === 'basic' ? 'https://www.instagram.com/' : 'https://your-course-platform.com/premium-course');
        
        // Формуємо тему листа залежно від типу курсу
        var subject = courseType === 'basic' 
            ? 'Дякуємо за придбання базового курсу!'
            : 'Дякуємо за придбання преміум курсу!';
        
        // Формуємо тіло листа
        var htmlBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">';
        htmlBody += '<div style="background-color: #2d1b0f; padding: 30px; border-radius: 10px; color: #FFF8DC;">';
        htmlBody += '<h1 style="color: #FF7F50; margin-top: 0;">Дякуємо за придбання!</h1>';
        htmlBody += '<p style="font-size: 16px; line-height: 1.6;">Ваша оплата успішно оброблена.</p>';
        htmlBody += '<p style="font-size: 16px; line-height: 1.6;"><strong>Курс:</strong> ' + finalCourseName + '</p>';
        htmlBody += '<div style="margin: 30px 0; text-align: center;">';
        htmlBody += '<a href="' + finalCourseLink + '" style="display: inline-block; padding: 15px 30px; background: linear-gradient(135deg, #FF7F50 0%, #FF8C42 100%); color: #FFF8DC; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 18px;">Перейти до курсу</a>';
        htmlBody += '</div>';
        htmlBody += '<p style="font-size: 14px; color: #F5F5DC; margin-top: 30px;">Якщо кнопка не працює, скопіюйте та вставте це посилання у ваш браузер:</p>';
        htmlBody += '<p style="font-size: 14px; color: #FFA07A; word-break: break-all;">' + finalCourseLink + '</p>';
        htmlBody += '<p style="font-size: 14px; color: #F5F5DC; margin-top: 20px;">Бажаємо успішного навчання!</p>';
        htmlBody += '</div>';
        htmlBody += '</div>';
        
        // Відправляємо лист
        MailApp.sendEmail({
            to: email,
            subject: subject,
            htmlBody: htmlBody
        });
        
        // Повертаємо успішну відповідь
        return ContentService
            .createTextOutput(JSON.stringify({
                ok: true,
                message: "Email sent successfully"
            }))
            .setMimeType(ContentService.MimeType.JSON);
            
    } catch (err) {
        // Обробка помилок
        return ContentService
            .createTextOutput(JSON.stringify({
                ok: false,
                error: String(err)
            }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}

// Функція для тестування (опціонально)
function doGet(e) {
    return ContentService
        .createTextOutput(JSON.stringify({
            status: "Google Apps Script is running",
            message: "Use POST method to send email"
        }))
        .setMimeType(ContentService.MimeType.JSON);
}
