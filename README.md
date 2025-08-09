# Consumer Chat Application

A modern, non-glitching chat interface for TNSA AI models with proper markdown rendering and streaming support.

## Features

- ✅ **Non-glitching markdown rendering** with react-markdown
- ✅ **Proper code syntax highlighting** with react-syntax-highlighter
- ✅ **Smooth streaming** with proper error handling
- ✅ **Long content support** with optimized rendering
- ✅ **Thinking process display** for AI responses
- ✅ **Responsive design** with glassmorphism effects
- ✅ **Copy code functionality** with visual feedback
- ✅ **Auto-scroll** during streaming
- ✅ **Error handling** for network issues

## Quick Start

### Prerequisites

1. **Backend Server**: Make sure the TNSA AI backend is running on `http://localhost:8000`
2. **Node.js**: Version 16 or higher

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Or use the batch script:

```bash
# Windows
start_consumer_chat.bat

# This will check if backend is running and start the chat
```

### Manual Start

1. **Start Backend** (if not running):
   ```bash
   cd ../backend
   python main.py
   ```

2. **Start Consumer Chat**:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   - Open: http://localhost:5000
   - The chat interface will be available with full functionality

## Key Improvements

### Markdown Rendering
- **React Markdown**: Proper markdown parsing with GFM support
- **Syntax Highlighting**: Code blocks with language detection
- **Long Content**: Optimized rendering for large responses
- **Tables**: Responsive table rendering with overflow handling

### Performance Optimizations
- **Memoization**: Prevents unnecessary re-renders
- **Virtual Scrolling**: Handles long content efficiently
- **Debounced Updates**: Smooth streaming without lag
- **Error Boundaries**: Graceful error handling

### UI/UX Enhancements
- **Glassmorphism Design**: Modern, clean interface
- **Smooth Animations**: CSS transitions for interactions
- **Auto-scroll**: Keeps latest messages visible
- **Copy Buttons**: Easy code copying with feedback
- **Thinking Indicators**: Shows AI processing time

## Technical Details

### Dependencies
- `react-markdown`: Markdown rendering
- `remark-gfm`: GitHub Flavored Markdown support
- `react-syntax-highlighter`: Code syntax highlighting
- `lucide-react`: Modern icons
- `tailwindcss`: Utility-first CSS

### Architecture
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Context API**: State management
- **Streaming API**: Real-time response handling

### Backend Integration
- **REST API**: `/api/chat` endpoint
- **Server-Sent Events**: Streaming responses
- **Error Handling**: Graceful failure recovery
- **CORS Support**: Cross-origin requests

## Troubleshooting

### Common Issues

1. **Backend Connection Error**:
   - Ensure backend is running on port 8000
   - Check firewall settings
   - Verify API endpoint is accessible

2. **Markdown Not Rendering**:
   - Clear browser cache
   - Check console for errors
   - Verify dependencies are installed

3. **Streaming Issues**:
   - Check network connectivity
   - Verify backend streaming is working
   - Check browser console for errors

### Performance Tips

1. **For Long Responses**:
   - Content is automatically optimized
   - Scroll performance is enhanced
   - Code blocks have max height with scrolling

2. **For Multiple Chats**:
   - Chat history is persisted locally
   - State is managed efficiently
   - Memory usage is optimized

## Development

### File Structure
```
src/
├── app/
│   ├── api/chat/route.ts    # API endpoint
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main page
├── components/
│   ├── ChatInterface.tsx    # Main chat component
│   ├── MessageBubble.tsx   # Message rendering
│   ├── CodeBlock.tsx        # Markdown/code rendering
│   └── ChatInput.tsx        # Input component
└── contexts/
    └── ChatContext.tsx      # State management
```

### Adding Features

1. **New Message Types**: Extend `Message` interface
2. **Custom Markdown**: Add components to `CodeBlock.tsx`
3. **UI Components**: Create in `components/` directory
4. **API Integration**: Modify `api/chat/route.ts`

## License

This project is part of the TNSA AI platform.