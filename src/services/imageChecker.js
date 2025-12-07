/**
 * VTEX Image Checker Service
 * Verifies if a VTEX image exists by analyzing response headers
 */

/**
 * Check if an image exists at the given VTEX URL
 * Uses HEAD request to avoid downloading the full image
 * 
 * @param {string} imageUrl - Full VTEX image URL
 * @returns {Promise<Object>} Result object with exists status and headers
 */
async function checkImageExists(imageUrl) {
  try {
    // Use HEAD request to check headers without downloading the image
    const response = await fetch(imageUrl, {
      method: 'HEAD',
      headers: {
        'User-Agent': 'VTEX-Image-Checker/1.0'
      }
    });

    const headers = {
      'content-type': response.headers.get('content-type'),
      'content-length': response.headers.get('content-length'),
      'last-modified': response.headers.get('last-modified'),
      'etag': response.headers.get('etag'),
      'cache-control': response.headers.get('cache-control'),
      'x-vtex-cache': response.headers.get('x-vtex-cache'),
      'x-vtex-cache-status': response.headers.get('x-vtex-cache-status')
    };

    // Check if image exists based on status code and content-type
    const isImageContentType = headers['content-type']?.startsWith('image/');
    const isSuccess = response.status >= 200 && response.status < 300;
    const exists = isSuccess && isImageContentType;

    return {
      exists,
      url: imageUrl,
      statusCode: response.status,
      statusText: response.statusText,
      isValidImage: isImageContentType,
      headers: cleanHeaders(headers),
      checkedAt: new Date().toISOString()
    };
  } catch (error) {
    // Network error or invalid URL
    return {
      exists: false,
      url: imageUrl,
      statusCode: null,
      statusText: 'Network Error',
      isValidImage: false,
      error: error.message,
      checkedAt: new Date().toISOString()
    };
  }
}

/**
 * Remove null/undefined values from headers object
 * @param {Object} headers - Headers object
 * @returns {Object} Cleaned headers
 */
function cleanHeaders(headers) {
  return Object.fromEntries(
    Object.entries(headers).filter(([_, value]) => value != null)
  );
}

module.exports = { checkImageExists };
