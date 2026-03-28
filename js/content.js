// Content script for LinkedIn job description extraction
class JobSummarizer {
  constructor() {
    this.isProcessing = false;
    this.init();
  }

  init() {
    // Wait for the page to load completely
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupSummarizer());
    } else {
      this.setupSummarizer();
    }
  }

  setupSummarizer() {
    // Look for job description containers
    this.observeJobListings();
    this.addSummarizeButtons();
  }

  observeJobListings() {
    // Observer to detect when job listings are loaded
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

    // Also listen for navigation changes (SPA behavior)
    let lastUrl = location.href;
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        console.log('KISS: URL changed to:', url);
        this.addSummarizeButtons();
      }
    }).observe(document, { subtree: true, childList: true });

    // Check periodically for new content
    setInterval(() => {
      this.addSummarizeButtons();
    }, 2000);
  }

  addSummarizeButtons() {
    console.log('KISS: Checking for job action areas on:', location.href);
    
    // Find the job action area with comprehensive selectors
    const jobActionSelectors = [
      '.jobs-apply-button',
      '.jobs-details__top-card--apply-button',
      '[data-test-id="apply-button"]',
      '.jobs-apply-button--primary',
      '.jobs-apply-button--secondary',
      '.jobs-search__job-details--apply-button',
      '.jobs-details__apply-button',
      '[data-control-name="apply"]',
      '.artdeco-button--primary',
      '.artdeco-button--2'
    ];
    
    let jobActionArea = null;
    for (const selector of jobActionSelectors) {
      jobActionArea = document.querySelector(selector);
      if (jobActionArea) {
        console.log('KISS: Found job action area with selector:', selector);
        break;
      }
    }
    
    // If no specific action area found, try to find the container
    if (!jobActionArea) {
      const actionContainers = [
        '.jobs-apply-button__container',
        '.jobs-details__top-card',
        '.jobs-search__job-details--container',
        '.jobs-details__main',
        '.jobs-search__right-rail'
      ];
      
      for (const selector of actionContainers) {
        const container = document.querySelector(selector);
        if (container) {
          console.log('KISS: Found action container with selector:', selector);
          jobActionArea = container;
          break;
        }
      }
    }

    console.log('KISS: Final job action area:', jobActionArea);

    // Add orange summarize button to job action area on full job page
    if (jobActionArea && !jobActionArea.parentElement.querySelector('.kiss-summarize-btn')) {
      console.log('KISS: Adding orange summarize button to job action area');
      this.createSummarizeButton(jobActionArea.parentElement, 'job-action');
    } else {
      // Fallback to description area if action area not found
      const specificSelector = '#main > div > div.scaffold-layout__list-detail-inner.scaffold-layout__list-detail-inner--grow > div.scaffold-layout__detail.overflow-x-hidden.jobs-search__job-details > div > div.jobs-search__job-details--container > div > div.job-view-layout.jobs-details > div:nth-child(1) > div > div.jobs-box--fadein.jobs-box--full-width.jobs-box--with-cta-large.jobs-description.jobs-description--reformatted.job-details-module';
      const jobDescription = document.querySelector('.jobs-description__content, .jobs-description-text, [data-test-id="jobdescription-text"], .job-details-about-the-job__text, ' + specificSelector);
      
      console.log('KISS: Looking for job description with selector:', specificSelector);
      console.log('KISS: Found job description element:', jobDescription);

      if (jobDescription && !jobDescription.querySelector('.kiss-summarize-btn')) {
        this.createSummarizeButton(jobDescription, 'description');
      }
    }
  }

  createSummarizeButton(container, type) {
    const button = document.createElement('button');
    button.className = 'kiss-summarize-btn';
    
    // For job-action type, use icon + text with larger button
    if (type === 'job-action') {
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 11h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        Summarize
      `;
    } else {
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 11h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        Summarize
      `;
    }
    
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.handleSummarizeClick(container, type);
    });

    // Style the button based on type
    if (type === 'card') {
      button.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: #0a66c2;
        color: white;
        border: none;
        border-radius: 4px;
        padding: 6px 12px;
        font-size: 12px;
        cursor: pointer;
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: background-color 0.2s;
      `;
      
      // Make container relative if it's not already
      if (getComputedStyle(container).position === 'static') {
        container.style.position = 'relative';
      }
    } else if (type === 'job-action') {
      // Style to match LinkedIn's action buttons with updated dimensions and orange color
      button.style.cssText = `
        background: #ff7f00;
        color: white;
        border: none;
        border-radius: 24px;
        padding: 0;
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
        box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      `;
    } else {
      button.style.cssText = `
        background: #0a66c2;
        color: white;
        border: none;
        border-radius: 4px;
        padding: 8px 16px;
        font-size: 14px;
        cursor: pointer;
        margin: 10px 0;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: background-color 0.2s;
      `;
    }

    button.addEventListener('mouseenter', () => {
      if (type === 'job-action') {
        button.style.backgroundColor = '#e67300'; // Darker orange for hover
      } else {
        button.style.backgroundColor = '#004182'; // Original blue for other types
      }
    });

    button.addEventListener('mouseleave', () => {
      if (type === 'job-action') {
        button.style.backgroundColor = '#ff7f00'; // Orange
      } else {
        button.style.backgroundColor = '#0a66c2'; // Original blue for other types
      }
    });

    container.appendChild(button);
  }

  async handleSummarizeClick(container, type) {
    if (this.isProcessing) return;

    const jobText = this.extractJobText(container, type);
    console.log('KISS: Extracted job text:', jobText);
    console.log('KISS: Job text length:', jobText ? jobText.length : 0);
    
    if (!jobText || jobText.trim().length === 0) {
      this.showMessage('No job description found. Please make sure you are on a LinkedIn job page with a description.', 'error');
      return;
    }

    this.isProcessing = true;
    this.showLoading(container);

    try {
      const summary = await this.summarizeJob(jobText);
      this.displaySummary(container, summary);
    } catch (error) {
      console.error('Error summarizing job:', error);
      this.showMessage('Failed to summarize job description', 'error');
    } finally {
      this.isProcessing = false;
      this.hideLoading(container);
    }
  }

  extractJobText(container, type) {
    let jobText = '';

    if (type === 'card') {
      // Extract from job card with updated selectors
      const titleElement = container.querySelector('.job-card-list__title, h3, .occludable-job-card__title, [data-occludable-job-title]');
      const companyElement = container.querySelector('.job-card-container__primary-description, .job-card-container__secondary-description, .occludable-job-card__company-name');
      const descriptionElement = container.querySelector('.job-card-list__description, .job-card-container__secondary-description, .occludable-job-card__description');
      
      if (titleElement) jobText += `Title: ${titleElement.textContent.trim()}\n`;
      if (companyElement) jobText += `Company: ${companyElement.textContent.trim()}\n`;
      if (descriptionElement) jobText += `Description: ${descriptionElement.textContent.trim()}`;
    } else if (type === 'job-action') {
      // Extract from full job description page when button is in action area
      console.log('KISS: Extracting text from job action area...');
      jobText = this.extractJobTextFromPage();
    } else {
      // Extract from full job description page - try multiple selectors
      console.log('KISS: Extracting text from job description page...');
      
      // Try the specific selector first
      const specificSelector = '#main > div > div.scaffold-layout__list-detail-inner.scaffold-layout__list-detail-inner--grow > div.scaffold-layout__detail.overflow-x-hidden.jobs-search__job-details > div > div.jobs-search__job-details--container > div > div.job-view-layout.jobs-details > div:nth-child(1) > div > div.jobs-box--fadein.jobs-box--full-width.jobs-box--with-cta-large.jobs-description.jobs-description--reformatted.job-details-module';
      let targetElement = document.querySelector(specificSelector);
      
      if (!targetElement) {
        // Try the new LinkedIn format selector (from your HTML)
        console.log('KISS: Specific selector not found, trying p[dir="ltr"]');
        targetElement = document.querySelector('p[dir="ltr"]');
      }
      
      if (!targetElement) {
        // Try other fallback selectors
        console.log('KISS: p[dir="ltr"] not found, trying fallback selectors');
        const fallbackSelectors = [
          '.jobs-description__content',
          '.jobs-description__text',
          '.job-details-module__description-content',
          '[data-test-id="job-details-main-description"]',
          '.job-description',
          '.show-more-less-html__markup'
        ];
        
        for (const selector of fallbackSelectors) {
          targetElement = document.querySelector(selector);
          if (targetElement) {
            console.log(`KISS: Found element with fallback selector: ${selector}`);
            break;
          }
        }
      }
      
      console.log('KISS: Found target element:', targetElement);
      
      if (targetElement) {
        jobText = targetElement.textContent.trim();
        console.log('KISS: Extracted job text length:', jobText.length);
      } else {
        console.log('KISS: No job text found with any selector');
        jobText = null;
      }
    }

    return jobText;
  }

  extractJobTextFromPage() {
    // Helper method to extract job text from p[dir="ltr"] elements
    console.log('KISS: Searching for p[dir="ltr"] elements...');
    
    const pElements = document.querySelectorAll('p[dir="ltr"]');
    console.log(`KISS: Found ${pElements.length} p[dir="ltr"] elements`);
    
    if (pElements.length === 0) {
      console.log('KISS: No p[dir="ltr"] elements found');
      return null;
    }
    
    let combinedText = '';
    
    for (let i = 0; i < pElements.length; i++) {
      const p = pElements[i];
      const textContent = p.textContent || p.innerText || '';
      console.log(`KISS: p[dir="ltr"] ${i + 1} text length: ${textContent.length}`);
      console.log(`KISS: p[dir="ltr"] ${i + 1} preview: ${textContent.substring(0, 100)}...`);
      
      if (textContent.trim().length > 0) {
        combinedText += textContent.trim() + '\n\n';
      }
    }
    
    combinedText = combinedText.trim();
    
    if (combinedText.length > 50) {
      console.log(`KISS: Successfully extracted combined text length: ${combinedText.length}`);
      console.log(`KISS: Combined text preview: ${combinedText.substring(0, 200)}...`);
      return combinedText;
    } else {
      console.log('KISS: Extracted text too short, returning null');
      return null;
    }
  }

  async summarizeJob(jobText) {
    // Use background script for API calls
    console.log('KISS: Sending summarizeJob request to background');
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ 
        action: 'summarizeJob',
        jobText: jobText 
      }, (response) => {
        console.log('KISS: Received response from background:', response);
        if (chrome.runtime.lastError) {
          console.error('KISS: Chrome runtime error:', chrome.runtime.lastError);
          reject(new Error(chrome.runtime.lastError.message));
        } else if (!response || !response.success) {
          console.error('KISS: API call failed:', response?.error);
          reject(new Error(response?.error || 'Failed to summarize job'));
        } else {
          console.log('KISS: Successfully got summary');
          resolve(response.summary);
        }
      });
    });
  }

  async getApiKeyFromBackground() {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: 'getApiKey' }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else if (!response || !response.success) {
          reject(new Error('Failed to get API key'));
        } else {
          resolve(response.apiKey);
        }
      });
    });
  }

  showLoading(container) {
    const loading = document.createElement('div');
    loading.className = 'kiss-loading';
    loading.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px; color: #0a66c2; font-size: 14px;">
        <div class="spinner"></div>
        Summarizing...
      </div>
    `;
    loading.style.cssText = `
      margin: 10px 0;
      padding: 10px;
      background: #f3f6f8;
      border-radius: 4px;
    `;
    
    container.appendChild(loading);
  }

  hideLoading(container) {
    const loading = container.querySelector('.kiss-loading');
    if (loading) {
      loading.remove();
    }
  }

  displaySummary(container, summary) {
    // Remove existing summary
    const existingSummary = container.querySelector('.kiss-summary');
    if (existingSummary) {
      existingSummary.remove();
    }

    const summaryDiv = document.createElement('div');
    summaryDiv.className = 'kiss-summary';
    summaryDiv.innerHTML = `
      <div style="background: #e8f4fd; border: 1px solid #0a66c2; border-radius: 8px; padding: 15px; margin: 10px 0;">
        <h4 style="margin: 0 0 10px 0; color: #0a66c2; font-size: 16px; font-weight: 600;">
          📋 Job Summary
        </h4>
        <p style="margin: 0; color: #333; line-height: 1.5; font-size: 14px;">
          ${summary}
        </p>
        <button class="kiss-close-btn" style="
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          font-size: 12px;
          margin-top: 10px;
          padding: 4px 8px;
          border-radius: 4px;
        ">✕ Close</button>
      </div>
    `;

    const closeBtn = summaryDiv.querySelector('.kiss-close-btn');
    closeBtn.addEventListener('click', () => {
      summaryDiv.remove();
    });

    container.appendChild(summaryDiv);
  }

  showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `kiss-message kiss-${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'error' ? '#ff4444' : '#44bb44'};
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      z-index: 10000;
      font-size: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;

    document.body.appendChild(messageDiv);
    setTimeout(() => {
      messageDiv.remove();
    }, 3000);
  }
}

// Initialize the summarizer
new JobSummarizer();
