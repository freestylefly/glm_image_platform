/**
 * GLM-Image Generation Platform Server
 */

require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// GLM-Image API Configuration
const GLM_API_URL = 'https://open.bigmodel.cn/api/paas/v4/images/generations';
const GLM_API_KEY = process.env.GLM_API_KEY || '';

/**
 * Validate and format API key
 */
function validateApiKey(apiKey) {
  if (!apiKey || typeof apiKey !== 'string') {
    return null;
  }
  const trimmedKey = apiKey.trim();
  if (trimmedKey.split('.').length !== 2) {
    return null;
  }
  return trimmedKey;
}

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    serverApiConfigured: !!GLM_API_KEY
  });
});

/**
 * Generate image endpoint
 * POST /api/generate
 * Headers: { X-API-Key: string } (optional)
 * Body: { prompt: string, model?: string, apiKey?: string }
 */
app.post('/api/generate', async (req, res) => {
  try {
    const { prompt, model = 'glm-image', apiKey: clientApiKey } = req.body;

    // Get API key from: client body > client header > server config
    const apiKey = clientApiKey || req.headers['x-api-key'] || GLM_API_KEY;

    // Map frontend model name to actual API model
    const apiModel = model === 'glm-image' ? 'cogview-3' : model;

    if (!prompt) {
      return res.status(400).json({
        error: 'Prompt is required'
      });
    }

    const validatedKey = validateApiKey(apiKey);
    if (!validatedKey) {
      return res.status(401).json({
        error: 'Valid API key is required. Please configure your API key in settings.'
      });
    }

    // Call GLM-Image API
    const response = await axios.post(
      GLM_API_URL,
      {
        model: apiModel,
        prompt: prompt
      },
      {
        headers: {
          'Authorization': `Bearer ${validatedKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 60 seconds timeout
      }
    );

    // Return the image data
    res.json(response.data);

  } catch (error) {
    console.error('Error generating image:', error.response?.data || error.message);

    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error?.message || 'Failed to generate image';

    res.status(statusCode).json({
      error: errorMessage,
      details: error.response?.data || error.message
    });
  }
});

/**
 * Get image from URL endpoint (proxy to avoid CORS)
 * GET /api/image-proxy?url=<encoded_url>
 */
app.get('/api/image-proxy', async (req, res) => {
  try {
    const imageUrl = req.query.url;
    if (!imageUrl) {
      return res.status(400).json({ error: 'URL parameter is required' });
    }

    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 30000
    });

    // Set appropriate headers
    res.set('Content-Type', response.headers['content-type']);
    res.set('Content-Disposition', `attachment; filename="generated-image.png"`);
    res.send(response.data);

  } catch (error) {
    console.error('Error proxying image:', error.message);
    res.status(500).json({ error: 'Failed to fetch image' });
  }
});

// Serve index.html for root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`GLM-Image Platform server running on http://localhost:${PORT}`);
  console.log(`Server API Key configured: ${GLM_API_KEY ? 'Yes' : 'No (client-side only)'}`);
});
