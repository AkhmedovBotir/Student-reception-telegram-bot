const { generatePersonalizedVoucher, saveVoucherToFile } = require('./server/utils/voucherGenerator');
const path = require('path');

async function testVoucherScript() {
  console.log('🎫 Voucher Test Script');
  console.log('====================');
  
  try {
    // Test ma'lumotlari
    const testUsers = [
      {
        fullName: 'Ali Valiyev',
        phone: '+998901234567'
      },
      {
        fullName: 'Muhammadkarim Toshmuhammadov',
        phone: '+998901234568'
      },
      {
        fullName: 'Bobur Toshmatov',
        phone: '+998901234569'
      }
    ];
    
    console.log(`📋 ${testUsers.length} ta foydalanuvchi uchun voucher yaratilmoqda...\n`);
    
    for (let i = 0; i < testUsers.length; i++) {
      const user = testUsers[i];
      console.log(`${i + 1}. ${user.fullName} uchun voucher yaratilmoqda...`);
      
      // Voucher yaratish
      const voucherBuffer = await generatePersonalizedVoucher(user);
      console.log(`   ✅ Voucher yaratildi (${voucherBuffer.length} bytes)`);
      
      // Faylga saqlash
      const voucherPath = await saveVoucherToFile(voucherBuffer, `test_${i + 1}`);
      console.log(`   💾 Saqlandi: ${path.basename(voucherPath)}`);
      
      // Sana ma'lumotlari
      const currentDate = new Date();
      const expiryDate = new Date();
      expiryDate.setDate(currentDate.getDate() + 7);
      
      const formatDate = (date) => {
        const d = date.getDate().toString().padStart(2, '0');
        const m = (date.getMonth() + 1).toString().padStart(2, '0');
        const y = date.getFullYear();
        return `${d}.${m}.${y}`;
      };
      
      console.log(`   📅 Berilgan sana: ${formatDate(currentDate)}`);
      console.log(`   ⏰ Tugash sanasi: ${formatDate(expiryDate)}`);
      console.log('');
    }
    
    console.log('🎉 Barcha voucherlar muvaffaqiyatli yaratildi!');
    console.log('📁 Fayllar saqlangan joy: public/vouchers/');
    console.log('🔍 Voucherlarni ko\'rish uchun PDF fayllarni oching');
    
  } catch (error) {
    console.error('❌ Xatolik yuz berdi:', error.message);
    console.error('📋 Tafsilot:', error.stack);
  }
}

// Scriptni ishga tushirish
testVoucherScript();

