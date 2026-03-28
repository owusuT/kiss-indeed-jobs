// Background script for handling API calls and extension state
class BackgroundService {
  constructor() {
    this.init();
  }

  init() {
    console.log('KISS: Background service initializing');
    // Listen for messages from content scripts
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      console.log('KISS: Received message:', request.action);
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep the message channel open for async response
    });

    // Handle extension installation
    chrome.runtime.onInstalled.addListener((details) => {
      console.log('KISS: Extension installed/updated:', details.reason);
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
            sendResponse({ success: false, error: 'No job description found. Please make sure you are on a LinkedIn job page with a description.' });
            return;
          }
          console.log('KISS: Background received job text length:', request.jobText.length);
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
        
        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Background script error:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async apiSummarizeJob(jobText) {
    const apiKey = await this.getApiKey();
    if (!apiKey) {
      throw new Error('API key not configured');
    }

    console.log('KISS: Using API key:', apiKey.substring(0, 10) + '...');
    console.log('KISS: Full API key length:', apiKey.length);
    console.log('KISS: API key format check - starts with gsk_?', apiKey.startsWith('gsk_'));

    // Use Groq API (your key format matches Groq)
    let response;
    let apiUsed = 'Groq';

    try {
      console.log('KISS: Trying Groq API...');
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            {
              role: 'system',
              content: 'You are a job description expert. Create a SIMPLE, CLEAR, and EASY-TO-READ summary. Use:\n\n• BULLET POINTS for key information\n• SHORT sentences (under 15 words each)\n• PLAIN LANGUAGE (no jargon)\n• FOCUS on: What you\'ll do, What you need, What they offer\n\nKeep it UNDER 100 WORDS total. Make it scannable in 10 seconds.'
            },
            {
              role: 'user',
              content: `Summarize this job description for quick understanding:\n\n${jobText}`
            }
          ],
          max_tokens: 300,
          temperature: 0.2
        })
      });
      
      console.log('KISS: Groq response status:', response.status);
      if (response.ok) {
        console.log('KISS: Groq API worked!');
      }
    } catch (error) {
      console.log('KISS: Groq failed with error:', error.message);
      throw new Error(`Groq API error: ${error.message}`);
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.log('KISS: Groq API error response:', errorText);
      
      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else if (response.status === 401) {
        throw new Error('Invalid Groq API key. Please check your settings.');
      } else {
        throw new Error(`Groq API request failed: ${response.status} ${response.statusText}`);
      }
    }

    const data = await response.json();
    console.log('KISS: Groq API response data structure:', Object.keys(data));
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid Groq API response format');
    }
    
    let summary = data.choices[0].message.content.trim();
    
    // Clean up the summary - remove all asterisks and extra spaces
    console.log('KISS: Raw summary before cleaning:', summary);
    summary = summary.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
    
    // Add spacing between sections for better readability
    summary = summary.replace(/(\.)([A-Z])/g, '$1\n\n$2'); // Add space after sentences before capital letters
    summary = summary.replace(/(\.)/g, '.\n'); // Add line breaks after periods
    
    console.log('KISS: Cleaned summary:', summary);
    return summary;
  }

  async getApiKey() {
    // Try to get from storage first
    const result = await chrome.storage.sync.get(['apiKey']);
    if (result.apiKey) {
      return result.apiKey;
    }

    // No fallback - user must provide API key
    return null;
  }

  async storeApiKey(apiKey) {
    await chrome.storage.sync.set({ apiKey });
  }

  async onInstall() {
    // Set default settings (no API key)
    await chrome.storage.sync.set({
      autoSummarize: false,
      summaryLength: 'medium'
    });

    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('welcome.html')
    });
  }
}

// Initialize the background service
new BackgroundService();
