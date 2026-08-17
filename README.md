# <div align="center">📍 GEOLOCO 🗺️✨</div>

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-14.2-CCFF00?style=for-the-badge&logo=nextdotjs&logoColor=111111)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-FFB2E6?style=for-the-badge&logo=tailwindcss&logoColor=111111)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-18.3-00E5FF?style=for-the-badge&logo=react&logoColor=111111)](https://react.dev/)
[![Google Maps](https://img.shields.io/badge/Google%20Maps-API-FFE600?style=for-the-badge&logo=googlemaps&logoColor=111111)](https://developers.google.com/maps)
[![Framer Motion](https://img.shields.io/badge/Framer%20Motion-11.1-B877FF?style=for-the-badge&logo=framer&logoColor=111111)](https://www.framer.com/motion/)

</div>

<div align="center">
  <h3>✨ Drop into your own neighborhood and explore! ✨</h3>
  <p>A hyper-local, GeoGuessr-style mini-game built with a vibrant Y2K / Neo-Pop design system.</p>
</div>

---

## 🎨 Visual System & Neo-Pop Aesthetic

GeoLoco's UI strictly adheres to a playful, high-contrast **"Soft Y2K / Neo-Pop"** design system:

*   **Color Palette**:
    *   **Warm Cream** (`#FDFBF7`) — Background base.
    *   **Acid/Lime Green** (`#CCFF00`) — Primary actions & success badges.
    *   **Bubblegum Pink** (`#FFB2E6`) — Secondary layout widgets & grid lines.
    *   **Cyber Cyan** (`#00E5FF`) — Accent trims & split-screen highlights.
    *   **Deep Black** (`#111111`) — High-contrast outlines & heavy offset drop shadows.
*   **Typography**: Stylish Display Font (**Syne** / **Clash Display**) for massive headers and a clean rounded sans-serif (**Nunito**) for UI text.
*   **Structural Accents**:
    *   Solid pill shapes (`rounded-full`) with thick 3px black borders.
    *   Sharp, solid black offset drop shadows (`shadow-[4px_4px_0px_#111111]`).
    *   Retro **Pink Grid** backdrop representing old-school coordinate maps.
    *   Floating **Starburst** icons (✨) that rotate dynamically.

---

## 🕹️ Core Game Features

-   **HTML5 Geolocation**: Prompts the user for location access and automatically locks the gameplay radius to a **2-5km neighborhood circle** around them.
-   **Street View Validator**: An automated algorithm scans candidate points inside a 3km circle using Google's `StreetViewService` to guarantee 5 valid, outdoor panoramas before starting.
-   **Cheating-Resistant HUD**: Default Street View controls, UI buttons, road names, and address banners are stripped out to keep players focused on visual navigation clues.
-   **Multi-Layout Interactive Guessing Map**: 
    -   **Tiny Corner Mode** for a compact view.
    -   **Big Mode** for a larger preview area for placing precise pins.
    -   **Split Screen Mode** that divides the viewport 50/50 between the 360° panorama and the interactive map.
-   **Animated Summary Polyline**: Draws a thick Y2K offset line connecting your guess with the target spot after each round.
-   **Performance Scorecard**: Awards up to 25,000 pts with local ranks like **"Neighborhood Legend"**, **"Street Scout"**, or **"Lost Tourist"** complete with a custom confetti explosion.

---

## ⚙️ Google Cloud Platform APIs Required

To load maps and panoramas properly, you need a Google Maps API Key with the following APIs enabled in your console:

1.  **Maps JavaScript API** (for rendering the interactive 2D map widget)
2.  **Street View Static / Service API** (for fetching and rendering the 360° street images)
3.  **Geometry Library** (used for `computeDistanceBetween` calculations)

### ⚠️ Troubleshooting Gray Maps & Dev Watermarks
If you do not have a valid Google Maps API Key, you will observe the following:
*   **Grey Map Widget**: The guess map displays dark grey with a *"Failed to load map"* overlay.
*   **Inverted/Development Watermarks**: The 360° panorama might show watermarks or load black/grey indicating *"For development purposes only"*.
*   **Resolution**: Set up a billing account on the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/overview), generate an API Key, and enable the three APIs listed above.

---

## 🚀 Quick Setup & Installation

### 1. Clone & Set Up Environment
```bash
git clone https://github.com/Rushiiii505/GeoLoco.git
cd GeoLoco
```

Create a `.env.local` file in the root directory:
```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyYourKeyHere
```

*Note: You can also enter your key directly inside the app using the **API Config** modal in the header.*

### 2. Install & Run
```bash
# Install packages
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to play! Currently without api it will be inverted 

---

## 📍 Pune Demo Fallbacks & Presets

If Geolocation permissions are denied or you are testing offline, the app defaults to Pune coordinates with selectable neighborhood presets:
1.  **MIT-WPU / Kothrud**: Leafy university lanes and cafes.
2.  **Parvati / Sarasbaug**: Historic temple hill and bustling local parks.
3.  **Katraj / Bibwewadi**: Scenic lake roads and bypass junctions.
4.  **FC Road / Deccan**: Iconic avenues and student hotspots.

---

## 📝 License
This project is open-source and licensed under the [MIT License](LICENSE).
