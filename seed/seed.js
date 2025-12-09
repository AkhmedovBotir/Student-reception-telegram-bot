require('dotenv').config();
const { MongoClient } = require('mongodb');

const SAMPLE_DATA = [
  {
    fullName: "Botir Akhmedov",
    age: 16,
    phone: "+998901234567",
    school: "15-maktab",
    grade: "10-sinf",
    district: "Andijon shahri",
    addressDetail: "Andijon MFY, Ifor ko'cha, 33-uy",
    fullAddress: "Andijon shahri, Andijon MFY, Ifor ko'cha, 33-uy",
    course: "Frontend",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 5), // 5 days ago
    updatedAt: new Date(Date.now() - 86400000 * 5)
  },
  {
    fullName: "Malika Karimova",
    age: 17,
    phone: "+998909876543",
    school: "7-maktab",
    grade: "11-sinf",
    district: "Xonobod shahri",
    addressDetail: "Mustaqillik ko'cha, 12-uy",
    fullAddress: "Xonobod shahri, Mustaqillik ko'cha, 12-uy",
    course: "Grafik dizayn",
    status: "contacted",
    source: "telegram_bot",
    notes: "Ota-onasi bilan gaplashildi",
    createdAt: new Date(Date.now() - 86400000 * 4),
    updatedAt: new Date(Date.now() - 86400000 * 2)
  },
  {
    fullName: "Jasur Rakhmonov",
    age: 15,
    phone: "+998931234567",
    school: "Nizomiy maktabi",
    grade: "9-sinf", 
    district: "Andijon tumani",
    addressDetail: "Yangiobod MFY, Pushkin ko'cha, 45-uy",
    fullAddress: "Andijon tumani, Yangiobod MFY, Pushkin ko'cha, 45-uy",
    course: "Backend",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 3),
    updatedAt: new Date(Date.now() - 86400000 * 3)
  },
  {
    fullName: "Zarina Nematova",
    age: 18,
    phone: "+998907654321",
    school: "Avitsenna maktabi",
    grade: "11-sinf",
    district: "Asaka tumani",
    addressDetail: "Markaziy ko'cha, 78-uy",
    fullAddress: "Asaka tumani, Markaziy ko'cha, 78-uy",
    course: "SMM",
    status: "contacted",
    source: "telegram_bot",
    notes: "Kursni boshlashga tayyor",
    createdAt: new Date(Date.now() - 86400000 * 2),
    updatedAt: new Date(Date.now() - 86400000 * 1)
  },
  {
    fullName: "Aziz Tursunov",
    age: 19,
    phone: "+998951234567",
    school: "Al-Xorazmiy maktabi",
    grade: "11-sinf",
    district: "Baliqchi tumani",
    addressDetail: "Guliston MFY, Navoiy ko'cha, 23-uy",
    fullAddress: "Baliqchi tumani, Guliston MFY, Navoiy ko'cha, 23-uy",
    course: "Mobil dasturlash",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 1),
    updatedAt: new Date(Date.now() - 86400000 * 1)
  },
  {
    fullName: "Nigina Yusupova",
    age: 16,
    phone: "+998933334444",
    school: "22-maktab",
    grade: "10-sinf",
    district: "Bo'ston tumani",
    addressDetail: "Bog'ishamol MFY, Amir Temur ko'cha, 67-uy",
    fullAddress: "Bo'ston tumani, Bog'ishamol MFY, Amir Temur ko'cha, 67-uy",
    course: "Sun'iy intellekt",
    status: "contacted",
    source: "telegram_bot",
    notes: "Python bilan tanish",
    createdAt: new Date(Date.now() - 86400000 * 6),
    updatedAt: new Date(Date.now() - 86400000 * 4)
  },
  {
    fullName: "Sardor Ikromov",
    age: 17,
    phone: "+998915555666",
    school: "Ibn Sino maktabi",
    grade: "11-sinf",
    district: "Buloqboshi tumani",
    addressDetail: "Yangi turmush MFY, Sharof Rashidov ko'cha, 89-uy",
    fullAddress: "Buloqboshi tumani, Yangi turmush MFY, Sharof Rashidov ko'cha, 89-uy",
    course: "Kiberxavfsizlik",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 7),
    updatedAt: new Date(Date.now() - 86400000 * 7)
  },
  {
    fullName: "Feruza Abdullayeva",
    age: 16,
    phone: "+998977777888",
    school: "30-maktab",
    grade: "10-sinf",
    district: "Izboskan tumani",
    addressDetail: "Paxtakor MFY, Bobur ko'cha, 12-uy",
    fullAddress: "Izboskan tumani, Paxtakor MFY, Bobur ko'cha, 12-uy",
    course: "Mobilografiya",
    status: "contacted",
    source: "telegram_bot",
    notes: "Kamera texnikasi bor",
    createdAt: new Date(Date.now() - 86400000 * 8),
    updatedAt: new Date(Date.now() - 86400000 * 6)
  },
  {
    fullName: "Jamshid Nazarov",
    age: 18,
    phone: "+998901111222",
    school: "Mirzo Ulug'bek maktabi",
    grade: "11-sinf",
    district: "Jalaquduq tumani",
    addressDetail: "Mehnat ko'cha, 34-uy",
    fullAddress: "Jalaquduq tumani, Mehnat ko'cha, 34-uy",
    course: "Targeting",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 9),
    updatedAt: new Date(Date.now() - 86400000 * 9)
  },
  {
    fullName: "Gulnoza Mirzayeva",
    age: 17,
    phone: "+998936666777",
    school: "Alisher Navoiy maktabi",
    grade: "11-sinf",
    district: "Marhamat tumani",
    addressDetail: "Yoshlik MFY, Gagarin ko'cha, 56-uy",
    fullAddress: "Marhamat tumani, Yoshlik MFY, Gagarin ko'cha, 56-uy",
    course: "SMM pro",
    status: "contacted",
    source: "telegram_bot",
    notes: "Instagram sahifasi bor",
    createdAt: new Date(Date.now() - 86400000 * 10),
    updatedAt: new Date(Date.now() - 86400000 * 8)
  },
  {
    fullName: "Bekzod Olimov",
    age: 16,
    phone: "+998908888999",
    school: "45-maktab",
    grade: "10-sinf",
    district: "Oltinko'l tumani",
    addressDetail: "Tinchlik MFY, Lenin ko'cha, 78-uy",
    fullAddress: "Oltinko'l tumani, Tinchlik MFY, Lenin ko'cha, 78-uy",
    course: "Prompt Engineering",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 11),
    updatedAt: new Date(Date.now() - 86400000 * 11)
  },
  {
    fullName: "Dildora Rahimova",
    age: 15,
    phone: "+998919999000",
    school: "Beruniy maktabi",
    grade: "9-sinf",
    district: "Paxtaobod tumani",
    addressDetail: "Gulbahor MFY, Abdulla Qodiriy ko'cha, 90-uy",
    fullAddress: "Paxtaobod tumani, Gulbahor MFY, Abdulla Qodiriy ko'cha, 90-uy",
    course: "Foundation",
    status: "contacted",
    source: "telegram_bot",
    notes: "Kompyuterdan hech narsa bilmaydi",
    createdAt: new Date(Date.now() - 86400000 * 12),
    updatedAt: new Date(Date.now() - 86400000 * 10)
  },
  {
    fullName: "Sherzod Karimov",
    age: 19,
    phone: "+998951111333",
    school: "Fargona maktabi",
    grade: "11-sinf",
    district: "Qo'rg'ontepa tumani",
    addressDetail: "Navbahor MFY, Chilonzor ko'cha, 23-uy",
    fullAddress: "Qo'rg'ontepa tumani, Navbahor MFY, Chilonzor ko'cha, 23-uy",
    course: "Kompyuter savodxonligi",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 13),
    updatedAt: new Date(Date.now() - 86400000 * 13)
  },
  {
    fullName: "Madina Shokirova",
    age: 16,
    phone: "+998972222444",
    school: "50-maktab",
    grade: "10-sinf",
    district: "Shahrixon tumani",
    addressDetail: "Samarkand ko'cha, 45-uy",
    fullAddress: "Shahrixon tumani, Samarkand ko'cha, 45-uy",
    course: "Frontend",
    status: "contacted",
    source: "telegram_bot",
    notes: "HTML/CSS biladi",
    createdAt: new Date(Date.now() - 86400000 * 14),
    updatedAt: new Date(Date.now() - 86400000 * 12)
  },
  {
    fullName: "Islom Qurbonov",
    age: 17,
    phone: "+998903333555",
    school: "Abdulla Avloniy maktabi",
    grade: "11-sinf",
    district: "Ulugnor tumani",
    addressDetail: "Mustaqillik MFY, Oybek ko'cha, 67-uy",
    fullAddress: "Ulugnor tumani, Mustaqillik MFY, Oybek ko'cha, 67-uy",
    course: "Hali kurs tanlamadim",
    status: "not_contacted",
    source: "telegram_bot",
    notes: "",
    createdAt: new Date(Date.now() - 86400000 * 15),
    updatedAt: new Date(Date.now() - 86400000 * 15)
  }
];

async function seedDatabase() {
  let client;
  
  try {
    console.log('MongoDB ga ulanmoqda...');
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    
    const db = client.db('sarget_it');
    const applicationsCollection = db.collection('applications');
    
    // Clear existing data
    console.log('Mavjud ma\'lumotlarni tozalamoqda...');
    await applicationsCollection.deleteMany({});
    
    // Insert sample data
    console.log('Namunaviy ma\'lumotlarni qo\'shmoqda...');
    const result = await applicationsCollection.insertMany(SAMPLE_DATA);
    
    console.log(`✅ ${result.insertedCount} ta yozuv muvaffaqiyatli qo'shildi!`);
    
    // Display summary
    const stats = await applicationsCollection.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          contacted: {
            $sum: { $cond: [{ $eq: ['$status', 'contacted'] }, 1, 0] }
          },
          notContacted: {
            $sum: { $cond: [{ $eq: ['$status', 'not_contacted'] }, 1, 0] }
          },
          byDistrict: {
            $push: '$district'
          },
          byCourse: {
            $push: '$course'
          }
        }
      }
    ]).toArray();
    
    if (stats.length > 0) {
      const stat = stats[0];
      console.log('\n📊 Ma\'lumotlar xulasasi:');
      console.log(`   Jami arizalar: ${stat.total}`);
      console.log(`   Aloqaga chiqilgan: ${stat.contacted}`);
      console.log(`   Aloqaga chiqilmagan: ${stat.notContacted}`);
      
      // Districts distribution
      const districtCounts = {};
      stat.byDistrict.forEach(district => {
        districtCounts[district] = (districtCounts[district] || 0) + 1;
      });
      
      console.log('\n📍 Tumanlar bo\'yicha taqsimot:');
      Object.entries(districtCounts).forEach(([district, count]) => {
        console.log(`   ${district}: ${count} ta`);
      });
      
      // Courses distribution
      const courseCounts = {};
      stat.byCourse.forEach(course => {
        courseCounts[course] = (courseCounts[course] || 0) + 1;
      });
      
      console.log('\n💻 Kurslar bo\'yicha taqsimot:');
      Object.entries(courseCounts).forEach(([course, count]) => {
        console.log(`   ${course}: ${count} ta`);
      });
    }
    
    console.log('\n✅ Seed jarayoni muvaffaqiyatli yakunlandi!');
    console.log('Server ishga tushirish uchun: npm run dev');
    
  } catch (error) {
    console.error('❌ Seed jarayonida xato:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

// Run seed if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, SAMPLE_DATA };