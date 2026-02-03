<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1k3-swmftOksZjUjubPtHcpjbkKnjdtbX

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

   ---------------------------
Languages Used
Frontend (Web): Developed using TypeScript and the React framework, with styling provided by Tailwind CSS. The application runs in a standard web browser.
Frontend (Mobile): Developed using TypeScript and the React Native framework, targeting both iOS and Android platforms.
API Integration: Leverages the Google Gemini API via its TypeScript/JavaScript SDK (@google/genai).
What the App is About
Core Purpose: To bridge information gaps regarding essential services (water and power) in areas with compromised infrastructure and unreliable communication. It aims to facilitate rapid response, resource allocation, and informed decision-making for NGOs and local populations.
Web Dashboard (for NGO Workers):
Dashboard Overview: Provides a centralized view of water and power status across various neighborhoods, highlighting critical alerts and showing detailed information for selected areas. It integrates Google Maps Grounding to display relevant geographical information (e.g., water sources, power infrastructure).
Report Management: Allows NGO workers to view, filter, verify, and dismiss reports submitted from the mobile app, ensuring data accuracy and prioritization.
Broadcast & Logistics: Enables sending urgent SMS broadcasts to specific neighborhoods in multiple local languages. It also includes a conceptual feature for generating printable paper maps for "data couriers" in areas with no digital access.
Audio Summaries: Utilizes Text-to-Speech (TTS) capabilities to convert critical text updates into spoken audio files, which can then be distributed via memory cards or played on feature phones for low-literacy users.
Complaint Reporting: A dedicated form for NGO staff to submit detailed incident reports.
Mobile Application (for Community Members/Data Collectors - Conceptual):
Offline-First Design: Engineered to function reliably even without internet connectivity.
Local Status View: Allows users to view the water and power status of their neighborhood.
Report Issues: Provides an easy way to submit new reports on water scarcity, power outages, infrastructure damage, etc., including optional media (photos/voice notes).
Bluetooth LE Mesh Networking (Conceptual): Designed for peer-to-peer data synchronization between devices in areas without cellular or internet access.
Voice User Interface (Conceptual): Enables hands-free interaction for inputting reports and receiving spoken information, crucial for users with limited literacy or in emergencies.
Multilingual Support: Supports English, Arabic (Sudanese Dialect), Fur, Beja, and Nubian to cater to diverse local populations.
The API and Its Deployment
Primary API: The application extensively uses the Google Gemini API for advanced AI capabilities.
gemini-2.5-flash-preview-tts: Used in the Audio Summary Generator to convert text into spoken audio.
gemini-2.5-flash with googleMaps tool: Used for Maps Grounding on the Dashboard, providing up-to-date geographical context for neighborhoods.
gemini-3-flash-preview: Designated as the general text model, intended for tasks like summarization or understanding complex reports (though not explicitly shown for direct text generation in the current UI features).
API Key Management: The Gemini API key is securely managed via process.env.API_KEY, implying it's injected into the runtime environment and not exposed in the client-side code.
Deployment Strategy:
Web Dashboard: This is a static web application. It would be deployed to a web server (e.g., Nginx, Apache) or a Content Delivery Network (CDN) that serves HTML, CSS, and JavaScript files directly to users' browsers.
Mobile Application: This is a React Native application, compiled into native iOS and Android apps. These apps would be distributed through app stores or side-loaded onto devices.
Backend for MiyahMap's Data (Conceptual): The current application uses mock data (apiService.ts) for neighborhoods, reports, and broadcasts. In a full implementation, a separate backend server would be required to manage this dynamic data, store user reports, and handle real-time updates and broadcasts. This custom backend would need its own deployment infrastructure (e.g., cloud platforms like GCP, AWS, Azure, or on-premise servers). The Gemini API calls are made directly from the client-side, using the provided API key, without routing through a custom MiyahMap backend.
Offline/Bluetooth "Deployment": The mobile app's conceptual Bluetooth mesh networking bypasses traditional server deployment for data synchronization in disconnected environments, relying on peer-to-peer device communication.
