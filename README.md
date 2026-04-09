# Learnify - Mini LMS Mobile Application

Learnify is a production-grade Mini LMS Mobile Application built using React Native Expo, focusing on modern best practices, scalable architecture, and a security-first mindset.

## 🧱 Tech Stack
- **Framework**: React Native Expo (SDK 54)
- **Language**: TypeScript (Strict Mode)
- **Navigation**: Expo Router (File-based routing)
- **Styling**: NativeWind (TailwindCSS)
- **State Management**: Zustand
- **Storage**: Expo SecureStore (Tokens), AsyncStorage (App Data)
- **Form Handling**: React Hook Form with Zod validation
- **List Rendering**: LegendList for optimized scrolling performance
- **Network calls**: Axios with interceptors

## 🚀 Setup Instructions

1. **Clone the repository** (if applicable)
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the application**:
   ```bash
   # For iOS Simulator (requires macOS and Xcode)
   npm run ios
   
   # For Android Emulator (requires Android Studio)
   npm run android
   ```

## 📁 Architecture Decisions

The project utilizes a **feature-based modular architecture**, structured as follows:
- `src/app/`: File-based routing implementation using Expo Router.
- `src/features/`: Isolated modules containing feature-specific logic (e.g., `auth/`, `courses/`).
- `src/components/`: Reusable, generic UI components.
- `src/hooks/`: Custom React hooks decoupled from specific components.
- `src/services/`: Integrations with external elements (e.g., Axios API Client, SecureStorage, Notifications).
- `src/store/`: Global state management with Zustand slices.

*Why feature-based?*
Feature-based directories encapsulate all code (UI, API calls, hooks) relevant to a single feature, reducing cognitive overload and preventing the traditional `components`, `hooks`, `views` directories from bloating as the project scales.

## ⚖️ Trade-offs

- **Zustand over Redux Toolkit**: Zustand provides a lightweight and boilerplate-free approach to state management compared to Redux Toolkit. Given the scope of a Mini LMS, Zustand sufficiently handles global state without introducing unnecessary abstractions.
- **Expo Managed Workflow over Bare React Native**: Using Expo significantly accelerates development by out-of-the-box handling of native modules (SecureStore, Notifications, etc.) and navigation. The trade-off is less direct control over native code without utilizing plugins.
- **NativeWind over StyleSheet**: NativeWind (Tailwind CSS for React Native) speeds up styling and ensures design consistency. While there's a slight runtime parsing overhead, the DX and visual cohesion are worth it compared to traditional StyleSheet usage.

## 🔒 Environment Variables

Currently, standard configurations (like the `API_BASE_URL`) are stored within `src/services/api/client.ts`. For production, these should be moved to an `.env` file to prevent exposing sensitive keys.

Example `.env` (Currently not enforced):
```env
EXPO_PUBLIC_API_URL=https://api.freeapi.app/api/v1
```

## ✨ Features Implemented
- **Authentication**: JWT Login & Register flow through `freeapi.app`, Secure Storage of tokens, Axios instance token interception. Form validation with Zod.
- **Course Catalog**: Pull-to-refresh, Search with debounce, `LegendList` for smooth scrolling. Offline mode with AsyncStorage data caching.
- **WebView Integration**: Seamless integration between React Native and local HTML content via `postMessage`.
- **Local Bookmarking**: App-wide bookmark state synced with offline storage.
- **Notifications**: Device notification scheduling for inactivity and reaching bookmark milestones.
# learnify
# learnify
# learnify
