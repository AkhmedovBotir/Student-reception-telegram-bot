const express = require('express');
const { body, validationResult, query } = require('express-validator');
const csv = require('csv-writer');
const path = require('path');
const fs = require('fs');

const Application = require('../models/Application');
const { verifyBotToken, verifyToken } = require('../middleware/auth');

const router = express.Router();

// Create application (used by bot)
router.post('/', verifyBotToken, [
  body('fullName').notEmpty().withMessage('Ism va familiya kerak'),
  body('age').isInt({ min: 6, max: 100 }).withMessage('Yosh 6-100 orasida bo\'lishi kerak'),
  body('phone').matches(/^\+998[0-9]{9}$/).withMessage('Telefon formati noto\'g\'ri'),
  body('additionalPhone').optional().matches(/^\+998[0-9]{9}$/).withMessage('Qo\'shimcha telefon formati noto\'g\'ri'),
  body('school').notEmpty().withMessage('Maktab nomi kerak'),
  body('grade').notEmpty().withMessage('Sinf kerak'),
  body('district').notEmpty().withMessage('Tuman kerak'),
  body('addressDetail').notEmpty().withMessage('Manzil kerak'),
  body('course').notEmpty().withMessage('Kurs kerak')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ma\'lumotlar noto\'g\'ri',
        errors: errors.array()
      });
    }

    const applicationData = {
      ...req.body,
      fullAddress: `${req.body.district}, ${req.body.addressDetail}`
    };

    const application = await Application.create(applicationData);

    res.status(201).json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Application creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
});

// Get applications with filters
router.get('/', verifyToken, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('fromDate').optional().isISO8601(),
  query('toDate').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Query parametrlar noto\'g\'ri',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 20,
      fromDate,
      toDate,
      district,
      school,
      course,
      grade,
      status,
      q,
      sort = 'createdAt',
      order = 'desc'
    } = req.query;

    const filters = {
      ...(fromDate && { fromDate }),
      ...(toDate && { toDate }),
      ...(district && { district }),
      ...(school && { school }),
      ...(course && { course }),
      ...(grade && { grade }),
      ...(status && { status }),
      ...(q && { q })
    };

    const sortObj = { [sort]: order === 'desc' ? -1 : 1 };
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: sortObj
    };

    const result = await Application.findWithFilters(filters, options);

    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('Applications fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
});

// Get application stats
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const {
      fromDate,
      toDate,
      district,
      school,
      course,
      grade,
      status,
      q
    } = req.query;

    const filters = {
      ...(fromDate && { fromDate }),
      ...(toDate && { toDate }),
      ...(district && { district }),
      ...(school && { school }),
      ...(course && { course }),
      ...(grade && { grade }),
      ...(status && { status }),
      ...(q && { q })
    };

    const stats = await Application.getStats(filters);

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
});

// Get single application
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Ariza topilmadi'
      });
    }

    res.json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Application fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
});

// Update application
router.put('/:id', verifyToken, [
  body('status').optional().isIn(['not_contacted', 'contacted']),
  body('notes').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Ma\'lumotlar noto\'g\'ri',
        errors: errors.array()
      });
    }

    const allowedUpdates = ['status', 'notes'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const application = await Application.updateById(req.params.id, updates);

    res.json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Application update error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server xatosi'
    });
  }
});

// Delete application
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await Application.deleteById(req.params.id);

    // Delete HTML file if exists
    const htmlPath = path.join(__dirname, '../../public/submissions', `${req.params.id}.html`);
    if (fs.existsSync(htmlPath)) {
      fs.unlinkSync(htmlPath);
    }

    res.json({
      success: true,
      message: 'Ariza o\'chirildi'
    });

  } catch (error) {
    console.error('Application delete error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server xatosi'
    });
  }
});

// Export to CSV
router.get('/export/csv', verifyToken, async (req, res) => {
  try {
    const filters = { ...req.query };
    delete filters.page;
    delete filters.limit;

    const { documents } = await Application.findWithFilters(filters, {
      limit: 10000 // Max export limit
    });

    const csvFilePath = path.join(__dirname, '../../temp', `arizalar_${Date.now()}.csv`);
    
    // Ensure temp directory exists
    const tempDir = path.dirname(csvFilePath);
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const csvWriter = csv.createObjectCsvWriter({
      path: csvFilePath,
      header: [
        { id: 'fullName', title: 'Ism va familiya' },
        { id: 'age', title: 'Yosh' },
        { id: 'phone', title: 'Telefon' },
        { id: 'additionalPhone', title: 'Qo\'shimcha telefon' },
        { id: 'school', title: 'Maktab' },
        { id: 'grade', title: 'Sinf' },
        { id: 'district', title: 'Tuman' },
        { id: 'fullAddress', title: 'Manzil' },
        { id: 'course', title: 'Kurs' },
        { id: 'status', title: 'Holat' },
        { id: 'createdAt', title: 'Yaratilgan' },
        { id: 'notes', title: 'Izohlar' }
      ]
    });

    const records = documents.map(doc => ({
      ...doc,
      additionalPhone: doc.additionalPhone || 'Kiritilmagan',
      status: doc.status === 'contacted' ? 'Aloqaga chiqilgan' : 'Aloqaga chiqilmagan',
      createdAt: new Date(doc.createdAt).toLocaleString('uz-UZ')
    }));

    await csvWriter.writeRecords(records);

    res.download(csvFilePath, 'arizalar.csv', (err) => {
      if (err) {
        console.error('CSV download error:', err);
      }
      
      // Clean up temp file
      if (fs.existsSync(csvFilePath)) {
        fs.unlinkSync(csvFilePath);
      }
    });

  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({
      success: false,
      message: 'Export xatosi'
    });
  }
});

// Get distinct values for filters
router.get('/filters/options', verifyToken, async (req, res) => {
  try {
    const [districts, schools, courses, grades] = await Promise.all([
      Application.getDistinctValues('district'),
      Application.getDistinctValues('school'),
      Application.getDistinctValues('course'),
      Application.getDistinctValues('grade')
    ]);

    res.json({
      success: true,
      data: {
        districts: districts.sort(),
        schools: schools.sort(),
        courses: courses.sort(),
        grades: grades.sort()
      }
    });

  } catch (error) {
    console.error('Filter options error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
});

module.exports = router;