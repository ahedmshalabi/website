$(document).ready(function() {
    
    // ========== إظهار/إخفاء تفاصيل الوجبات ==========
    $('.details-btn').click(function() {
        let id = $(this).data('id');
        let detailsPanel = $('#details-' + id);
        
        detailsPanel.slideToggle(300, function() {
            if (detailsPanel.is(':visible')) {
                $(this).closest('.meal-card').find('.details-btn').html('<i class="fas fa-times-circle"></i> إخفاء');
            } else {
                $(this).closest('.meal-card').find('.details-btn').html('<i class="fas fa-info-circle"></i> التفاصيل');
            }
        });
    });

    // ========== متابعة الطلب ==========
    $('#proceedBtn').click(function() {
        let selectedMeals = [];
        
        $('.meal-select:checked').each(function() {
            selectedMeals.push({
                code: $(this).data('code'),
                price: parseInt($(this).data('price'))
            });
        });

        if (selectedMeals.length === 0) {
            alert('⚠️ الرجاء اختيار وجبة واحدة على الأقل قبل المتابعة');
            return;
        }

        // تخزين الوجبات المختارة
        sessionStorage.setItem('selectedMeals', JSON.stringify(selectedMeals));
        
        // عرض النموذج مع تأثير
        $('#orderForm').slideDown(500);
        
        // تمرير سلس إلى النموذج
        $('html, body').animate({
            scrollTop: $('#orderForm').offset().top - 50
        }, 600);
    });

    // ========== التحقق من صحة النموذج وإرسال الطلب ==========
    $('#submitOrder').click(function() {
        let fullName = $('#fullName').val().trim();
        let bankAccount = $('#bankAccount').val().trim();
        let orderDate = $('#orderDate').val().trim();
        let mobile = $('#mobile').val().trim();

        let isValid = true;
        let errorMessages = [];

        // التحقق من الاسم الكامل (إنجليزي + مسافة واحدة)
        let namePattern = /^[A-Za-z]+ [A-Za-z]+$/;
        if (!namePattern.test(fullName)) {
            errorMessages.push('❌ الاسم الكامل: يجب أن يكون باللغة الإنجليزية فقط مع مسافة واحدة بين الاسم والكنية');
            isValid = false;
        }

        // التحقق من رقم الحساب المصرفي (6 خانات)
        let bankPattern = /^[0-9]{6}$/;
        if (!bankPattern.test(bankAccount)) {
            errorMessages.push('❌ رقم الحساب المصرفي: يجب أن يكون 6 خانات رقمية (يمكن أن يبدأ بصفر)');
            isValid = false;
        }

        // التحقق من تاريخ الطلب (dd-mm-yyyy)
        let datePattern = /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-([0-9]{4})$/;
        if (!datePattern.test(orderDate)) {
            errorMessages.push('❌ تاريخ الطلب: يجب أن يكون بصيغة dd-mm-yyyy');
            isValid = false;
        } else {
            let parts = orderDate.split('-');
            let day = parseInt(parts[0], 10);
            let month = parseInt(parts[1], 10);
            let year = parseInt(parts[2], 10);
            let dateObj = new Date(year, month - 1, day);
            
            if (dateObj.getDate() !== day || dateObj.getMonth() !== month - 1 || dateObj.getFullYear() !== year) {
                errorMessages.push('❌ تاريخ الطلب: التاريخ غير صحيح (تحقق من اليوم والشهر)');
                isValid = false;
            }
        }

        // التحقق من رقم الموبايل (MTN أو Syriatel)
        let mobilePattern = /^(09[0-9]{8}|095[0-9]{7})$/;
        if (!mobilePattern.test(mobile)) {
            errorMessages.push('❌ رقم الموبايل: يجب أن يكون تابعاً لشبكة MTN أو Syriatel (يبدأ بـ 09 أو 095)');
            isValid = false;
        }

        // عرض جميع الأخطاء مرة واحدة
        if (!isValid) {
            alert(errorMessages.join('\n'));
            return;
        }

        // حساب المبالغ
        let selectedMeals = JSON.parse(sessionStorage.getItem('selectedMeals'));
        let total = 0;
        let mealDetailsList = [];
        
        for (let i = 0; i < selectedMeals.length; i++) {
            total += selectedMeals[i].price;
            mealDetailsList.push(`🍽️ ${selectedMeals[i].code} - ${selectedMeals[i].price.toLocaleString()} ل.س`);
        }
        
        let tax = total * 0.10;
        let netTotal = total - tax;

        // إنشاء رسالة التأكيد
        let message = '✅ تم استلام طلبك بنجاح!\n\n';
        message += '📋 الوجبات المختارة:\n' + mealDetailsList.join('\n') + '\n\n';
        message += '💰 ' + '='.repeat(30) + '\n';
        message += `💵 المجموع الإجمالي: ${total.toLocaleString()} ل.س\n`;
        message += `🧾 الضريبة (10%): ${tax.toLocaleString()} ل.س\n`;
        message += `🏷️ المبلغ الصافي بعد حسم الضريبة: ${netTotal.toLocaleString()} ل.س\n`;
        message += '💰 ' + '='.repeat(30) + '\n\n';
        message += '🙏 شكراً لتسوقكم مع Organic Taste!';

        alert(message);

        // إعادة تعيين النموذج والإخفاء
        $('#customerForm')[0].reset();
        $('#orderForm').slideUp();
        $('.meal-select').prop('checked', false);
        
        // إعادة تعيين عداد السلة (اختياري)
        $('.cart-count').text('0');
    });

    // ========== تحديث عداد السلة عند اختيار/إلغاء اختيار وجبة ==========
    function updateCartCount() {
        let count = $('.meal-select:checked').length;
        $('.cart-count').text(count);
    }
    
    $('.meal-select').on('change', function() {
        updateCartCount();
    });
});