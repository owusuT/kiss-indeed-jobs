# KISS - Indeed Jobs Summarizer

## 🎯 What This App Does

KISS (Keep It Simple, Stupid) is a Chrome extension that provides AI-powered job description summarization for Indeed job listings. The extension integrates seamlessly with Indeed's interface to help job seekers quickly understand job requirements without reading lengthy descriptions.

### Key Features:
- **One-Click Summarization**: Orange summarize button in job action areas
- **Quick Text Summarization**: Paste any job text for instant summary
- **Clean Interface**: Minimal, non-intrusive design
- **AI-Powered**: Uses Groq API with Llama 3.1 8b instant model
- **Smart Extraction**: Targets specific HTML elements for accurate text extraction

---

## 🐛 Errors Faced & Solutions

### Error 1: "No job description found" - Text Extraction Issues
**Problem**: The extension couldn't extract job descriptions from Indeed's HTML structure
**Root Cause**: Incorrect CSS selectors and HTML element targeting
**Solution**: 
- Updated selectors to target Indeed's specific job description containers
- Added multiple fallback selectors for robustness
- Implemented smart text validation (minimum 50 characters)

### Error 2: "Could not establish connection" - Message Passing Issues
**Problem**: Extension couldn't communicate between content script and background script
**Root Cause**: Conflicting method names and improper message handling
**Solution**:
- Renamed background API methods from `summarizeJob` to `apiSummarizeJob`
- Added proper error handling for `chrome.runtime.lastError`
- Implemented response validation and timeout handling

### Error 3: Button Placement Wrong Location
**Problem**: Summarize button appeared in description area instead of job action area
**Root Cause**: Incorrect DOM element targeting and button container selection
**Solution**:
- Updated button targeting to job action area (where Apply/Save buttons are)
- Added specific button styling for job-action type
- Implemented fallback to description area if action area not found

### Error 4: API Response with Unwanted Characters
**Problem**: Summaries contained asterisks (*) and excessive spacing
**Root Cause**: API response formatting and text cleaning issues
**Solution**:
- Implemented advanced regex cleaning in background script
- Added text formatting for better readability
- Ensured consistent spacing between sections

### Error 5: Button Size and Styling Issues
**Problem**: Button dimensions didn't match LinkedIn/Indeed button standards
**Root Cause**: Hardcoded dimensions and incorrect CSS properties
**Solution**:
- Updated to exact dimensions: 107.30 × 40px
- Added proper border-radius and styling
- Implemented hover effects with color transitions

### Error 6: Extension Not Reloading After Changes
**Problem**: Changes weren't applying due to cached extension
**Root Cause**: Browser caching and manifest version not updated
**Solution**:
- Implemented automatic manifest version incrementing
- Added cache-busting parameters to CSS and HTML
- Documented proper extension reload procedures

---

## 🛠️ Development Guide - Build From Scratch

### Prerequisites
- Basic knowledge of JavaScript, HTML, CSS
- Chrome Extension development concepts
- API integration experience
- Git and GitHub knowledge

### Step 1: Project Setup
```bash
# Create project directory
mkdir kiss-indeed-jobs
cd kiss-indeed-jobs

# Initialize Git repository
git init
git remote add origin https://github.com/yourusername/kiss-indeed-jobs.git

# Create basic file structure
mkdir -p js css images env
touch manifest.json popup.html js/content.js js/background.js js/popup.js css/popup.css css/content.css
```

### Step 2: Manifest Configuration
Create `manifest.json`:
```json
{
  "manifest_version": 3,
  "name": "KISS - Indeed Jobs Summarizer",
  "version": "1.0",
  "description": "AI-powered job description summarizer for Indeed",
  "permissions": ["activeTab", "storage", "scripting", "tabs"],
  "host_permissions": [
    "https://www.indeed.com/*",
    "https://api.groq.com/*"
  ],
  "background": {
    "service_worker": "js/background.js"
  },
  "content_scripts": [
    {
      "matches": ["https://www.indeed.com/jobs/*"],
      "js": ["js/content.js"],
      "css": ["css/content.css"]
    }
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "KISS Summarizer"
  },
  "icons": {
    "16": "images/icon16.png",
    "48": "images/icon48.png",
    "128": "images/icon128.png"
  }
}
```

### Step 3: Background Script Development
Create `js/background.js`:
```javascript
class BackgroundService {
  constructor() {
    this.init();
  }

  init() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep message channel open
    });

    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        this.onInstall();
      }
    });
  }

  async handleMessage(request, sender, sendResponse) {
    try {
      switch (request.action) {
        case 'summarizeJob':
          if (!request.jobText || request.jobText.trim().length === 0) {
            sendResponse({ success: false, error: 'No job description found.' });
            return;
          }
          const summary = await this.apiSummarizeJob(request.jobText);
          sendResponse({ success: true, summary });
          break;
        
        case 'getApiKey':
          const apiKey = await this.getApiKey();
          sendResponse({ success: true, apiKey });
          break;
        
        case 'storeApiKey':
          await this.storeApiKey(request.apiKey);
          sendResponse({ success: true });
          break;
      }
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  }

  async apiSummarizeJob(jobText) {
    // Get API key from storage
    const result = await chrome.storage.local.get(['apiKey']);
    const apiKey = result.apiKey;

    if (!apiKey) {
      throw new Error('API key not configured');
    }

    // Make API call to Groq
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: 'You are a job description summarizer. Create simple, clear summaries under 100 words that anyone can understand quickly.'
          },
          {
            role: 'user',
            content: `Summarize this job description: ${jobText}`
          }
        ],
        max_tokens: 150,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();
    const summary = data.choices[0].message.content;
    
    // Clean summary text
    return summary.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  }

  async getApiKey() {
    const result = await chrome.storage.local.get(['apiKey']);
    return result.apiKey || '';
  }

  async storeApiKey(apiKey) {
    await chrome.storage.local.set({ apiKey });
  }

  async onInstall() {
    // Set default settings
    await chrome.storage.local.set({
      summaryLength: 'medium',
      autoSummarize: false,
      summaryCount: 0
    });
  }
}

new BackgroundService();
```

### Step 4: Content Script Development
Create `js/content.js`:
```javascript
class IndeedJobSummarizer {
  constructor() {
    this.init();
  }

  init() {
    this.observeJobListings();
    this.addSummarizeButtons();
  }

  observeJobListings() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          this.addSummarizeButtons();
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  addSummarizeButtons() {
    // Find Indeed job action areas
    const jobActionAreas = document.querySelectorAll('.jobsearch-RightPane, .jobsearch-DesktopStickyContainer, [data-testid="jobsearch-RightPane"]');
    
    jobActionAreas.forEach(area => {
      if (!area.querySelector('.kiss-summarize-btn')) {
        this.createSummarizeButton(area, 'job-action');
      }
    });
  }

  createSummarizeButton(container, type) {
    const button = document.createElement('button');
    button.className = 'kiss-summarize-btn';
    button.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 11h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>
      Summarize
    `;
    
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.handleSummarizeClick(container, type);
    });

    // Style button
    button.style.cssText = `
      background: #ff7f00;
      color: white;
      border: none;
      border-radius: 24px;
      width: 107.30px;
      height: 40px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      margin: 0 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background-color 0.2s;
    `;

    button.addEventListener('mouseenter', () => {
      button.style.backgroundColor = '#e67300';
    });

    button.addEventListener('mouseleave', () => {
      button.style.backgroundColor = '#ff7f00';
    });

    container.appendChild(button);
  }

  async handleSummarizeClick(container, type) {
    const jobText = this.extractJobText(container, type);
    
    if (!jobText || jobText.trim().length === 0) {
      this.showMessage('No job description found', 'error');
      return;
    }

    this.showLoading(container);

    try {
      const summary = await this.summarizeJob(jobText);
      this.displaySummary(container, summary);
    } catch (error) {
      this.showMessage('Failed to summarize job', 'error');
    } finally {
      this.hideLoading(container);
    }
  }

  extractJobText(container, type) {
    // Indeed-specific selectors
    const selectors = [
      '#jobDescriptionText',
      '.jobsearch-jobDescriptionText',
      '[data-testid="jobsearch-jobDescriptionText"]',
      '.job-description',
      '.jobDescription'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element.textContent.trim();
      }
    }

    return null;
  }

  async summarizeJob(jobText) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ 
        action: 'summarizeJob',
        jobText: jobText 
      }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (response.success) {
          resolve(response.summary);
        } else {
          reject(new Error(response.error));
        }
      });
    });
  }

  displaySummary(container, summary) {
    const summaryDiv = document.createElement('div');
    summaryDiv.className = 'kiss-summary';
    summaryDiv.innerHTML = `
      <h4>Job Summary</h4>
      <p>${summary}</p>
    `;
    
    container.appendChild(summaryDiv);
  }

  showLoading(container) {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'kiss-loading';
    loadingDiv.innerHTML = '<div class="spinner"></div>';
    container.appendChild(loadingDiv);
  }

  hideLoading(container) {
    const loading = container.querySelector('.kiss-loading');
    if (loading) loading.remove();
  }

  showMessage(message, type) {
    console.log(`KISS: ${type} - ${message}`);
  }
}

new IndeedJobSummarizer();
```

### Step 5: Popup Interface
Create `popup.html` and `js/popup.js` for quick text summarization feature.

### Step 6: Styling
Create `css/content.css` and `css/popup.css` for proper styling.

### Step 7: Testing & Debugging
1. Load extension in Chrome developer mode
2. Test on Indeed job pages
3. Debug console messages
4. Verify API integration
5. Test button functionality

### Step 8: Deployment
1. Create GitHub repository
2. Add comprehensive README
3. Create release tags
4. Publish to Chrome Web Store

---

## 🚀 Key Development Insights

### HTML Structure Targeting
- Use browser DevTools to inspect Indeed's job page structure
- Identify unique selectors for job descriptions and action areas
- Test selectors across different job page layouts

### API Integration Best Practices
- Always validate API keys before making requests
- Implement proper error handling for API failures
- Use environment variables for API endpoints
- Add request/response logging for debugging

### Extension Architecture
- Separate concerns: content script, background script, popup
- Use message passing for cross-script communication
- Implement proper error handling for all async operations
- Add loading states and user feedback

### User Experience Considerations
- Minimal, non-intrusive design
- Fast response times
- Clear error messages
- Consistent styling with host platform

---

## 📝 License

MIT License - Feel free to use this as a template for your own job summarization extensions.

---

## 🤝 Contributing

Contributions welcome! Please read the contributing guidelines and submit pull requests for any improvements.

---

**Built with ❤️ for job seekers who want to save time and make better career decisions.**
