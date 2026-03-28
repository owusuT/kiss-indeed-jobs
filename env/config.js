// Configuration file - API Key must be provided by user
// Groq API configuration
const CONFIG = {
  API_URL: "https://api.groq.com/openai/v1/chat/completions",
  MODEL: "llama-3.1-8b-instant"
};

// For development, users must provide their own API key
// This file is now just for configuration structure
console.log("KISS Extension: Please configure your Groq API key in the extension popup");
