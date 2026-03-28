# Development Guide - KISS for Indeed Jobs

This document provides detailed technical insights for developers who want to understand the inner workings of KISS or build similar extensions.

## 🏗️ Architecture Overview

### Extension Structure
```
kiss-indeed-jobs/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── js/
│   ├── background.js     # Service worker for API calls
│   ├── content.js        # Indeed page integration
│   └── popup.js          # Popup functionality
├── css/
│   ├── popup.css         # Popup styling
│   └── content.css       # Content script styling
├── images/               # Extension icons
└── env/
    └── config.js         # Configuration constants
```

### Component Communication
```
Popup UI ↔ Background Script ↔ Groq API
    ↓
Content Script ↔ Indeed Job Pages
```

## 🔍 Deep Dive: Key Components

### 1. Background Service Worker
**Purpose**: Handle API calls and manage extension state

**Key Methods**:
```javascript
// API Integration
async apiSummarizeJob(jobText) {
  // Validates API key
  // Makes Groq API request
  // Cleans response text
  // Returns formatted summary
}

// Message Handling
async handleMessage(request, sender, sendResponse) {
  // Routes actions: summarizeJob, getApiKey, storeApiKey
  // Validates input parameters
  // Handles errors gracefully
}

// Storage Management
async getApiKey() { /* Retrieve from chrome.storage */ }
async storeApiKey(apiKey) { /* Save to chrome.storage */ }
```

**Critical Considerations**:
- Always validate API keys before requests
- Implement proper error handling for network failures
- Use async/await for clean asynchronous code
- Return structured responses with success/error status

### 2. Content Script
**Purpose**: Integrate with Indeed job pages and provide UI

**Key Methods**:
```javascript
// DOM Observation
observeJobListings() {
  // Uses MutationObserver for dynamic content
  // Detects new job listings
  // Triggers button creation
}

// Button Management
addSummarizeButtons() {
  // Finds Indeed job action areas
  // Creates summarize buttons
  // Applies styling and event handlers
}

// Text Extraction
extractJobText(container, type) {
  // Targets Indeed-specific selectors
  // Validates extracted content
  // Returns clean job description
}

// API Communication
async summarizeJob(jobText) {
  // Sends message to background script
  // Handles response and errors
  // Displays results to user
}
```

**Indeed-Specific Selectors**:
```javascript
const jobActionSelectors = [
  '.jobsearch-RightPane',
  '.jobsearch-DesktopStickyContainer',
  '[data-testid="jobsearch-RightPane"]'
];

const jobDescriptionSelectors = [
  '#jobDescriptionText',
  '.jobsearch-jobDescriptionText',
  '[data-testid="jobsearch-jobDescriptionText"]',
  '.job-description',
  '.jobDescription'
];
```

### 3. Popup Interface
**Purpose**: Quick text summarization and settings management

**Key Features**:
- Text input area for manual job descriptions
- API key configuration
- Summary length options
- Auto-summarize toggle
- Usage statistics

## 🔧 Technical Implementation Details

### Message Passing Architecture
```javascript
// Content Script → Background Script
chrome.runtime.sendMessage({
  action: 'summarizeJob',
  jobText: extractedText
}, (response) => {
  if (chrome.runtime.lastError) {
    // Handle connection errors
    return;
  }
  // Process response
});

// Background Script Response
sendResponse({
  success: true,
  summary: cleanedSummary
});
```

### API Integration with Groq
```javascript
const apiRequest = {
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
};
```

### Text Cleaning Pipeline
```javascript
function cleanSummaryText(text) {
  return text
    .replace(/\*/g, '')                    // Remove asterisks
    .replace(/\s+/g, ' ')                 // Normalize whitespace
    .replace(/\n\s*\n/g, '\n\n')          // Normalize line breaks
    .trim();                               // Remove leading/trailing spaces
}
```

## 🐛 Common Debugging Scenarios

### 1. Extension Not Loading
**Symptoms**: No buttons appear, console errors
**Solutions**:
- Check manifest.json syntax
- Verify file paths in manifest
- Ensure Chrome developer mode enabled
- Reload extension after changes

### 2. API Connection Issues
**Symptoms**: "Could not establish connection" errors
**Solutions**:
- Verify API key validity
- Check network connectivity
- Test API endpoint manually
- Review CORS permissions

### 3. Text Extraction Failures
**Symptoms**: "No job description found" messages
**Solutions**:
- Inspect Indeed page structure with DevTools
- Update CSS selectors
- Test different job page layouts
- Add fallback selectors

### 4. Button Styling Problems
**Symptoms**: Buttons appear but look wrong
**Solutions**:
- Check CSS specificity
- Verify CSS injection timing
- Test responsive breakpoints
- Clear browser cache

## 🚀 Performance Optimization

### 1. Efficient DOM Observation
```javascript
// Debounce rapid mutations
let debounceTimer;
const observer = new MutationObserver((mutations) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    this.addSummarizeButtons();
  }, 100);
});
```

### 2. Smart Button Creation
```javascript
// Avoid duplicate buttons
if (!container.querySelector('.kiss-summarize-btn')) {
  this.createSummarizeButton(container, type);
}
```

### 3. API Request Optimization
```javascript
// Validate before API calls
if (!jobText || jobText.trim().length < 50) {
  throw new Error('Insufficient job description text');
}
```

## 🔄 Extension Lifecycle Management

### Installation
```javascript
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.local.set({
      summaryLength: 'medium',
      autoSummarize: false,
      summaryCount: 0
    });
  }
});
```

### Updates
```javascript
// Handle extension updates
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'update') {
    // Migrate settings if needed
    // Show update notification
  }
});
```

## 📱 Cross-Platform Considerations

### Indeed Page Variations
- **Desktop**: Standard job search layout
- **Mobile**: Responsive design considerations
- **Different Countries**: Varying HTML structures

### Browser Compatibility
- **Chrome**: Primary target (Manifest v3)
- **Firefox**: Requires manifest adaptations
- **Edge**: Similar to Chrome implementation

## 🔮 Future Enhancement Ideas

### 1. Multi-Platform Support
- LinkedIn integration
- Glassdoor job pages
- ZipRecruiter listings

### 2. Advanced Features
- Summary customization
- Export functionality
- History tracking
- Multi-language support

### 3. Performance Improvements
- Background processing
- Caching mechanisms
- Offline functionality

## 📚 Learning Resources

### Chrome Extension Development
- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Guide](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Message Passing](https://developer.chrome.com/docs/extensions/mv3/messaging/)

### API Integration
- [Groq API Documentation](https://console.groq.com/docs/quickstart)
- [Fetch API Guide](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Async/Await Patterns](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)

### DOM Manipulation
- [MutationObserver](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver)
- [CSS Selectors Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors)
- [Event Handling](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)

---

**This development guide provides the technical foundation for understanding and extending KISS. For the complete source code and implementation details, refer to the main project files.**
