# Gesture Particles 3D

A real-time interactive 3D particle system controlled by hand gestures, featuring AI-generated themes powered by Google Gemini.

## Features

- **Real-time Hand Tracking**: Uses MediaPipe to detect hand positions and gestures directly in the browser.
  - **Position**: Particles react to the position of your hand.
  - **Open/Close**: Opening your hand expands the system; closing/tensing your hand contracts it or creates tension.
  - **Pinch**: Used for scaling interactions.
- **Generative AI Themes**: Describe a mood or scene (e.g., "A chaotic storm in a neon city") and the Google Gemini API generates a unique particle configuration including physics, shapes, and colors.
- **3D Visualization**: High-performance particle rendering using React Three Fiber and Three.js.
- **Dynamic Templates**: Switch between pre-built modes like Hearts, Flowers, Saturn rings, and Fireworks.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **3D Graphics**: Three.js, @react-three/fiber, @react-three/drei
- **Computer Vision**: @mediapipe/tasks-vision
- **AI**: @google/genai (Gemini 2.5 Flash)
- **Build Tool**: Vite

## Usage

1. **Allow Camera Access**: The application requires camera access to track your hand movements.
2. **Interact**:
   - Move your hand to push or pull particles.
   - Open your hand wide to expand the particle field.
   - Close your hand into a fist to increase tension or freeze particles.
3. **AI Generation**:
   - Click the "Magic AI" button.
   - Type a description of a visual effect or mood.
   - Watch the particle system transform to match your prompt.

## Setup

This project requires a Google Gemini API key for the AI generation features.

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your API Key:
   Ensure `process.env.API_KEY` is available in your environment variables.

3. Run the development server:
   ```bash
   npm run dev
   ```

## License

MIT
