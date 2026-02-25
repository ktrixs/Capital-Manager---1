# AlphaBet.ai — Android App

A native Android application for quantitative sports betting capital management, built with **React Native** and **Expo**.

## Features

| Screen | Description |
|--------|-------------|
| **Dashboard** | Live metrics — bankroll, ROI, exposure, win rate, performance by sport |
| **Betting Journal** | Full bet CRUD with analytics view (bankroll chart + pivot tables) |
| **Kelly Calculator** | Optimal position sizing with fractional Kelly and edge analysis |
| **EV Calculator** | Expected value, CLV, and edge quantification |
| **Monte Carlo Sim** | 300-simulation risk analysis with ruin probability |
| **AI Prediction Engine** | Live match analysis via Google Gemini AI |
| **Cycle Betting Engine** | Ladder-based progressive betting (50% growth target) |
| **Capital Allocation** | Multi-asset portfolio management with policy sliders |

## Tech Stack

- **React Native 0.76** + **Expo SDK 52**
- **React Navigation** (Bottom Tabs + Native Stack)
- **AsyncStorage** — persistent local storage
- **react-native-gifted-charts** — bankroll growth charts
- **lucide-react-native** — icon library
- **Google Gemini AI** — live match predictions

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Android Studio (for emulator) or physical Android device

### Installation

```bash
cd android-app
npm install
```

### Environment Setup

Create a `.env.local` file:
```
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

### Running

```bash
# Start development server
npm start

# Run on Android
npm run android
```

### Building APK

Using EAS Build:
```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

This generates a shareable `.apk` file.

## Project Structure

```
android-app/
├── App.tsx                    # Entry point
├── app.json                   # Expo config
├── eas.json                   # Build config
├── src/
│   ├── theme.ts               # Colors, typography, spacing
│   ├── types.ts               # TypeScript interfaces
│   ├── navigation/
│   │   └── AppNavigator.tsx   # Tab + stack navigation
│   ├── screens/               # All 10 screens
│   ├── components/            # Reusable UI components
│   ├── services/
│   │   ├── journalService.ts  # AsyncStorage CRUD
│   │   └── geminiService.ts   # Gemini AI integration
│   └── utils/
│       └── analytics.ts       # Kelly, Monte Carlo, stats
```

## Key Improvements Over Web Version

1. **Native UX** — Proper scrolling, keyboard handling, native modals
2. **Bottom Tab Navigation** — Mobile-optimized navigation pattern
3. **AsyncStorage** — Persistent data across app sessions
4. **Offline-First** — All calculations work without internet (except AI)
5. **Dark Theme** — OLED-optimized dark palette
6. **Haptic-Ready** — Architecture supports adding haptic feedback
7. **Build to APK** — Distribute directly to your device
