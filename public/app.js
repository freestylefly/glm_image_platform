/**
 * GLM-Image Platform Application
 */

class GLMImageApp {
  constructor() {
    this.currentImageUrl = null;
    this.currentPrompt = null;
    this.history = this.loadHistory();
    this.apiKey = this.loadApiKey();

    this.initElements();
    this.attachEventListeners();
    this.renderHistory();
    this.updateApiStatus();
    this.checkApiKeyNotice();
  }

  /**
   * Initialize DOM element references
   */
  initElements() {
    // Settings elements
    this.settingsBtn = document.getElementById('settings-btn');
    this.settingsModal = document.getElementById('settings-modal');
    this.modalClose = document.getElementById('modal-close');
    this.apiKeyInput = document.getElementById('api-key-input');
    this.saveApiBtn = document.getElementById('save-api-btn');
    this.clearApiBtn = document.getElementById('clear-api-btn');
    this.apiStatus = document.getElementById('api-status');
    this.configureApiBtn = document.getElementById('configure-api-btn');
    this.apiNotice = document.getElementById('api-notice');

    // Input elements
    this.promptInput = document.getElementById('prompt-input');
    this.modelSelect = document.getElementById('model-select');
    this.generateBtn = document.getElementById('generate-btn');

    // Result elements
    this.resultSection = document.getElementById('result-section');
    this.imageContainer = document.getElementById('image-container');
    this.downloadBtn = document.getElementById('download-btn');
    this.newGenerateBtn = document.getElementById('new-generate-btn');

    // Error elements
    this.errorSection = document.getElementById('error-section');
    this.errorMessage = document.getElementById('error-message');
    this.retryBtn = document.getElementById('retry-btn');

    // History elements
    this.historySection = document.getElementById('history-section');
    this.historyList = document.getElementById('history-list');
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Settings modal
    this.settingsBtn.addEventListener('click', () => this.openModal());
    this.modalClose.addEventListener('click', () => this.closeModal());
    this.saveApiBtn.addEventListener('click', () => this.saveApiKey());
    this.clearApiBtn.addEventListener('click', () => this.clearApiKey());
    this.configureApiBtn.addEventListener('click', () => this.openModal());

    // Close modal on backdrop click
    this.settingsModal.addEventListener('click', (e) => {
      if (e.target === this.settingsModal) {
        this.closeModal();
      }
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.settingsModal.style.display !== 'none') {
        this.closeModal();
      }
    });

    // Generate
    this.generateBtn.addEventListener('click', () => this.generateImage());
    this.downloadBtn.addEventListener('click', () => this.downloadImage());
    this.newGenerateBtn.addEventListener('click', () => this.resetForm());
    this.retryBtn.addEventListener('click', () => this.generateImage());
  }

  /**
   * API Key Management
   */
  loadApiKey() {
    try {
      return localStorage.getItem('glm-api-key') || '';
    } catch (error) {
      console.error('Error loading API key:', error);
      return '';
    }
  }

  saveApiKey() {
    const key = this.apiKeyInput.value.trim();

    if (!key) {
      this.showApiStatus('error', '请输入 API Key');
      return;
    }

    // Validate API key format (should be id.secret)
    if (key.split('.').length !== 2) {
      this.showApiStatus('error', 'API Key 格式不正确');
      return;
    }

    try {
      localStorage.setItem('glm-api-key', key);
      this.apiKey = key;
      this.showApiStatus('configured', '已配置');
      this.closeModal();
      this.checkApiKeyNotice();
    } catch (error) {
      console.error('Error saving API key:', error);
      this.showApiStatus('error', '保存失败');
    }
  }

  clearApiKey() {
    try {
      localStorage.removeItem('glm-api-key');
      this.apiKey = '';
      this.apiKeyInput.value = '';
      this.showApiStatus('未配置', '未配置');
      this.checkApiKeyNotice();
    } catch (error) {
      console.error('Error clearing API key:', error);
    }
  }

  updateApiStatus() {
    if (this.apiKey) {
      this.showApiStatus('configured', '已配置');
      this.apiKeyInput.value = this.apiKey;
    } else {
      this.showApiStatus('未配置', '未配置');
    }
  }

  showApiStatus(status, text) {
    this.apiStatus.className = 'api-status';
    if (status) {
      this.apiStatus.classList.add(status);
    }
    this.apiStatus.querySelector('.status-text').textContent = text;
  }

  checkApiKeyNotice() {
    if (!this.apiKey) {
      this.apiNotice.style.display = 'flex';
    } else {
      this.apiNotice.style.display = 'none';
    }
  }

  /**
   * Modal Management
   */
  openModal() {
    this.apiKeyInput.value = this.apiKey;
    this.settingsModal.style.display = 'flex';
    this.apiKeyInput.focus();
  }

  closeModal() {
    this.settingsModal.style.display = 'none';
  }

  /**
   * Generate image from prompt
   */
  async generateImage() {
    const prompt = this.promptInput.value.trim();

    if (!prompt) {
      this.showError('请输入图片描述');
      return;
    }

    if (!this.apiKey) {
      this.showError('请先配置 API Key');
      this.openModal();
      return;
    }

    this.setLoading(true);
    this.hideSections();

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.apiKey
        },
        body: JSON.stringify({
          prompt: prompt,
          model: this.modelSelect.value
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '生成图片失败');
      }

      // Extract image URL from response
      if (data.data && data.data.length > 0) {
        this.currentImageUrl = data.data[0].url;
        this.currentPrompt = prompt;

        this.displayImage(this.currentImageUrl);
        this.addToHistory(prompt, this.currentImageUrl);
      } else {
        throw new Error('未收到生成的图片');
      }

    } catch (error) {
      console.error('Error generating image:', error);
      this.showError(error.message || '生成图片失败，请稍后重试');
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Display generated image
   */
  displayImage(imageUrl) {
    this.imageContainer.innerHTML = `
      <img src="${imageUrl}" alt="Generated Image" onload="this.style.opacity='1'" style="opacity:0; transition: opacity 0.3s;">
    `;
    this.resultSection.style.display = 'block';
  }

  /**
   * Download the generated image
   */
  async downloadImage() {
    if (!this.currentImageUrl) return;

    try {
      // Use proxy endpoint to avoid CORS
      const proxyUrl = `/api/image-proxy?url=${encodeURIComponent(this.currentImageUrl)}`;

      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error('下载失败');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `glm-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      console.error('Error downloading image:', error);
      // Fallback: open in new tab
      window.open(this.currentImageUrl, '_blank');
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    this.errorMessage.textContent = message;
    this.errorSection.style.display = 'block';
  }

  /**
   * Hide all result sections
   */
  hideSections() {
    this.resultSection.style.display = 'none';
    this.errorSection.style.display = 'none';
  }

  /**
   * Set loading state
   */
  setLoading(isLoading) {
    this.generateBtn.disabled = isLoading;
    const btnIcon = this.generateBtn.querySelector('.btn-icon');
    const btnText = this.generateBtn.querySelector('.btn-text');

    if (isLoading) {
      btnIcon.innerHTML = '<span class="spinner"></span>';
      btnText.textContent = '生成中...';
    } else {
      btnIcon.textContent = '🎨';
      btnText.textContent = '生成图片';
    }
  }

  /**
   * Reset form for new generation
   */
  resetForm() {
    this.promptInput.value = '';
    this.hideSections();
    this.promptInput.focus();
  }

  /**
   * Add item to history
   */
  addToHistory(prompt, imageUrl) {
    const item = {
      id: Date.now(),
      prompt,
      imageUrl,
      timestamp: new Date().toISOString()
    };

    this.history.unshift(item);

    // Limit history to 12 items
    if (this.history.length > 12) {
      this.history = this.history.slice(0, 12);
    }

    this.saveHistory();
    this.renderHistory();
  }

  /**
   * Save history to localStorage
   */
  saveHistory() {
    try {
      localStorage.setItem('glm-image-history', JSON.stringify(this.history));
    } catch (error) {
      console.error('Error saving history:', error);
    }
  }

  /**
   * Load history from localStorage
   */
  loadHistory() {
    try {
      const saved = localStorage.getItem('glm-image-history');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  }

  /**
   * Render history section
   */
  renderHistory() {
    if (this.history.length === 0) {
      this.historySection.style.display = 'none';
      return;
    }

    this.historySection.style.display = 'block';
    this.historyList.innerHTML = this.history.map(item => `
      <div class="history-item" data-id="${item.id}">
        <img src="${item.imageUrl}" alt="${this.escapeHtml(item.prompt)}">
        <div class="history-item-prompt">${this.escapeHtml(item.prompt)}</div>
      </div>
    `).join('');

    // Add click handlers
    this.historyList.querySelectorAll('.history-item').forEach(el => {
      el.addEventListener('click', () => {
        const id = parseInt(el.dataset.id);
        const item = this.history.find(h => h.id === id);
        if (item) {
          this.promptInput.value = item.prompt;
          this.currentImageUrl = item.imageUrl;
          this.displayImage(item.imageUrl);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new GLMImageApp();
});
