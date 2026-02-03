
# MiyahMap Mobile App (Conceptual React Native Project)

This project provides a conceptual foundation for the MiyahMap mobile application, targeting smartphone users like Hassan, with a strong emphasis on offline functionality, low-power usage, and a user-friendly interface for critical information delivery in war-torn cities.

**IMPORTANT NOTE:** This is a **conceptual implementation** designed to illustrate the project structure, basic UI, and data flow. It **does NOT fully implement** the advanced features described in the original brief, such as:
*   **Bluetooth LE Mesh Networking:** This requires complex native module development and a sophisticated peer-to-peer data synchronization protocol.
*   **Robust Offline Data Persistence:** While basic caching is implied, a full offline database (e.g., SQLite, Realm) with conflict resolution and sync logic is not implemented.
*   **On-device Voice Recognition for Sudanese Dialects:** This is a specialized AI/ML component and would require integration with platform-specific APIs or dedicated SDKs.
*   **Optimized Data Compression (<50KB/neighborhood):** This would involve specific data serialization and compression techniques.

These advanced features are highlighted as areas for future, in-depth development requiring native module programming and specialized libraries beyond typical React Native components.

## Technologies Used (Conceptual)

*   **React Native:** For cross-platform mobile development (iOS & Android).
*   **TypeScript:** For type safety.
*   **React Navigation:** For app navigation.
*   **AsyncStorage:** For basic local data persistence (placeholder for robust offline DB).
*   **Mock API Services:** Simulating backend interactions.

## Project Structure

```
mobile-app/
├── android/                  # Native Android project files
├── ios/                      # Native iOS project files
├── src/
│   ├── components/           # Reusable UI components
│   ├── navigation/           # React Navigation setup
│   ├── screens/              # Main application screens/pages
│   ├── services/             # API calls, Bluetooth/Offline (conceptual)
│   ├── assets/               # Images, fonts, etc.
│   ├── types.ts              # Shared TypeScript types
│   └── constants.ts          # Application-wide constants
├── App.tsx                   # Main React Native application component
├── index.js                  # Entry point for React Native
├── package.json              # Project dependencies and scripts
└── tsconfig.json             # TypeScript configuration
```

## Setup and Running (Conceptual)

To run a typical React Native project (this conceptual one included), you would generally follow these steps:

1.  **Install Node.js and npm/yarn:** Ensure you have them installed on your machine.
2.  **Install React Native CLI:**
    ```bash
    npm install -g react-native-cli
    # or
    yarn global add react-native-cli
    ```
3.  **Install Project Dependencies:** Navigate into the `mobile-app` directory and install.
    ```bash
    cd mobile-app
    npm install
    # or
    yarn install
    ```
4.  **Set up Development Environment:** Follow the official React Native setup guide for your target OS (Android Studio for Android, Xcode for iOS). This involves installing JDK, Android SDK, XCode, etc.
    *   [React Native Official Setup Guide](https://reactnative.dev/docs/environment-setup)
5.  **Run on Android/iOS Emulator or Device:**
    *   **Android:** Start an Android emulator or connect a physical device.
        ```bash
        npx react-native run-android
        ```
    *   **iOS (macOS only):** Start an iOS simulator or connect a physical device.
        ```bash
        npx react-native run-ios
        ```

## Key Considerations for Full Implementation

*   **Offline Data Management:** Implement a robust local database (e.g., SQLite with WatermelonDB or Realm) and a custom synchronization layer to handle data updates and conflicts when connectivity is re-established or via Bluetooth.
*   **Bluetooth LE Mesh:** Research and integrate native Bluetooth LE modules (e.g., `react-native-ble-plx` and potentially custom native bridging) to establish a mesh network for device-to-device data exchange. This is a highly complex feature.
*   **Voice-Driven UI:** Integrate on-device speech-to-text (for input) and text-to-speech (for output) capabilities, potentially utilizing cloud APIs for specific dialects when network is available, and highly optimized local models for offline.
*   **Low-Power Design:** Minimize background processes, optimize data transfer sizes, and efficiently manage device resources.
*   **Multilingual Support:** Implement `i18n` (internationalization) for all UI text, allowing dynamic switching between Arabic, English, Fur, Beja, and Nubian languages.
*   **Security:** Ensure anonymous reporting, location abstraction, and secure data handling both locally and during transmission.

This conceptual project serves as a starting point for discussion and planning, but a production-ready MiyahMap mobile app would require dedicated native mobile development expertise for its advanced offline and connectivity features.
