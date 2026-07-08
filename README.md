# TallyPro 📱

TallyPro is a premium, mobile-optimized tally counter web application designed with modern aesthetics and interactive user experiences. It runs entirely in the browser and features a sleek glassmorphic UI, dynamic themes, synthesizer audio feedback, and local persistence.

---

## ✨ Features

- 🎨 **Premium Aesthetics**: Harmonious HSL-based colors, subtle background blob animations, and modern typography (Outfit Font).
- 🌓 **Dynamic Theme System**: Seamless transition between light and space-dark modes.
- 🔊 **Web Audio Synthesizer**: Custom offline chimes (sine/triangle waveforms) for incrementing, decrementing, errors, resets, and hitting target milestones. No external audio files needed!
- 📳 **Visual Haptic Feedback**: Screen flash pulses paired with native device vibration API for tactile response.
- 🎯 **Target Goals**: Set count targets that update a circular progress visualizer and trigger chord celebrations upon completion.
- 📝 **Log Audit History**: An expandable history drawer that captures timestamps, count adjustments, and historical values.
- 💾 **Local Persistence**: Saves count state, step sizing, current targets, active themes, and logs automatically to `localStorage` so you never lose your progress on reload.
- ⚡ **Desktop & Mobile Adaptations**: Displays in an elegant smartphone mockup container on desktop, and collapses into a true borderless fullscreen application on mobile viewports.

---

## 📂 File Structure

```text
mobile-counter-app/
├── index.html   # HTML5 markup, SVG icons, and Google Font loads
├── styles.css   # HSL Variables, Keyframe animations, and Glassmorphism layout
├── app.js       # App state, Web Audio synthesizer, and localStorage handlers
└── README.md    # Documentation file
```

---

## 🚀 How to Run Locally

### 1. Serve the Files
To run the project, serve it using any local HTTP web server. For example:

**Using Python:**
```bash
python -m http.server 8000
```

**Using Node.js:**
```bash
npx serve
```

### 2. View in Browser
Open your browser and navigate to:
👉 **`http://localhost:8000`**

---

## 📲 Run on Mobile (iOS / Android)

1. Make sure your computer and mobile device are on the same Wi-Fi network.
2. Find your computer's local IP address using `ipconfig` (Windows) or `ifconfig` (macOS/Linux).
3. Open your mobile browser and enter:
   `http://<YOUR_COMPUTER_IP>:8000`
4. **Standalone App Mode**: Tap **Share > Add to Home Screen** (iOS Safari) or **Add to Home screen / Install** (Android Chrome) to run it as a borderless fullscreen application.

---

## 🛠️ Built With

- **HTML5** & **CSS3** (Vanilla Flexbox/Grid, Custom Keyframes)
- **Vanilla JavaScript** (ES6+)
- **Web Audio API** (OscillatorNodes & GainNodes)
- **Web Storage API** (`localStorage`)
