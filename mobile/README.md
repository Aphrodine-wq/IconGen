# IconGen Mobile (Expo)

This is the iOS/Android mobile app for IconGen, built with Expo and React Native.

## Setup

1. Install dependencies:
```bash
cd mobile
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on iOS:
```bash
npm run ios
```

4. Run on Android:
```bash
npm run android
```

## Features

- Clean, minimal UI design with solid colors (no gradients)
- iOS-style design tokens and components
- NativeWind (Tailwind CSS for React Native)
- Expo Router for navigation
- TypeScript support
- Dark mode support

## Project Structure

```
mobile/
├── app/                  # Expo Router pages
│   ├── _layout.tsx      # Root layout
│   ├── index.tsx        # Home screen
│   └── generate.tsx     # Icon generation screen
├── components/          # Reusable components
├── assets/             # Images and fonts
├── app.json            # Expo configuration
├── package.json        # Dependencies
└── tsconfig.json       # TypeScript config
```

## Design System

The mobile app uses the same clean design tokens as the desktop app:
- Primary: iOS System Blue (#007AFF)
- Clean, flat design with solid colors
- No gradients, no complex animations
- Minimal shadows
- Simple, readable typography

## Testing on iOS

To test on a physical iOS device:
1. Install Expo Go from the App Store
2. Scan the QR code from `npm start`

To test on iOS Simulator:
1. Install Xcode
2. Run `npm run ios`

## Building for Production

```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```
