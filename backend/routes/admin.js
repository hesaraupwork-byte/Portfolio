const express = require('express');
const router = express.Router();
const adminAuth = require('../middlewares/adminAuth');
const cloudinary = require('../config/cloudinary');

// @route   POST /api/admin/verify
// @desc    Check whether the submitted x-admin-key header is valid
// @access  Private (admin key)
router.post('/verify', adminAuth, (req, res) => {
  res.json({ valid: true });
});

// @route   POST /api/admin/upload-signature
// @desc    Generate a short-lived Cloudinary upload signature for direct browser uploads
// @access  Private (admin key)
router.post('/upload-signature', adminAuth, (req, res) => {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'portfolio-projects';
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET
  );

  res.json({
    signature,
    timestamp,
    folder,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
});

module.exports = router;
