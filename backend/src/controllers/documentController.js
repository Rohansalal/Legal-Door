const prisma = require('../config/database');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const userId = req.user.userId;
    const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
    const uploadRoot = isLambda ? '/tmp/uploads/documents' : path.join(__dirname, '../../uploads/documents');
    const userDir = path.join(uploadRoot, `user_${userId}`);

    try {
      await fs.access(userDir);
    } catch {
      await fs.mkdir(userDir, { recursive: true });
    }

    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || [
    '.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'
  ];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} not allowed. Allowed types: ${allowedTypes.join(', ')}`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
  },
});

// Upload document
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const userId = req.user.userId;
    const { orderId } = req.body;
    const filePath = `/uploads/documents/user_${userId}/${req.file.filename}`;

    const documentData = {
      userId,
      fileName: req.file.originalname,
      fileType: path.extname(req.file.originalname),
      filePath,
    };

    if (orderId) {
      documentData.orderId = parseInt(orderId);
    }

    const document = await prisma.document.create({
      data: documentData,
    });

    res.status(201).json({
      message: 'Document uploaded successfully',
      document,
    });
  } catch (error) {
    next(error);
  }
};

// Get user documents
const getUserDocuments = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const documents = await prisma.document.findMany({
      where: { userId },
      include: {
        order: {
          include: {
            items: true
          }
        }
      },
      orderBy: {
        uploadedAt: 'desc',
      },
    });

    res.json({
      documents,
      count: documents.length,
    });
  } catch (error) {
    next(error);
  }
};

// Get document by ID
const getDocumentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const document = await prisma.document.findFirst({
      where: {
        id: parseInt(id),
        userId,
      },
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ document });
  } catch (error) {
    next(error);
  }
};

// Download document
const downloadDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const document = await prisma.document.findFirst({
      where: {
        id: parseInt(id),
        userId,
      },
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
    const uploadRoot = isLambda ? '/tmp' : path.join(__dirname, '../..');
    // document.filePath is stored as "/uploads/documents/..."
    const filePath = path.join(uploadRoot, document.filePath.startsWith('/') ? document.filePath.slice(1) : document.filePath);

    try {
      await fs.access(filePath);
      res.download(filePath, document.fileName);
    } catch {
      return res.status(404).json({ error: 'File not found on server' });
    }
  } catch (error) {
    next(error);
  }
};

// Delete document
const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const document = await prisma.document.findFirst({
      where: {
        id: parseInt(id),
        userId,
      },
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete file from filesystem
    const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
    const uploadRoot = isLambda ? '/tmp' : path.join(__dirname, '../..');
    const filePath = path.join(uploadRoot, document.filePath.startsWith('/') ? document.filePath.slice(1) : document.filePath);
    try {
      await fs.unlink(filePath);
    } catch (err) {
      console.error('Error deleting file:', err);
    }

    // Delete from database
    await prisma.document.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Get all documents (Admin only)
const getAllDocuments = async (req, res, next) => {
  try {
    const documents = await prisma.document.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        uploadedAt: 'desc',
      },
    });

    res.json({
      documents,
      count: documents.length,
    });
  } catch (error) {
    next(error);
  }
};

// Upload Admin Report
const uploadAdminReport = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { userId, orderId } = req.body;

    if (!userId) return res.status(400).json({ error: 'User ID is required' });

    const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
    const uploadRoot = isLambda ? '/tmp/uploads/documents' : path.join(__dirname, '../../uploads/documents');
    const userDir = path.join(uploadRoot, `user_${userId}`);

    // Ensure directory exists
    try {
      await fs.access(userDir);
    } catch {
      await fs.mkdir(userDir, { recursive: true });
    }

    const filePath = `/uploads/documents/user_${userId}/${req.file.filename}`;

    const documentData = {
      userId: parseInt(userId),
      fileName: req.file.originalname,
      fileType: 'REPORT', // Mark as Report
      filePath,
    };

    if (orderId) {
      documentData.orderId = parseInt(orderId);

      // Update Order Status to COMPLETED
      await prisma.order.update({
        where: { id: parseInt(orderId) },
        data: { status: 'COMPLETED' }
      });
    }

    const document = await prisma.document.create({
      data: documentData,
    });

    res.status(201).json({
      message: 'Report uploaded successfully',
      document,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Reports
const getUserReports = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const reports = await prisma.document.findMany({
      where: {
        userId,
        fileType: 'REPORT'
      },
      include: {
        order: {
          include: {
            items: true
          }
        }
      },
      orderBy: {
        uploadedAt: 'desc',
      },
    });

    res.json({
      reports,
      count: reports.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upload,
  uploadDocument,
  getUserDocuments,
  getDocumentById,
  downloadDocument,
  deleteDocument,
  getAllDocuments,
  uploadAdminReport,
  getUserReports
};
