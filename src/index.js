const express = require('express');
const cors = require('cors');
const { checkImageExists } = require('./services/imageChecker');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Health check endpoint for render.com
 */
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * GET /check-image
 * Query Parameters:
 *   - url: The full VTEX image URL to verify
 *   OR
 *   - account: VTEX account name
 *   - filename: Image filename (including extension)
 * 
 * Response:
 *   - exists: boolean indicating if the image exists
 *   - url: the verified URL
 *   - headers: relevant response headers
 *   - statusCode: HTTP status code from VTEX
 */
app.get('/check-image', async (req, res) => {
  try {
    const { url, account, filename } = req.query;
    
    let imageUrl;
    
    if (url) {
      imageUrl = url;
    } else if (account && filename) {
      imageUrl = `https://${account}.vteximg.com.br/arquivos/${filename}`;
    } else {
      return res.status(400).json({
        error: 'Missing required parameters',
        message: 'Provide either "url" or both "account" and "filename" query parameters',
        example: '/check-image?account=mystore&filename=image.jpg'
      });
    }

    // Validate URL format
    if (!isValidVtexImageUrl(imageUrl)) {
      return res.status(400).json({
        error: 'Invalid URL format',
        message: 'URL must be a valid VTEX image URL (*.vteximg.com.br/arquivos/*)',
        providedUrl: imageUrl
      });
    }

    const result = await checkImageExists(imageUrl);
    
    res.status(200).json(result);
  } catch (error) {
    console.error('Error checking image:', error.message);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Validates if the URL matches VTEX image URL pattern
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
function isValidVtexImageUrl(url) {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname.endsWith('.vteximg.com.br') && 
           parsedUrl.pathname.includes('/arquivos');
  } catch {
    return false;
  }
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    availableEndpoints: [
      'GET /health - Health check',
      'GET /check-image?url=<vtex-image-url> - Check if image exists',
      'GET /check-image?account=<account>&filename=<filename> - Check if image exists'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`VTEX Image Check API running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
