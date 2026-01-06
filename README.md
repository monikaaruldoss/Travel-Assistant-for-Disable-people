# Travel Assistant for Disabled People

![Expo](https://img.shields.io/badge/Expo-50.0-blue?logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.73-61DAFB?logo=react)
![Platforms](https://img.shields.io/badge/Platforms-iOS%20%7C%20Android%20%7C%20Web-informational)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)

An inclusive, voice-first packing assistant built with Expo/React Native. It generates personalized packing lists by disability profile and trip details, supports hands-free voice commands, and includes strong accessibility features (screen reader guidance, haptics, clear visuals).

## ✨ Highlights

### 🎤 Advanced Voice Commands
- **20+ Voice Patterns**: "Pack passport", "Show medical items", "Find charger", etc.
- **Natural Language Processing**: Understands multiple ways to say the same thing
- **Intelligent Item Matching**: "Confirm port" finds "Passport" (fuzzy matching)
- **Category Recognition**: 25+ keywords for 8 item categories
- **Batch Operations**: "Pack all in medical" marks entire category
- **Search & Find**: "Find my phone charger" with location info
- **Status Queries**: "How many items packed", "What do I still need"

### 🎨 Modern UI
- **Gradient Backgrounds**: Purple gradient with starfield animation
- **Advanced Shadows**: Proper elevation system with 3 shadow levels
- **Smooth Animations**: Twinkling stars and shooting stars background
- **Color Coding**: Status indicators (green=packed, red=unpacked)
- **Responsive Layouts**: Cards, modals, and sections with modern styling
- **Typography Hierarchy**: Clear font sizes and weights for readability

### ♿ Accessibility
- **Visual Impairment**: Complete voice guidance, audio announcements
- **Hearing Impairment**: Visual feedback, camera-based confirmation, text-only mode
- **Motor Impairment**: Hands-free voice control, batch operations
- **Cognitive Disability**: Simple commands, clear feedback, confirmations

## 🎯 Core Features

### 1) 🔐 Authentication
- User ID and password login
- Guest login option
- Demo accounts available
- Emergency family contact setup
- Camera permission configuration
- Language selection (6 languages)

### 2) 🎤 Voice Command System
**Display Commands:**
- "Show my packing list" / "Read items"
- "Show medical items" / "Display clothing category"
- "How many items" / "What's remaining"

**Action Commands:**
- "Confirm passport" / "Pack medication"
- "Remove water bottle" / "Uncheck items"
- "Find charger" / "Locate wallet"
- "Pack all in electronics" / "Confirm everything"

**Navigation Commands:**
- "Open settings" / "Customize"
- "Help" / "Show commands"
- "Logout" / "Exit"

### 3) ⚙️ Customization Settings
- Communication style (Voice/Text/Both)
- Accessibility features (voice, haptic, visual)
- Display settings (font, contrast)
- Camera toggle
- Language selection
- Voice rate/pitch control

### 4) 📋 Intelligent Packing Lists
- **8 Categories**:
  - Essential Documents
  - Medical & Health
  - Clothing & Accessories
  - Electronics & Chargers
  - Toiletries & Personal Care
  - Food & Beverages
  - Mobility/Visual/Hearing Aids
  - Other Essentials
- **40+ Default Items**: Based on disability profile
- **Custom Items**: Add your own items with voice
- **Status Tracking**: Mark items as packed
- **Visual Confirmation**: Camera-based or text input

### 5) 🆘 Emergency Features
- Emergency contacts (name + phone)
- Quick-call buttons (112/102/100)
- Family contact information
- One-touch emergency access

## 📚 Documentation

### For Users
- **VOICE_COMMANDS.md**: Complete guide to all voice commands
  - 20+ command patterns explained
  - Example conversations
  - Troubleshooting guide
  - Best practices

### For Developers
- **VOICE_DEVELOPER_GUIDE.md**: Technical implementation guide
  - NLP method reference
  - Command processing flow
  - Adding new commands
  - Performance optimization
  - Testing strategies

### For Product Teams
- **ENHANCEMENTS.md**: Feature overview and specifications
  - UI improvements detailed
  - Voice system architecture
  - Design system
  - Accessibility features
  - Browser compatibility

- **IMPLEMENTATION_SUMMARY.md**: Delivery summary
  - Objectives completed
  - Statistics and metrics
  - Testing coverage
  - Deployment readiness

## 📱 Platform Support

- **iOS** (iPhone & iPad)
- **Android** (Phone & Tablet)
- **Web** (Browser - Chrome, Firefox, Safari, Edge)

## 🛠 Installation & Setup

- **Personalized Packing Lists**: Custom recommendations based on disability profile and trip details
- **Visual Confirmer**: AI-powered item confirmation using camera (simulated)
- **Haptic Feedback**: Device vibration patterns for confirmations and alerts
- **Voice Guidance**: Screen reader support (VoiceOver/TalkBack)
- **Accessibility First**: Full accessibility features built-in
- **Real-time Updates**: Items update instantly when marked as packed

### Prerequisites

Before running this app, you need to install:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Or install via Homebrew: `brew install node`

2. **Expo Go App** (for testing on physical device)
   - iOS: Download from App Store
   - Android: Download from Google Play Store

### Quick Start

Option 1: Automated Setup (Recommended)

```bash
cd "/Users/monika_aruldoss/Downloads/DT Project"
./setup.sh
```

This will check prerequisites and install all dependencies automatically.

Option 2: Manual Setup

```bash
# Navigate to project directory
cd "/Users/monika_aruldoss/Downloads/DT Project"

# Install dependencies
npm install

# Start the development server
npm start
```

## 🚀 Running the App

### On Physical Device (Easiest)

1. Install **Expo Go** app on your phone
2. Run: `npm start`
3. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app
4. The app will load on your device!

### On iOS Simulator (macOS)

```bash
npm run ios
```

**Requirements:**
- Xcode installed from Mac App Store
- iOS Simulator configured

### On Android Emulator

```bash
npm run android
```

**Requirements:**
- Android Studio installed
- Android Virtual Device (AVD) configured

### In Web Browser

```bash
npm run web
```

Opens automatically in your default browser. Best for quick testing!

## 🧭 How to Use

1. **View Your Packing List**: App loads with 5 personalized items
2. **Confirm Items**: Tap "Confirm Item" to verify packing
3. **Modal Input**: Enter the item name (pre-filled for testing)
4. **Tap Confirm**: Item turns green with ✅ when packed
5. **Feel Vibration**: Device vibrates on success/error
6. **Accessibility**: Enable VoiceOver/TalkBack for voice guidance

## 🗂 Project Structure

```
DT Project/
├── App.js                 # Main app entry point
├── PackingScreen.jsx      # Main packing list screen (mobile)
├── app_logic.py          # Python backend logic
├── index.html            # Web version
├── app.js                # Web version (backup)
├── styles.css            # Web version styles
├── package.json          # Dependencies
├── app.json             # Expo configuration
├── babel.config.js      # Babel transpiler
├── setup.sh             # Automated setup script
└── assets/              # Images and icons
```

## 🐍 Test the Python Logic

You can test the Python backend independently:

```bash
python3 app_logic.py
```

To interact with the backend functions:

```python
python3
>>> from app_logic import generate_personalized_list, mock_ai_recognition
>>> list_items = generate_personalized_list("927624BAD059")
>>> print(list_items)
>>> result = mock_ai_recognition("Passport/ID", "Passport/ID")
>>> print(result)
```

## ℹ️ Tips

1. **View Your Packing List**: The app loads a personalized list based on your profile
2. **Confirm Items**: Tap "Confirm Item" to simulate camera-based verification
3. **Haptic Feedback**: Feel vibrations for confirmations and errors
4. **Accessibility**: Enable VoiceOver/TalkBack for voice guidance

## 🧰 Troubleshooting

### "command not found: npm"
- Install Node.js following Step 1 above

### "Module not found" errors
- Run `npm install` to install all dependencies

### Expo won't start
- Clear the cache: `npx expo start -c`

## 🛣 Roadmap

- Add real camera integration using `expo-camera`
- Implement Flask/FastAPI backend for Python functions
- Add Text-to-Speech using `react-native-tts`
- Integrate with real database (PostgreSQL/MongoDB)
- Deploy to App Store and Google Play

## 📎 Support

For issues or questions:
- Expo Docs: https://docs.expo.dev/
- React Native Docs: https://reactnative.dev/

---

## 📸 Screenshots

Add screenshots or a short GIF here to showcase the UI. Example:

![App preview](assets/favicon.png)

---

## 🏷 Recommended Repo Metadata

Set these in the GitHub repo “About” panel to improve discovery:
- Description: Accessible travel packing assistant with voice commands (Expo/React Native)
- Topics: `react-native`, `expo`, `accessibility`, `a11y`, `voice-assistant`, `nlp`, `packing-list`, `travel`, `assistive-technology`
- Website: If you publish a demo or docs site, set it here.

If you prefer CLI:

```bash
# Install GitHub CLI first: brew install gh && gh auth login
gh repo edit --description "Accessible travel packing assistant with voice commands (Expo/React Native)"
gh repo edit --add-topic react-native --add-topic expo --add-topic accessibility --add-topic a11y \
  --add-topic voice-assistant --add-topic nlp --add-topic packing-list --add-topic travel --add-topic assistive-technology
```

## ⭐ Pin on Your Profile

Go to your GitHub profile → Customize your pins → select "Travel-Assistant-for-Disable-people" → Save.
