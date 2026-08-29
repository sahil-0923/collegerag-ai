const path = require('path');
const fs = require('fs');
const { connectDB, disconnectDB } = require('../config/db');
const { getVectorStore } = require('../config/vectorDb');
const User = require('../models/User');
const Collection = require('../models/Collection');
const Document = require('../models/Document');
const { hashPassword } = require('../utils/encryption');
const documentService = require('../services/documentService');
const logger = require('../utils/logger');
const config = require('../config/env');

const seed = async () => {
  try {
    logger.info('Starting CollegeRAG_AI Database Seeding...');
    await connectDB();
    const vectorStore = await getVectorStore();

    // 1. Seed Admin & Student Users
    const adminEmail = 'admin@college.edu';
    const studentEmail = 'student@college.edu';

    let adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      const hashedPassword = await hashPassword('Admin@123456');
      adminUser = await User.create({
        name: 'College Dean & Administrator',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        department: 'Administration'
      });
      logger.info(`Created default admin user: ${adminEmail} (password: Admin@123456)`);
    }

    let studentUser = await User.findOne({ email: studentEmail });
    if (!studentUser) {
      const hashedPassword = await hashPassword('Student@123456');
      studentUser = await User.create({
        name: 'Sahil Sharma',
        email: studentEmail,
        password: hashedPassword,
        role: 'student',
        department: 'Computer Science and Design'
      });
      logger.info(`Created default student user: ${studentEmail} (password: Student@123456)`);
    }

    // 2. Seed Default Knowledge Base Collections
    const defaultCollections = [
      {
        name: 'Admissions & Academic Regulations',
        description: 'Undergraduate & postgraduate admission criteria, course structures, and examination rules.',
        department: 'All',
        category: 'Admissions',
        vectorCollectionName: 'col_admissions_academics'
      },
      {
        name: 'Campus Life & Hostel Facilities',
        description: 'Hostel rules, accommodation fees, mess guidelines, and student amenities.',
        department: 'Administration',
        category: 'Hostel',
        vectorCollectionName: 'col_hostel_facilities'
      },
      {
        name: 'Placements, Internships & Scholarships',
        description: 'Campus placement eligibility, tier packages, career guidance, and financial aid.',
        department: 'All',
        category: 'Placements',
        vectorCollectionName: 'col_placements_scholarships'
      }
    ];

    for (const col of defaultCollections) {
      const existing = await Collection.findOne({ name: col.name });
      if (!existing) {
        await Collection.create(col);
        logger.info(`Created knowledge collection: ${col.name}`);
      }
    }

    // 3. Generate sample documents if not existing
    const sampleDir = path.resolve(__dirname, '../../../data/sample_documents');
    if (!fs.existsSync(path.join(sampleDir, 'Admissions_and_Academic_Regulations_2026.pdf'))) {
      logger.info('Generating sample college documents...');
      require('./generateSampleDoc');
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    // 4. Ingest Sample Documents into Document Pipeline
    const sampleFiles = [
      {
        fileName: 'Admissions_and_Academic_Regulations_2026.pdf',
        name: 'Official Academic Regulations & Admissions Guide 2025-2026',
        category: 'Admissions',
        department: 'Computer Science and Design',
        description: 'Comprehensive guidelines on B.Tech eligibility, CSD admissions, grading scale, and fee structures.'
      },
      {
        fileName: 'Hostel_and_Campus_Facilities_Guide.txt',
        name: 'Hostel & Campus Facilities Regulations 2025-2026',
        category: 'Hostel',
        department: 'Administration',
        description: 'Hostel allotment, fee schedule, curfew rules, health center, and gymnasium information.'
      },
      {
        fileName: 'Scholarships_and_Placement_Policy_2026.md',
        name: 'Placement & Institutional Scholarship Policy 2025-2026',
        category: 'Placements',
        department: 'All',
        description: 'Placement eligibility criteria, top recruiters, salary packages, and Dean merit scholarships.'
      }
    ];

    // Ensure upload directory exists
    if (!fs.existsSync(config.uploadDir)) {
      fs.mkdirSync(config.uploadDir, { recursive: true });
    }

    for (const docInfo of sampleFiles) {
      const filePath = path.join(sampleDir, docInfo.fileName);
      if (fs.existsSync(filePath)) {
        const existing = await Document.findOne({ fileName: docInfo.fileName });
        if (!existing) {
          logger.info(`Ingesting sample document: ${docInfo.name}`);
          // Copy to uploads folder
          const destPath = path.join(config.uploadDir, docInfo.fileName);
          fs.copyFileSync(filePath, destPath);

          const uploadedDoc = await Document.create({
            name: docInfo.name,
            description: docInfo.description,
            fileName: docInfo.fileName,
            filePath: destPath,
            fileType: path.extname(docInfo.fileName).replace('.', ''),
            fileSize: fs.statSync(destPath).size,
            category: docInfo.category,
            department: docInfo.department,
            academicYear: '2025-2026',
            version: '1.0',
            vectorCollection: config.chromaCollectionName,
            status: 'UPLOADED',
            uploadedBy: adminUser._id
          });

          await documentService.processDocumentPipeline(uploadedDoc._id);
          logger.info(`Document '${docInfo.name}' processed and indexed into vector store!`);
        }
      }
    }

    logger.info('=======================================================');
    logger.info('  Seeding completed successfully!');
    logger.info('  Admin: admin@college.edu | Admin@123456');
    logger.info('  Student: student@college.edu | Student@123456');
    logger.info('=======================================================');
  } catch (err) {
    logger.error(`Seeding failed: ${err.message}`);
  } finally {
    await disconnectDB();
    process.exit(0);
  }
};

if (require.main === module) {
  seed();
}

module.exports = seed;
