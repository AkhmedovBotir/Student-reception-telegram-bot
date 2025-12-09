const TelegramBot = require('node-telegram-bot-api');
const Application = require('../models/Application');
const { generateSubmissionHTML } = require('../utils/htmlGenerator');
const { generatePersonalizedVoucher, saveVoucherToFile } = require('../utils/voucherGenerator');
const fs = require('fs').promises;
const path = require('path');

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// User conversation states
const userStates = new Map();

// Andijon viloyati tumanlari
const DISTRICTS = [
  'Andijon shahri',
  'Xonobod shahri',
  'Andijon tumani',
  'Asaka tumani',
  'Baliqchi tumani',
  'Bo\'ston tumani',
  'Buloqboshi tumani',
  'Izboskan tumani',
  'Jalaquduq tumani',
  'Marhamat tumani',
  'Oltinko\'l tumani',
  'Paxtaobod tumani',
  'Qo\'rg\'ontepa tumani',
  'Shahrixon tumani',
  'Ulugnor tumani',
  'Xo\'jaobod tumani'
];

// Kurs ro'yxati
const COURSES = [
  'Kompyuter savodxonligi',
  'Grafik dizayn',
  'Prompt Engineering',
  'Foundation',
  'Frontend',
  'Backend',
  'Mobil dasturlash',
  'Sun\'iy intellekt',
  'Kiberxavfsizlik',
  'Mobilografiya',
  'Targeting',
  'SMM',
  'SMM pro',
  'Hali kurs tanlamadim'
];

// Conversation states
const STATES = {
  WAITING_NAME: 'waiting_name',
  WAITING_AGE: 'waiting_age',
  WAITING_PHONE: 'waiting_phone',
  WAITING_ADDITIONAL_PHONE: 'waiting_additional_phone',
  WAITING_SCHOOL: 'waiting_school',
  WAITING_GRADE: 'waiting_grade',
  WAITING_DISTRICT: 'waiting_district',
  WAITING_ADDRESS: 'waiting_address',
  WAITING_COURSE: 'waiting_course',
  WAITING_CONFIRMATION: 'waiting_confirmation',
  EDITING: 'editing'
};

function initializeBot() {
  // Start command
  bot.onText(/\/start/, (msg) => {
    startRegistrationForm(msg.chat.id);
  });

  // Help command
  bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    const helpMessage = `📋 Mavjud buyruqlar:

/start - Botni qayta ishga tushirish
/form - Ro'yxatdan o'tish formasi
/cancel - Joriy formani bekor qilish
/help - Yordam

Savollaringiz bo'lsa: @sarget_support`;

    bot.sendMessage(chatId, helpMessage);
  });

  // Form command
  bot.onText(/\/form/, (msg) => {
    startRegistrationForm(msg.chat.id);
  });

  // Cancel command
  bot.onText(/\/cancel/, (msg) => {
    const chatId = msg.chat.id;
    userStates.delete(chatId);
    bot.sendMessage(chatId, 'Forma bekor qilindi. Qaytadan boshlash uchun /form buyrug\'ini ishlating.');
  });

  // Handle messages
  bot.on('message', handleMessage);
  bot.on('contact', handleContact);
  bot.on('callback_query', handleCallbackQuery);
}

function startRegistrationForm(chatId) {
  userStates.set(chatId, {
    state: STATES.WAITING_NAME,
    data: {}
  });

  bot.sendMessage(chatId, 'Ism va familiyangizni kiriting (masalan: Ali Valiyev):');
}

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Skip if it's a command
  if (text && text.startsWith('/')) return;

  // Skip if it's a contact (handled by handleContact)
  if (msg.contact) return;

  const userState = userStates.get(chatId);
  if (!userState) return;

  try {
    switch (userState.state) {
      case STATES.WAITING_NAME:
        await handleNameInput(chatId, text, userState);
        break;
      case STATES.WAITING_AGE:
        await handleAgeInput(chatId, text, userState);
        break;
      case STATES.WAITING_PHONE:
        await handlePhoneInput(chatId, text, userState);
        break;
      case STATES.WAITING_ADDITIONAL_PHONE:
        await handleAdditionalPhoneInput(chatId, text, userState);
        break;
      case STATES.WAITING_SCHOOL:
        await handleSchoolInput(chatId, text, userState);
        break;
      case STATES.WAITING_GRADE:
        await handleGradeInput(chatId, text, userState);
        break;
      case STATES.WAITING_ADDRESS:
        await handleAddressInput(chatId, text, userState);
        break;
      case STATES.WAITING_CONFIRMATION:
        await handleConfirmation(chatId, text, userState);
        break;
      case STATES.EDITING:
        await handleEditing(chatId, text, userState);
        break;
    }
  } catch (error) {
    console.error('Bot message handling error:', error);
    bot.sendMessage(chatId, 'Xato yuz berdi. Iltimos qaytadan urinib ko\'ring.');
  }
}

async function handleContact(msg) {
  const chatId = msg.chat.id;
  const contact = msg.contact;

  const userState = userStates.get(chatId);
  if (!userState || userState.state !== STATES.WAITING_PHONE) return;

  let phoneNumber = contact.phone_number;

  // Normalize phone number
  if (phoneNumber.startsWith('998')) {
    phoneNumber = '+' + phoneNumber;
  }
  if (!phoneNumber.startsWith('+998')) {
    phoneNumber = '+998' + phoneNumber.replace(/^\+?998?/, '');
  }

  userState.data.phone = phoneNumber;
  userState.state = STATES.WAITING_ADDITIONAL_PHONE;
  userStates.set(chatId, userState);

  const keyboard = {
    keyboard: [
      ['O\'tkazib yuborish']
    ],
    resize_keyboard: true,
    one_time_keyboard: true
  };

  bot.sendMessage(chatId, 'Qo\'shimcha telefon raqamingizni +998XXXXXXXXX formatida kiriting yoki "O\'tkazib yuborish" tugmasini bosing:', {
    reply_markup: keyboard
  });
}

async function handleNameInput(chatId, text, userState) {
  if (!text || text.trim().length < 2) {
    bot.sendMessage(chatId, 'Iltimos, to\'liq ism va familiyangizni kiriting.');
    return;
  }

  const trimmedText = text.trim();

  // Check if name contains at least 2 words (first name and last name)
  const nameParts = trimmedText.split(/\s+/);
  if (nameParts.length < 2) {
    bot.sendMessage(chatId, 'Iltimos, ism va familiyangizni to\'liq kiriting (masalan: Ali Valiyev).');
    return;
  }

  // Check if each part is at least 2 characters
  if (nameParts.some(part => part.length < 2)) {
    bot.sendMessage(chatId, 'Ism va familiya har biri kamida 2 ta harfdan iborat bo\'lishi kerak.');
    return;
  }

  userState.data.fullName = trimmedText;
  userState.state = STATES.WAITING_AGE;
  userStates.set(chatId, userState);

  bot.sendMessage(chatId, 'Yoshingizni raqam bilan kiriting (masalan: 16):');
}

async function handleAgeInput(chatId, text, userState) {
  const age = parseInt(text);

  if (isNaN(age) || age < 6 || age > 100) {
    bot.sendMessage(chatId, 'Yosh 6 dan 100 gacha bo\'lgan raqam bo\'lishi kerak.');
    return;
  }

  userState.data.age = age;
  userState.state = STATES.WAITING_PHONE;
  userStates.set(chatId, userState);

  const keyboard = {
    keyboard: [
      [{ text: 'Telefonni yuborish', request_contact: true }],
    ],
    resize_keyboard: true,
    one_time_keyboard: true
  };

  bot.sendMessage(chatId, 'Telefon raqamingizni yuboring yoki pastki tugmani tanlang.', {
    reply_markup: keyboard
  });
}

async function handlePhoneInput(chatId, text, userState) {
  // Check if text exists and is valid
  if (!text || typeof text !== 'string') {
    bot.sendMessage(chatId, 'Iltimos, telefon raqamingizni to\'g\'ri formatda kiriting.');
    return;
  }

  // Validate phone format
  const phoneRegex = /^(\+?998)?[0-9]{9}$/;
  let cleanPhone = text.replace(/[\s\-\(\)]/g, '');

  if (!phoneRegex.test(cleanPhone)) {
    bot.sendMessage(chatId, 'Telefon formati xato. +998901234567 formatida yuboring.');
    return;
  }

  // Normalize phone
  if (cleanPhone.startsWith('998')) {
    cleanPhone = '+' + cleanPhone;
  } else if (!cleanPhone.startsWith('+998')) {
    cleanPhone = '+998' + cleanPhone.replace(/^\+?/, '');
  }

  userState.data.phone = cleanPhone;
  userState.state = STATES.WAITING_ADDITIONAL_PHONE;
  userStates.set(chatId, userState);

  const keyboard = {
    keyboard: [
      ['O\'tkazib yuborish']
    ],
    resize_keyboard: true,
    one_time_keyboard: true
  };

  bot.sendMessage(chatId, 'Qo\'shimcha telefon raqamingizni +998XXXXXXXXX formatida kiriting yoki "O\'tkazib yuborish" tugmasini bosing:', {
    reply_markup: keyboard
  });
}

async function handleAdditionalPhoneInput(chatId, text, userState) {
  if (!text || typeof text !== 'string') {
    bot.sendMessage(chatId, 'Iltimos, qo\'shimcha telefon raqamingizni to\'g\'ri formatda kiriting yoki "O\'tkazib yuborish" tugmasini bosing.');
    return;
  }

  // Check if user wants to skip
  if (text === 'O\'tkazib yuborish') {
    userState.data.additionalPhone = null;
    userState.state = STATES.WAITING_SCHOOL;
    userStates.set(chatId, userState);

    bot.sendMessage(chatId, 'Qaysi maktabda o\'qiyapsiz? (masalan: 15-maktab)', {
      reply_markup: { remove_keyboard: true }
    });
    return;
  }

  // Validate phone format
  const phoneRegex = /^(\+?998)?[0-9]{9}$/;
  let cleanPhone = text.replace(/[\s\-\(\)]/g, '');

  if (!phoneRegex.test(cleanPhone)) {
    bot.sendMessage(chatId, 'Telefon formati xato. +998901234567 formatida yuboring yoki "O\'tkazib yuborish" tugmasini bosing.');
    return;
  }

  // Normalize phone
  if (cleanPhone.startsWith('998')) {
    cleanPhone = '+' + cleanPhone;
  } else if (!cleanPhone.startsWith('+998')) {
    cleanPhone = '+998' + cleanPhone.replace(/^\+?/, '');
  }

  userState.data.additionalPhone = cleanPhone;
  userState.state = STATES.WAITING_SCHOOL;
  userStates.set(chatId, userState);

  bot.sendMessage(chatId, 'Qaysi maktabda o\'qiyapsiz? (masalan: 15-maktab)', {
    reply_markup: { remove_keyboard: true }
  });
}

async function handleSchoolInput(chatId, text, userState) {
  if (!text || text.trim().length < 2) {
    bot.sendMessage(chatId, 'Maktab nomini kiriting.');
    return;
  }

  userState.data.school = text.trim();
  userState.state = STATES.WAITING_GRADE;
  userStates.set(chatId, userState);

  bot.sendMessage(chatId, 'Qaysi sinfda o\'qiyapsiz? (masalan: 10-sinf)');
}

async function handleGradeInput(chatId, text, userState) {
  if (!text || text.trim().length < 1) {
    bot.sendMessage(chatId, 'Sinfingizni kiriting.');
    return;
  }

  userState.data.grade = text.trim();
  userState.state = STATES.WAITING_DISTRICT;
  userStates.set(chatId, userState);

  // Show district inline keyboard
  const keyboard = {
    inline_keyboard: DISTRICTS.map(district => [{
      text: district,
      callback_data: `district_${district}`
    }])
  };

  bot.sendMessage(chatId, 'Tumanni tanlang:', { reply_markup: keyboard });
}

async function handleDistrictSelection(chatId, district, userState) {
  if (!DISTRICTS.includes(district)) {
    bot.sendMessage(chatId, 'Iltimos, ro\'yxatdan tumanni tanlang.');
    return;
  }

  userState.data.district = district;
  userState.data.addressDetail = district; // Set district as address
  userState.data.fullAddress = district; // Set full address as district
  userState.state = STATES.WAITING_COURSE;
  userStates.set(chatId, userState);

  // Show course selection
  const keyboard = {
    inline_keyboard: COURSES.map(course => [{
      text: course,
      callback_data: `course_${course}`
    }])
  };

  bot.sendMessage(chatId, 'Qaysi kursga yozilmoqchisiz? (tugmalardan tanlang)', {
    reply_markup: keyboard
  });
}

async function handleAddressInput(chatId, text, userState) {
  if (!text || text.trim().length < 5) {
    bot.sendMessage(chatId, 'To\'liq manzilni kiriting.');
    return;
  }

  userState.data.addressDetail = text.trim();
  userState.data.fullAddress = `${userState.data.district}, ${text.trim()}`;
  userState.state = STATES.WAITING_COURSE;
  userStates.set(chatId, userState);

  // Show course selection
  const keyboard = {
    inline_keyboard: COURSES.map(course => [{
      text: course,
      callback_data: `course_${course}`
    }])
  };

  bot.sendMessage(chatId, 'Qaysi kursga yozilmoqchisiz? (tugmalardan tanlang)', {
    reply_markup: keyboard
  });
}

async function handleCourseSelection(chatId, course, userState) {
  if (!COURSES.includes(course)) {
    bot.sendMessage(chatId, 'Iltimos, ro\'yxatdan kursni tanlang.');
    return;
  }

  userState.data.course = course;
  userState.state = STATES.WAITING_CONFIRMATION;
  userStates.set(chatId, userState);

  await showConfirmation(chatId, userState);
}

async function showConfirmation(chatId, userState) {
  const data = userState.data;
  const summary = `Siz kiritgan ma'lumotlar:

👤 Ism: ${data.fullName}
🎂 Yosh: ${data.age}
📞 Telefon: ${data.phone}
📞 Qo'shimcha telefon: ${data.additionalPhone || 'Kiritilmagan'}
🏫 Maktab: ${data.school}
📚 Sinf: ${data.grade}
📍 Manzil: ${data.fullAddress}
💻 Kurs: ${data.course}

Tasdiqlaysizmi?`;

  const keyboard = {
    keyboard: [
      ['✅ Tasdiqlash', '✏️ Tahrirlash']
    ],
    resize_keyboard: true,
    one_time_keyboard: true
  };

  bot.sendMessage(chatId, summary, { reply_markup: keyboard });
}

async function handleConfirmation(chatId, text, userState) {
  if (text === '✅ Tasdiqlash') {
    await submitApplication(chatId, userState);
  } else if (text === '✏️ Tahrirlash') {
    await startEditing(chatId, userState);
  } else {
    bot.sendMessage(chatId, 'Iltimos, "Tasdiqlash" yoki "Tahrirlash" tugmasini bosing.');
  }
}

async function startEditing(chatId, userState) {
  userState.state = STATES.EDITING;
  userStates.set(chatId, userState);

  const keyboard = {
    keyboard: [
      ['Ism', 'Yosh'],
      ['Telefon', 'Maktab'],
      ['Sinf', 'Manzil'],
      ['Kurs', '🔙 Orqaga']
    ],
    resize_keyboard: true,
    one_time_keyboard: true
  };

  bot.sendMessage(chatId, 'Qaysi ma\'lumotni o\'zgartirmoqchisiz?', {
    reply_markup: keyboard
  });
}

async function handleEditing(chatId, text, userState) {
  switch (text) {
    case 'Ism':
      userState.state = STATES.WAITING_NAME;
      bot.sendMessage(chatId, 'Yangi ism va familiyangizni kiriting:', {
        reply_markup: { remove_keyboard: true }
      });
      break;
    case 'Yosh':
      userState.state = STATES.WAITING_AGE;
      bot.sendMessage(chatId, 'Yangi yoshingizni kiriting:', {
        reply_markup: { remove_keyboard: true }
      });
      break;
    case 'Telefon':
      userState.state = STATES.WAITING_PHONE;
      bot.sendMessage(chatId, 'Yangi telefon raqamingizni kiriting:', {
        reply_markup: { remove_keyboard: true }
      });
      break;
    case 'Maktab':
      userState.state = STATES.WAITING_SCHOOL;
      bot.sendMessage(chatId, 'Yangi maktab nomini kiriting:', {
        reply_markup: { remove_keyboard: true }
      });
      break;
    case 'Sinf':
      userState.state = STATES.WAITING_GRADE;
      bot.sendMessage(chatId, 'Yangi sinfingizni kiriting:', {
        reply_markup: { remove_keyboard: true }
      });
      break;
    case 'Manzil':
      userState.state = STATES.WAITING_DISTRICT;
      const keyboard = {
        inline_keyboard: DISTRICTS.map(district => [{
          text: district,
          callback_data: `district_${district}`
        }])
      };
      bot.sendMessage(chatId, 'Yangi tumanni tanlang:', { reply_markup: keyboard });
      break;
    case 'Kurs':
      userState.state = STATES.WAITING_COURSE;
      const courseKeyboard = {
        inline_keyboard: COURSES.map(course => [{
          text: course,
          callback_data: `course_${course}`
        }])
      };
      bot.sendMessage(chatId, 'Yangi kursni tanlang:', { reply_markup: courseKeyboard });
      break;
    case '🔙 Orqaga':
      userState.state = STATES.WAITING_CONFIRMATION;
      await showConfirmation(chatId, userState);
      break;
    default:
      bot.sendMessage(chatId, 'Iltimos, tugmalardan birini tanlang.');
  }

  userStates.set(chatId, userState);
}

async function submitApplication(chatId, userState) {
  try {
    // Save to MongoDB
    const application = await Application.create(userState.data);

    // Generate HTML submission
    const htmlContent = generateSubmissionHTML(application);
    const htmlPath = path.join(__dirname, '../../public/submissions', `${application._id}.html`);
    await fs.writeFile(htmlPath, htmlContent);

    // Generate personalized voucher
    const voucherBuffer = await generatePersonalizedVoucher(userState.data);
    
    // Save voucher to file system
    const voucherPath = await saveVoucherToFile(voucherBuffer, application._id);

    // Clear user state
    userStates.delete(chatId);

    // Send confirmation message first
    bot.sendMessage(chatId,
      "✅ *Arizangiz muvaffaqiyatli qabul qilindi!*\n\n" +
      "🎉 *Tabriklaymiz!* Siz *Sarget IT Academy* dan *10% chegirma vaucheri*ni yutib oldingiz!\n\n" +
      "📞 Tez orada bizning menejerlarimiz siz bilan bog'lanishadi.\n\n" +
      "🧾 Iltimos, chegirmadan foydalanish uchun *berilgan vaucher rasmini Qabulxonaga taqdim qilishingiz kerak.*\n\n" +
      "💰 *Chegirma faqat birinchi oy to'lovi uchun amal qiladi.*\n\n" +
      "⏰ *Chegirma berilgan kundan boshlab 1 hafta davomida amal qiladi.*\n\n" +
      "—  _Hurmat bilan, Sarget IT Academy_",
      {
        parse_mode: "Markdown",
        reply_markup: { remove_keyboard: true }
      }
    );

    // Send personalized voucher as document
    setTimeout(async () => {
      try {
        await bot.sendDocument(chatId, voucherPath, {
          caption: `🎫 *Sizning shaxsiy vaucheringiz*\n\n` +
                  `👤 Ism: ${userState.data.fullName}\n` +
                  `📅 Berilgan sana: ${new Date().toLocaleDateString('uz-UZ')}\n` +
                  `⏰ Amal qilish muddati: 1 hafta\n\n` +
                  `💡 *Eslatma:* Bu vaucherni Qabulxonaga taqdim qiling!`,
          parse_mode: "Markdown"
        });
      } catch (error) {
        console.error('Error sending voucher:', error);
        // Fallback: send a message if document sending fails
        bot.sendMessage(chatId, 
          "Vaucher yuborishda xato yuz berdi. Iltimos, qo'llab-quvvatlash xizmati bilan bog'laning: @sarget_support"
        );
      }
    }, 1000); // Small delay to ensure message is sent first


    // Send to channel if configured
    if (process.env.TELEGRAM_CHANNEL_ID) {
      const channelMessage = `🎓 Yangi ariza!

👤 Ism: ${userState.data.fullName}
🎂 Yosh: ${userState.data.age}
📞 Telefon: ${userState.data.phone}
📞 Qo'shimcha telefon: ${userState.data.additionalPhone || 'Kiritilmagan'}
🏫 Maktab: ${userState.data.school}
📚 Sinf: ${userState.data.grade}
📍 Manzil: ${userState.data.fullAddress}
💻 Kurs: ${userState.data.course}

📅 Sana: ${new Date().toLocaleString('uz-UZ')}

#yangi_ariza #${userState.data.course.replace(/\s+/g, '_')}`;

      bot.sendMessage(process.env.TELEGRAM_CHANNEL_ID, channelMessage);
    }

  } catch (error) {
    console.error('Application submission error:', error);
    bot.sendMessage(chatId, 'Arizani saqlashda xato yuz berdi. Iltimos qaytadan urinib ko\'ring.');
  }
}

async function handleCallbackQuery(query) {
  const chatId = query.message.chat.id;
  const data = query.data;

  // Handle district selection
  if (data.startsWith('district_')) {
    const district = data.replace('district_', '');
    const userState = userStates.get(chatId);

    if (userState && userState.state === STATES.WAITING_DISTRICT) {
      await handleDistrictSelection(chatId, district, userState);
    }
  }

  // Handle course selection
  if (data.startsWith('course_')) {
    const course = data.replace('course_', '');
    const userState = userStates.get(chatId);

    if (userState && userState.state === STATES.WAITING_COURSE) {
      await handleCourseSelection(chatId, course, userState);
    }
  }

  bot.answerCallbackQuery(query.id);
}

module.exports = {
  initializeBot,
  bot
};