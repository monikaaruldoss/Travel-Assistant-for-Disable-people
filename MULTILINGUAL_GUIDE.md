# Multilingual Voice and Environment Configuration Guide

## Overview

The application now includes comprehensive **multilingual support** with language-specific voice settings. Users can change the application's interface language and voice simultaneously based on their preference.

## Supported Languages

The app supports **6 major languages**:

1. **English** (en-US)
   - Voice Code: en-US
   - Voice Settings: Rate 0.9, Pitch 1.0
   
2. **Spanish** (es-ES)
   - Voice Code: es-ES
   - Voice Settings: Rate 0.85, Pitch 1.0
   
3. **French** (fr-FR)
   - Voice Code: fr-FR
   - Voice Settings: Rate 0.85, Pitch 0.95
   
4. **German** (de-DE)
   - Voice Code: de-DE
   - Voice Settings: Rate 0.9, Pitch 1.0
   
5. **Hindi** (hi-IN)
   - Voice Code: hi-IN
   - Voice Settings: Rate 0.8, Pitch 1.1
   
6. **Tamil** (ta-IN)
   - Voice Code: ta-IN
   - Voice Settings: Rate 0.75, Pitch 1.1

## Architecture

### 1. LanguageConfig.js (Core Language System)

This is the central configuration file managing all multilingual features:

```javascript
// Example: Getting text in current language
const t = (key) => languageManager.getText(key);
console.log(t('loginTitle')); // Outputs translated title
```

**Key Classes:**

- **LanguageManager**: Singleton class managing language state and translations
  - `setLanguage(languageName)`: Change language
  - `getLanguage()`: Get current language
  - `getText(key)`: Get translated text
  - `getVoiceSettings()`: Get voice-specific settings
  - `getVoiceCode()`: Get language code for speech synthesis

**Language Configuration Structure:**

```javascript
{
    code: 'en-US',                    // Voice code for synthesis
    name: 'English',                  // Display name
    voiceCode: 'en-US',               // Speech recognition code
    direction: 'ltr',                 // Text direction
    nativeName: 'English',            // Native language name
    translations: {
        // 100+ translated UI strings
        loginTitle: '...',
        enterName: '...',
        // ... etc
    }
}
```

### 2. VoiceAssistant.js (Voice Management)

Enhanced to support multilingual voice:

**New Methods:**

```javascript
// Set language for voice synthesis and recognition
VoiceAssistant.setLanguage(language)

// Get current language
VoiceAssistant.getLanguage()

// Get voice settings (rate, pitch, volume)
VoiceAssistant.getVoiceSettings()
```

**How It Works:**

1. When language is changed, `setLanguage()` updates:
   - Speech Synthesis voice code
   - Speech Recognition language code
   - Voice rate, pitch, and volume settings

2. All subsequent voice synthesis uses the selected language

3. Voice recognition listens for the selected language

**Example Usage:**

```javascript
// Change to Spanish with Spanish voice
VoiceAssistant.setLanguage('Spanish');

// Speak in Spanish with Spanish voice settings
VoiceAssistant.speak('Hola, bienvenido al asistente de viaje');

// Listen for Spanish speech commands
VoiceAssistant.startListening((transcript) => {
    console.log('Recognized:', transcript); // In Spanish
});
```

### 3. App.js (State Management)

The main app component manages language state across all screens:

```javascript
useEffect(() => {
    // When userProfile.language changes:
    // 1. Update VoiceAssistant voice
    // 2. Update UI translations
    VoiceAssistant.setLanguage(userProfile.language);
}, [userProfile.language]);
```

**Language Propagation:**

1. **LoginScreen**: User selects language → Updates state
2. **VoiceAssistant**: Gets language change → Updates voice
3. **All Screens**: Read language from userProfile → Display translated UI
4. **CustomizationScreen**: User changes language → Updates app-wide

### 4. Component Integration

#### LoginScreen.jsx

```javascript
// Language selection with immediate voice feedback
const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
    VoiceAssistant.setLanguage(language);
    VoiceAssistant.speak(`Language changed to ${language}`);
};
```

#### CustomizationScreen.jsx

```javascript
// Translation helper function
const t = (key) => languageManager.getText(key);

// Usage in JSX
<Text style={styles.sectionTitle}>
    {t('customizeAssistant')}  // Gets translated text
</Text>

// Language selection buttons
<OptionButton
    title={lang}
    isSelected={settings.language === lang}
    onPress={() => setSettings({ ...settings, language: lang })}
/>
```

#### PackingScreen.jsx

```javascript
// Import language manager for translations
import { languageManager } from './LanguageConfig';

// Can be extended to use translations throughout
```

## Features

### 1. Voice Settings by Language

Each language has optimized voice settings:

| Language | Rate  | Pitch | Optimized For |
|----------|-------|-------|---------------|
| English  | 0.90  | 1.0   | Clarity      |
| Spanish  | 0.85  | 1.0   | Natural flow |
| French   | 0.85  | 0.95  | Elegance     |
| German   | 0.90  | 1.0   | Precision    |
| Hindi    | 0.80  | 1.1   | Tonality     |
| Tamil    | 0.75  | 1.1   | Phonemes     |

### 2. Complete UI Translation

Over **100 UI strings** translated including:

- **Login Screen**: Title, form labels, buttons
- **Packing Screen**: Headers, categories, status labels
- **Customization**: Settings labels, options, buttons
- **Voice Commands**: Command descriptions and help text
- **Alerts**: Error messages, confirmations
- **Categories**: Medical, Clothing, Electronics, etc.

### 3. Dual Language Switching

Users can change language in two places:

1. **LoginScreen** (Initial Setup)
   - Select language before entering app
   - Sets default for entire session

2. **CustomizationScreen** (Runtime)
   - Change language anytime while using app
   - Immediately updates UI and voice

### 4. Voice Command Recognition

Speech recognition automatically adjusts to selected language:

```javascript
// Recognition uses correct language code
recognition.lang = languageManager.getVoiceCode();
// "en-US" for English
// "es-ES" for Spanish
// etc.
```

## Usage Examples

### Example 1: Login in Spanish

```javascript
1. User taps "Spanish" on LoginScreen
2. App calls: VoiceAssistant.setLanguage('Spanish')
3. Voice changes to Spanish (es-ES)
4. App speaks: "Bienvenido al Asistente de Embalaje"
5. User can now give voice commands in Spanish
```

### Example 2: Change Language During Use

```javascript
1. User opens Customization (logged in English)
2. Selects "French" 
3. App updates: setUserProfile({ ...userProfile, language: 'French' })
4. VoiceAssistant voice changes to French
5. UI updates all text to French
6. Voice commands now listen for French
```

### Example 3: Accessing Translations

```javascript
// In any component
import { languageManager } from './LanguageConfig';

const t = (key) => languageManager.getText(key);

// Get translated text
const title = t('packingList');        // "Packing List" or translated
const status = t('categories.medical'); // Nested translation
```

## Key Implementation Details

### 1. Voice Settings Application

```javascript
// In VoiceAssistant.speak()
utterance.rate = options.rate || this.voiceSettings.rate;
utterance.pitch = options.pitch || this.voiceSettings.pitch;
utterance.volume = options.volume || this.voiceSettings.volume;
utterance.lang = languageManager.getVoiceCode();
```

### 2. Language Persistence

Language is stored in `userProfile.language` and persists across:
- Screen navigation
- User sessions (when saved)
- Voice command interactions

### 3. Fallback Mechanism

If translation key not found:
```javascript
if (!value) {
    console.warn(`Translation key not found: ${key}`);
    return key;  // Returns the key itself as fallback
}
```

## Extending Language Support

To add a new language:

1. **Update LanguageConfig.js**:
   ```javascript
   const LANGUAGE_CONFIGS = {
       'LanguageName': {
           code: 'xx-XX',
           name: 'LanguageName',
           voiceCode: 'xx-XX',
           nativeName: 'Native Name',
           translations: { ... }
       }
   };
   
   const VOICE_SETTINGS = {
       'LanguageName': { code: 'xx-XX', pitch: 1.0, rate: 0.9, volume: 1.0 }
   };
   ```

2. **Add language option to screens**:
   ```javascript
   {['English', 'Spanish', 'NewLanguage'].map(lang => (
       <OptionButton ... />
   ))}
   ```

3. **Translate all UI strings** in the translations object

## Voice Settings Customization

Users can override voice settings per language:

```javascript
// Option 1: In LanguageConfig.js
VOICE_SETTINGS['English'] = { 
    code: 'en-US',
    pitch: 1.2,  // Adjust pitch
    rate: 0.8,   // Adjust rate
    volume: 0.9  // Adjust volume
};

// Option 2: In VoiceAssistant
VoiceAssistant.speak(text, {
    pitch: 1.5,    // Override for this utterance
    rate: 0.7
});
```

## Browser Compatibility

Voice features work in modern browsers:

- **Chrome/Edge**: Full support (en-US, es-ES, fr-FR, etc.)
- **Firefox**: Full support for major languages
- **Safari**: Requires user gesture for voice
- **Mobile Browsers**: Limited language support (depends on OS)

## Testing Checklist

- [ ] Language selector in LoginScreen works
- [ ] Language changes update voice immediately
- [ ] Voice speaks in correct language
- [ ] Speech recognition listens in correct language
- [ ] UI text updates in CustomizationScreen
- [ ] All categories translated correctly
- [ ] Voice commands work in multiple languages
- [ ] Language persists across app navigation
- [ ] Voice settings (rate, pitch) applied correctly

## Common Issues and Solutions

### Issue: Voice not speaking in selected language

**Solution**: Ensure `VoiceAssistant.setLanguage()` is called before `speak()`

```javascript
VoiceAssistant.setLanguage('Spanish');
VoiceAssistant.speak('Hola');  // Now speaks in Spanish
```

### Issue: Speech recognition not working

**Solution**: Check browser support and user permissions
```javascript
if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
    console.error('Speech Recognition not supported');
}
```

### Issue: Translation key returns the key itself

**Solution**: Check LanguageConfig.js for the correct translation key
```javascript
// Nested keys use dot notation
t('categories.medical')  // Correct
t('categories')[medical']  // Wrong
```

## Performance Optimization

1. **Lazy Translation Loading**: Translations loaded on demand
2. **Cached Settings**: Voice settings cached after first access
3. **No Re-renders**: LanguageManager doesn't trigger React re-renders
4. **Efficient Key Lookups**: Nested object access optimized

## Future Enhancements

1. **Additional Languages**: Add more language support (Japanese, Korean, Portuguese, etc.)
2. **Regional Variants**: Support dialects (en-UK, es-MX, etc.)
3. **Custom Voices**: Let users select specific voice profiles
4. **Audio Files**: Fallback to pre-recorded audio in some languages
5. **Translation Quality**: Use professional translation services
6. **Language Detection**: Auto-detect user's browser language

## API Reference

### LanguageManager

```javascript
// Methods
setLanguage(language: string): boolean
getLanguage(): string
getConfig(): object
getVoiceCode(): string
getVoiceSettings(): object
getText(key: string): string
getAllLanguages(): array
getDirection(): string
supportsVoice(): boolean
getAvailableVoices(): array
```

### VoiceAssistant

```javascript
// New/Updated Methods
setLanguage(language: string): boolean
getLanguage(): string
getVoiceSettings(): object

// Existing Methods (with language support)
speak(text: string, options: object): void
startListening(callback: function): void
stop(): void
setVoiceEnabled(enabled: boolean): void
```

---

## Summary

The multilingual system provides:
- ✅ 6 languages with native voice support
- ✅ Language-specific voice optimization
- ✅ Complete UI translation (100+ strings)
- ✅ Seamless voice command switching
- ✅ Easy language switching at any time
- ✅ Fallback mechanisms for missing translations
- ✅ Extensible architecture for new languages
- ✅ Browser compatibility across major platforms

Users can now use the app in their preferred language with optimized voice synthesis for each language!
