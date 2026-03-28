# KISS - Job Description Summarizer

A Chrome extension that uses AI to summarize job descriptions on LinkedIn, helping you quickly evaluate opportunities without reading lengthy posts.

## Features

- 🚀 **One-click summarization** - Get instant AI summaries of any LinkedIn job posting
- 🎛️ **Customizable summary length** - Choose between short, medium, or long summaries
- 🔒 **Secure API key storage** - Your Groq API key is stored securely in Chrome
- 📊 **Summary history** - Track all your generated summaries
- 🎨 **Clean UI** - Modern, intuitive interface that integrates seamlessly with LinkedIn
- 🌙 **Dark mode support** - Works with LinkedIn's dark theme
- ♿ **Accessibility** - Full keyboard navigation and screen reader support

## Installation

### Method 1: Developer Mode (Recommended for Testing)

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `KISS` folder
5. The extension will appear in your Chrome toolbar

### Method 2: Chrome Web Store (Coming Soon)

*Will be available on the Chrome Web Store once published*

## Setup

1. **Install the extension** using one of the methods above
2. **Click the KISS icon** in your Chrome toolbar
3. **Enter your Groq API key** in the settings
4. **Navigate to LinkedIn Jobs** and start summarizing!

## Usage

### On Job Search Results
- Look for blue "Summarize" buttons on job cards
- Click to get a quick overview without leaving the search page

### On Job Description Pages
- Find the "Summarize" button near the job description
- Click to generate a comprehensive summary

### Extension Popup
- Click the KISS icon in your toolbar to:
  - Configure settings
  - View summary history
  - Manage your API key
  - Summarize the current job page

## Configuration

### API Key
The extension requires a Groq API key for summarization:

1. Getting your API key from [Groq Console](https://console.groq.com)
2. Entering it in the extension settings
3. Storing it securely (the extension uses Chrome's encrypted storage)

### Summary Length
- **Short**: ~50 words - Quick overview
- **Medium**: ~150 words - Balanced summary (default)
- **Long**: ~300 words - Detailed summary

### Auto-summarize
Enable this option to automatically summarize jobs when you visit their pages.

## File Structure

```
KISS/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── welcome.html          # Welcome page for new users
├── README.md            # This file
├── css/
│   ├── popup.css        # Popup styles
│   └── content.css      # Content script styles
├── js/
│   ├── background.js    # Service worker for API calls
│   ├── content.js       # LinkedIn integration
│   └── popup.js         # Popup functionality
├── env/
│   └── config.js        # Configuration (API key)
└── images/
    └── (icon files)     # Extension icons
```

## Security Notes

⚠️ **Important**: The API key is included for convenience, but for production use:
- Consider using a backend service to proxy API calls
- Never share your API key with others
- Monitor your API usage through OpenAI's dashboard
- Use environment variables in production deployments

## Development

### Building the Extension
The extension is built with vanilla JavaScript and CSS - no build tools required!

### Testing
1. Load the extension in developer mode
2. Navigate to `linkedin.com/jobs`
3. Test the summarization functionality
4. Check the browser console for any errors

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Troubleshooting

### Common Issues

**Extension not working on LinkedIn**
- Ensure you're on `linkedin.com/jobs/*` pages
- Refresh the page after installing
- Check that the extension is enabled in `chrome://extensions/`

**Summarization failing**
- Verify your API key is valid and has credits
- Check your internet connection
- Look for error messages in the browser console

**Buttons not appearing**
- Make sure you're on a LinkedIn jobs page
- Try refreshing the page
- Check if other extensions are interfering

**API key issues**
- Ensure the key is entered correctly
- Check if you have sufficient OpenAI credits
- Verify the key has the correct permissions

## Privacy

- The extension only accesses LinkedIn job pages
- Job descriptions are sent to OpenAI's API for summarization
- No personal data is stored or transmitted
- API keys are stored locally in Chrome's encrypted storage

## Support

For issues, questions, or feature requests:
1. Check the troubleshooting section above
2. Create an issue in the GitHub repository
3. Email: support@kiss-extension.com

## License

MIT License - see LICENSE file for details

## Changelog

### v1.0.0
- Initial release
- Basic summarization functionality
- LinkedIn integration
- Settings and configuration
- Summary history

---

Made with ❤️ for job seekers everywhere
