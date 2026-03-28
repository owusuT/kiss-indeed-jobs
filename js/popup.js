// Popup script for managing extension settings and actions
class PopupManager {
  constructor() {
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupEventListeners();
    this.updateStatus();
    this.loadStats();
  }

  async loadSettings() {
    try {
      const settings = await chrome.storage.sync.get([
        'apiKey',
        'autoSummarize',
        'summaryLength'
      ]);

      // Set form values
      if (settings.apiKey) {
        document.getElementById('apiKey').value = settings.apiKey;
      }
      
      document.getElementById('autoSummarize').checked = settings.autoSummarize || false;
      document.getElementById('summaryLength').value = settings.summaryLength || 'medium';
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  setupEventListeners() {
    // API key toggle visibility
    document.getElementById('toggleApiKey').addEventListener('click', () => {
      this.toggleApiKeyVisibility();
    });

    // Save API key
    document.getElementById('saveApiKey').addEventListener('click', () => {
      this.saveApiKey();
    });

    // Settings changes
    document.getElementById('summaryLength').addEventListener('change', () => {
      this.saveSettings();
    });

    document.getElementById('autoSummarize').addEventListener('change', () => {
      this.saveSettings();
    });

    // Action buttons
    document.getElementById('viewHistory').addEventListener('click', () => {
      this.viewHistory();
    });

    // Footer links
    document.getElementById('helpLink').addEventListener('click', (e) => {
      e.preventDefault();
      this.openHelp();
    });

    document.getElementById('aboutLink').addEventListener('click', (e) => {
      e.preventDefault();
      this.showAbout();
    });

    // Enter key on API key input
    document.getElementById('apiKey').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.saveApiKey();
      }
    });

    // Text input section events
    document.getElementById('clearText').addEventListener('click', () => {
      this.clearTextInput();
    });

    document.getElementById('summarizeText').addEventListener('click', () => {
      this.summarizeTextInput();
    });

    document.getElementById('copySummary').addEventListener('click', () => {
      this.copySummaryToClipboard();
    });

    // Auto-clear summary when text input changes
    document.getElementById('jobTextInput').addEventListener('input', () => {
      console.log('KISS: Text input changed, clearing summary');
      const resultDiv = document.getElementById('textSummaryResult');
      const contentDiv = document.getElementById('textSummaryContent');
      if (resultDiv) resultDiv.style.display = 'none';
      if (contentDiv) contentDiv.textContent = '';
    });

    // Also clear summary when user focuses on text input
    document.getElementById('jobTextInput').addEventListener('focus', () => {
      console.log('KISS: Text input focused, clearing summary');
      const resultDiv = document.getElementById('textSummaryResult');
      const contentDiv = document.getElementById('textSummaryContent');
      if (resultDiv) resultDiv.style.display = 'none';
      if (contentDiv) contentDiv.textContent = '';
    });
  }

  toggleApiKeyVisibility() {
    const input = document.getElementById('apiKey');
    const button = document.getElementById('toggleApiKey');
    
    if (input.type === 'password') {
      input.type = 'text';
      button.textContent = '🙈';
    } else {
      input.type = 'password';
      button.textContent = '👁️';
    }
  }

  async saveApiKey() {
    const apiKey = document.getElementById('apiKey').value.trim();
    
    if (!apiKey) {
      this.showMessage('Please enter an API key', 'error');
      return;
    }

    // Basic validation
    if (apiKey.length < 20) {
      this.showMessage('API key seems too short', 'error');
      return;
    }

    try {
      await chrome.storage.sync.set({ apiKey });
      this.showMessage('API key saved successfully', 'success');
      this.updateStatus();
    } catch (error) {
      console.error('Error saving API key:', error);
      this.showMessage('Failed to save API key', 'error');
    }
  }

  async saveSettings() {
    try {
      const settings = {
        autoSummarize: document.getElementById('autoSummarize').checked,
        summaryLength: document.getElementById('summaryLength').value
      };

      await chrome.storage.sync.set(settings);
      this.showMessage('Settings saved', 'success');
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showMessage('Failed to save settings', 'error');
    }
  }

  async updateStatus() {
    try {
      const result = await chrome.storage.sync.get(['apiKey']);
      const statusText = document.getElementById('statusText');
      const statusDot = document.querySelector('.status-dot');

      if (result.apiKey) {
        statusText.textContent = 'Connected';
        statusDot.style.background = '#10b981';
      } else {
        statusText.textContent = 'API Key Required';
        statusDot.style.background = '#f59e0b';
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }

  async loadStats() {
    try {
      const result = await chrome.storage.local.get(['summaryCount']);
      const count = result.summaryCount || 0;
      document.getElementById('summaryCount').textContent = 
        `${count} ${count === 1 ? 'summary' : 'summaries'}`;
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  }

  viewHistory() {
    // Open history page (could be implemented later)
    chrome.tabs.create({
      url: chrome.runtime.getURL('history.html')
    });
  }

  openHelp() {
    chrome.tabs.create({
      url: 'https://github.com/your-repo/kiss-extension#help'
    });
  }

  showAbout() {
    const aboutText = `
KISS - Job Description Summarizer
Version: 1.0

An AI-powered Chrome extension that helps you quickly summarize job descriptions on LinkedIn.

Features:
• One-click job summarization
• Customizable summary length
• Secure API key storage
• Summary history

Created with ❤️ for job seekers.
    `;
    
    alert(aboutText);
  }

  clearTextInput() {
    document.getElementById('jobTextInput').value = '';
    document.getElementById('textSummaryResult').style.display = 'none';
  }

  async summarizeTextInput() {
    const jobText = document.getElementById('jobTextInput').value.trim();
    
    if (!jobText) {
      this.showMessage('Please enter job description text', 'error');
      return;
    }

    // Clear previous summary when new text is pasted
    document.getElementById('textSummaryResult').style.display = 'none';
    document.getElementById('textSummaryContent').textContent = '';

    const summarizeBtn = document.getElementById('summarizeText');
    const originalText = summarizeBtn.textContent;
    summarizeBtn.textContent = 'Summarizing...';
    summarizeBtn.disabled = true;

    try {
      const response = await chrome.runtime.sendMessage({ 
        action: 'summarizeJob',
        jobText: jobText 
      });

      if (response && response.success) {
        this.displayTextSummary(response.summary);
        this.showMessage('Text summarized successfully', 'success');
      } else {
        this.showMessage(response?.error || 'Failed to summarize text', 'error');
      }
    } catch (error) {
      console.error('Error summarizing text:', error);
      this.showMessage('Error summarizing text', 'error');
    } finally {
      summarizeBtn.textContent = originalText;
      summarizeBtn.disabled = false;
    }
  }

  displayTextSummary(summary) {
    const resultDiv = document.getElementById('textSummaryResult');
    const contentDiv = document.getElementById('textSummaryContent');
    
    contentDiv.textContent = summary;
    resultDiv.style.display = 'block';
  }

  async copySummaryToClipboard() {
    const summaryContent = document.getElementById('textSummaryContent').textContent;
    
    if (!summaryContent) {
      this.showMessage('No summary to copy', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(summaryContent);
      this.showMessage('Summary copied to clipboard', 'success');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      this.showMessage('Failed to copy summary', 'error');
    }
  }

  showMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector('.success-message, .error-message');
    if (existingMessage) {
      existingMessage.remove();
    }

    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;

    // Insert after the actions section
    const actionsSection = document.querySelector('.actions-section');
    actionsSection.insertAdjacentElement('afterend', messageDiv);

    // Remove after 3 seconds
    setTimeout(() => {
      messageDiv.remove();
    }, 3000);
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});
