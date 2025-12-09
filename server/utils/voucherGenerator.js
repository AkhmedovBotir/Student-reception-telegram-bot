const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const fs = require('fs').promises;
const path = require('path');

async function generatePersonalizedVoucher(userData) {
  try {
    // 1. Template yuklash
    const templatePath = path.join(__dirname, '../../public/vaucher.pdf');
    const templateBytes = await fs.readFile(templatePath);
    const pdfDoc = await PDFDocument.load(templateBytes);
    const page = pdfDoc.getPages()[0];
    const { width, height } = page.getSize();

    // 2. Shriftlar
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique);

    // 3. Ranglar
    const goldColor = rgb(0.93, 0.78, 0.25);
    const whiteColor = rgb(1, 1, 1);

    // 4. Sana formatlari
    const formatDate = (date) => {
      const d = date.getDate().toString().padStart(2, '0');
      const m = (date.getMonth() + 1).toString().padStart(2, '0');
      const y = date.getFullYear();
      return `${d}.${m}.${y}`;
    };

    const currentDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(currentDate.getDate() + 7);

    const currentDateStr = formatDate(currentDate);
    const expiryDateStr = formatDate(expiryDate);

    // 5. Pozitsiyalar (aniq tekshirilgan)
    const nameFontSize = 30;
    const dateFontSize = 12;
    const labelFontSize = 10;

    // Foydalanuvchi ismi – markazdagi oltin chiziqda
    const nameText = userData.fullName.toUpperCase();
    const nameWidth = boldFont.widthOfTextAtSize(nameText, nameFontSize);
    const nameX = (width - nameWidth) / 2;
    const nameY = 240; // markaziy chiziqqa mos

    page.drawText(nameText, {
      x: nameX,
      y: nameY,
      size: nameFontSize,
      font: boldFont,
      color: goldColor,
    });

    // Sana (chapda)
    const currentDateX = 250;
    const currentDateY = 130;
    page.drawText(currentDateStr, {
      x: currentDateX,
      y: currentDateY,
      size: dateFontSize,
      font: font,
      color: whiteColor,
    });

    // Sana (o‘ngda)
    const expiryDateX = width - 360;
    const expiryDateY = 130;
    page.drawText(expiryDateStr, {
      x: expiryDateX,
      y: expiryDateY,
      size: dateFontSize,
      font: font,
      color: whiteColor,
    });


    // 6. Saqlash
    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
  } catch (err) {
    console.error(err);
    throw new Error('Voucher generatsiyada xatolik');
  }
}

/**
 * Save voucher to file system
 * @param {Buffer} pdfBuffer - PDF buffer
 * @param {string} userId - User ID for filename
 * @returns {Promise<string>} - File path
 */
async function saveVoucherToFile(pdfBuffer, userId) {
  try {
    const filename = `voucher_${userId}_${Date.now()}.pdf`;
    const filepath = path.join(__dirname, '../../public/vouchers', filename);
    
    // Ensure vouchers directory exists
    const vouchersDir = path.dirname(filepath);
    await fs.mkdir(vouchersDir, { recursive: true });
    
    await fs.writeFile(filepath, pdfBuffer);
    return filepath;
  } catch (error) {
    console.error('Error saving voucher file:', error);
    throw new Error('Failed to save voucher file');
  }
}

module.exports = {
  generatePersonalizedVoucher,
  saveVoucherToFile
};
