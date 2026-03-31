# Google Gemini API Setup Guide

## Changes Made

1. **API Provider Changed**: Anthropic Claude → Google Gemini 1.5 Flash
2. **Pricing Updated**:
   - **India**: Pro ₹449/mo, Business ₹899/mo
   - **Other Countries**: Pro $9.99/mo, Business $25/mo
3. **Pricing Auto-Detection**: Uses localStorage to detect user country

## Where to Add Your Google Gemini API Key

### Location: `/vercel/share/v0-project/public/humanizer.html`

**Find line 1375** (in the humanizer.html file):

```javascript
const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_GEMINI_API_KEY', {
```

**Replace `YOUR_GEMINI_API_KEY` with your actual Google Gemini API key**

Example:
```javascript
const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyD_1234567890_your_actual_key_here', {
```

## How to Get Your Google Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click "Create API Key"
3. Select or create a Google Cloud project
4. Copy your API key
5. Paste it in the code at line 1375 as shown above

## Pricing Logic

The app automatically detects user location and displays appropriate pricing:
- **Default (if no location detected)**: India pricing (₹449 / ₹899)
- **To set country manually**: Edit line 1496 in humanizer.html:

```javascript
const userCountry = localStorage.getItem('userCountry') || 'IN'; // Change 'IN' to other country codes
```

Country codes:
- `IN` = India (₹)
- `US` = United States ($)
- Any other = International pricing ($)

## Testing

1. Open `/humanizer.html` in your browser
2. Add your API key at line 1375
3. Try humanizing some text - it should now work with Gemini API
4. Pricing should display based on your location

## API Response Format

The Google Gemini API returns responses in this format:
```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "text": "Your humanized text here"
          }
        ]
      }
    }
  ]
}
```

This has been correctly configured in the code at line 1407.
