const express = require('express');
const router = express.Router();
const {
    upload,
    uploadDocument,
    getUserDocuments,
    getDocumentById,
    downloadDocument,
    deleteDocument,
    getAllDocuments,
    uploadAdminReport,
    getUserReports
} = require('../controllers/documentController');
const { authenticateUser, authenticateAdmin } = require('../middleware/auth');

// User routes
router.post('/upload', authenticateUser, upload.single('document'), uploadDocument);
router.get('/my-documents', authenticateUser, getUserDocuments);
router.get('/my-reports', authenticateUser, getUserReports); // New Route
router.get('/:id', authenticateUser, getDocumentById);
router.get('/:id/download', authenticateUser, downloadDocument);
router.delete('/:id', authenticateUser, deleteDocument);

// Admin routes
router.get('/', authenticateAdmin, getAllDocuments);
router.post('/upload-report', authenticateAdmin, upload.single('report'), uploadAdminReport); // New Route

module.exports = router;
