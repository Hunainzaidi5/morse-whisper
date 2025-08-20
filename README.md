# 🎵 Morse Whisper Studio

**A modern, interactive Morse code converter and audio player built with React and TypeScript.**

*Created by Syed Hunain Ali*

---

## ✨ Features

- **🔄 Bidirectional Conversion**: Convert text to Morse code and vice versa
- **🎵 Audio Playback**: Listen to Morse code with authentic beep sounds
- **🎨 Modern UI**: Beautiful, responsive interface built with Tailwind CSS
- **🌙 Dark Mode**: Elegant dark theme for comfortable usage
- **📱 Mobile Friendly**: Fully responsive design that works on all devices
- **⚡ Fast Performance**: Built with Vite for lightning-fast development and builds
- **🔧 TypeScript**: Full type safety and excellent developer experience

## 🚀 Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd morse-whisper-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:8080` to see the application

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **State Management**: React Query (TanStack Query)
- **Notifications**: Sonner + Radix Toast
- **Audio**: Web Audio API

## 📁 Project Structure

```
morse-whisper-studio/
├── src/
│   ├── components/
│   │   ├── ui/           # Reusable UI components
│   │   └── MorseConverter.tsx
│   ├── pages/
│   │   └── Index.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
├── tailwind.config.ts
├── postcss.config.js
├── vite.config.ts
└── package.json
```

## 🎯 Usage

1. **Text to Morse**: Enter any text in the input field and see it converted to Morse code
2. **Morse to Text**: Enter Morse code (using dots, dashes, and spaces) to convert back to text
3. **Audio Playback**: Click the play button to hear the Morse code as audio beeps
4. **Copy Results**: Easily copy the converted text or Morse code to your clipboard

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Quality

This project uses:
- **ESLint** for code linting
- **TypeScript** for type checking
- **Prettier** for code formatting (recommended)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Syed Hunain Ali**

---

*Built with ❤️ using React, TypeScript, and modern web technologies.*
