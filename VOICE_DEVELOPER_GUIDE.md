# 🔧 Voice Assistant Developer Guide

## Architecture Overview

The voice command system is built on three core layers:

### Layer 1: Speech I/O (VoiceAssistant.js)
```
Web Speech API (Browser Native)
         ↓
SpeechRecognition (Input)  +  SpeechSynthesis (Output)
         ↓
VoiceAssistant Singleton (State Management)
```

### Layer 2: Natural Language Processing (NLP)
```
Raw Transcript Input
         ↓
Intent Matching (matchesIntent)
         ↓
Entity Extraction (extractItemName, extractCategory)
         ↓
Action Object with Parameters
```

### Layer 3: Command Handler (PackingScreen)
```
VoiceAssistant.processCommand()
         ↓
Switch Router (processCommand)
         ↓
Action Handlers (state updates, navigation, feedback)
         ↓
Voice/Visual Feedback
```

---

## VoiceAssistant.js - Core Methods

### 1. speak(text, options)
**Purpose**: Text-to-speech output

**Parameters:**
```javascript
speak(text, options = {
  rate: 0.9,        // Speech speed (0.1-2.0)
  pitch: 1,         // Voice pitch (0-2)
  volume: 1,        // Volume (0-1)
  language: 'en-US', // Language code
  onDone: callback   // Completion handler
})
```

**Usage:**
```javascript
VoiceAssistant.speak('Your item has been packed!');
VoiceAssistant.speak('Packing items', { rate: 0.8 });
```

### 2. startListening(callback)
**Purpose**: Begins speech recognition

**Callback:**
```javascript
startListening((transcript, error) => {
  if (error) {
    console.error('Recognition error:', error);
    return;
  }
  console.log('Heard:', transcript);
})
```

**Features:**
- Continuous listening until stopped
- Real-time transcript updates (if enabled)
- Error handling and fallback UI

### 3. stopListening()
**Purpose**: Ends speech recognition session

**Usage:**
```javascript
VoiceAssistant.stopListening();
```

### 4. processCommand(transcript)
**Purpose**: Convert voice to actionable command

**Returns:**
```javascript
{
  action: 'confirmItem',  // Action type
  item: 'passport',       // Extracted entity
  category: 'documents'   // Optional: category
}
```

---

## Natural Language Processing Methods

### matchesIntent(command, primaryKeywords, contextKeywords)
**Purpose**: Determine if command matches an intent pattern

**Parameters:**
```javascript
matchesIntent(
  'pack all medical items',
  ['pack', 'confirm'],      // Primary intent keywords
  ['all', 'every']          // Optional context
)
```

**Logic:**
- Splits command into lowercase
- Checks if primary keywords exist
- If context provided, checks for context keywords too
- Returns boolean

**Examples:**
```javascript
matchesIntent('show medical items', ['show', 'display']) // true
matchesIntent('what is this', ['show', 'display'])       // false
matchesIntent('pack all items', ['pack'], ['all'])       // true
```

### extractItemName(command, triggerWords)
**Purpose**: Extract item name from voice command

**Parameters:**
```javascript
extractItemName(
  'confirm my passport',
  ['confirm', 'pack', 'mark']
)
// Returns: 'my passport' or 'passport'
```

**Logic:**
1. Find trigger word in command
2. Get everything after the trigger
3. Remove articles ('the', 'a', 'an')
4. Remove prepositions ('as', 'is', 'it')
5. Return cleaned item name

**Examples:**
```javascript
extractItemName('mark the medication', ['mark'])     // 'medication'
extractItemName('remove my water bottle', ['remove']) // 'water bottle'
extractItemName('pack phone as packed', ['pack'])     // 'phone'
```

### extractCategory(command)
**Purpose**: Identify which category the user is referring to

**Parameters:**
```javascript
extractCategory('show all medical items')
// Returns: 'Medical & Health'
```

**Category Mapping:**
```javascript
{
  'medical' → 'Medical & Health',
  'clothing' → 'Clothing & Accessories',
  'electronics' → 'Electronics & Chargers',
  'toiletries' → 'Toiletries & Personal Care',
  'food' → 'Food & Beverages',
  'documents' → 'Essential Documents',
  'mobility' → 'Mobility Aids',
  'visual' → 'Visual Aids',
  'hearing' → 'Hearing Aids',
  'cognitive' → 'Cognitive Aids',
  'other' → 'Other Essentials'
}
```

**Examples:**
```javascript
extractCategory('show medical items')      // 'Medical & Health'
extractCategory('pack all clothing')       // 'Clothing & Accessories'
extractCategory('find my charger')         // 'Electronics & Chargers'
extractCategory('remove snacks')           // 'Food & Beverages'
```

---

## Command Processing Flow in Detail

### Step 1: Voice Recognition
```javascript
VoiceAssistant.startListening((transcript, error) => {
  // transcript = what user said (e.g., "show medical items")
  // error = any recognition errors
})
```

### Step 2: Intent Processing
```javascript
const command = VoiceAssistant.processCommand(transcript);
// Returned object:
{
  action: 'showCategory',
  category: 'Medical & Health'
}
```

### Step 3: Action Handling in PackingScreen
```javascript
const processCommand = (transcript) => {
  const command = VoiceAssistant.processCommand(transcript);
  
  switch(command.action) {
    case 'showCategory':
      // Filter items by category
      const items = packingList.filter(
        item => item.category === command.category
      );
      // Announce items
      VoiceAssistant.speak(`Here are your ${command.category} items...`);
      break;
    // ... other cases
  }
}
```

### Step 4: State Updates
```javascript
// Update React state
setPackingList(prevList => prevList.map(item =>
  item.id === targetItem.id 
    ? { ...item, packed: true }
    : item
))
```

### Step 5: Feedback
```javascript
// Voice feedback
VoiceAssistant.speak('Passport has been packed!');

// Visual feedback
// Component re-renders with new state
```

---

## Adding New Voice Commands

### 1. Define the New Intent in VoiceAssistant.js

```javascript
// In processCommand() method
if (this.matchesIntent(lowerCommand, ['new_keyword'], [])) {
  return { 
    action: 'newAction',
    item: this.extractItemName(lowerCommand, ['new_keyword'])
  };
}
```

### 2. Add Help Text

```javascript
provideHelp() {
  const helpText = `
    ...existing commands...
    - "new command description"
  `;
  this.speak(helpText);
}
```

### 3. Implement Handler in PackingScreen.jsx

```javascript
const processCommand = (transcript) => {
  const command = VoiceAssistant.processCommand(transcript);
  
  switch (command.action) {
    case 'newAction':
      // Implement new behavior
      VoiceAssistant.speak('New action executed!');
      break;
    // ... other cases
  }
}
```

### Example: Adding "Remind me to pack X"

```javascript
// In VoiceAssistant.js processCommand()
if (this.matchesIntent(lowerCommand, ['remind', 'remember'], [])) {
  const item = this.extractItemName(lowerCommand, ['remind', 'remember']);
  return { action: 'addReminder', item };
}

// In PackingScreen.jsx processCommand()
case 'addReminder':
  if (command.item) {
    // Add to reminder list
    setReminders([...reminders, command.item]);
    VoiceAssistant.speak(`I'll remind you to pack ${command.item}`);
  }
  break;
```

---

## Improving Item Matching

### Current Implementation (Fuzzy Matching)
```javascript
const item = packingList.find(i => 
  i.item.toLowerCase().includes(command.item.toLowerCase()) ||
  command.item.toLowerCase().includes(i.item.toLowerCase())
);
```

### Potential Improvements

**1. Levenshtein Distance Algorithm** (for typo tolerance)
```javascript
function levenshteinDistance(str1, str2) {
  // Calculate edit distance between two strings
  // Returns 0 for exact match, higher for less similar
}
```

**2. Phonetic Matching** (for accent variations)
```javascript
// Use Soundex or similar algorithm
// "Charger" could match "Charjar" (accent)
```

**3. Synonym Mapping**
```javascript
const synonyms = {
  'meds': 'medication',
  'charger': 'phone charger',
  'docs': 'documents',
  'toiletries': 'personal care'
};
```

**4. ML-based Intent Recognition**
```javascript
// Use ML model to classify intent with confidence score
// Example: TensorFlow.js for on-device ML
```

---

## Error Handling Patterns

### Graceful Degradation
```javascript
if (!command.item) {
  VoiceAssistant.speak('Please specify which item you want to pack.');
  return;
}
```

### Confirmation for Critical Actions
```javascript
if (command.action === 'logout') {
  Alert.alert('Confirm', 'Are you sure?', [
    { text: 'Cancel' },
    { text: 'Yes', onPress: handleLogout }
  ]);
}
```

### Logging & Debugging
```javascript
console.log('Command received:', transcript);
console.log('Processed:', command);
console.log('Action handler:', command.action);
```

---

## Performance Optimization

### 1. Lazy Processing
```javascript
// Don't process until user stops speaking
// Let Web Speech API finish transcribing
```

### 2. Caching Category Map
```javascript
// Pre-computed in class initialization
const categoryMap = { ... }; // Object lookup O(1)
// vs Array.filter() O(n)
```

### 3. Efficient String Matching
```javascript
// Good: Single pass check
if (command.includes('pack')) return true;

// Avoid: Multiple regex checks
if (/pack|mark|confirm/.test(command)) return true;
```

### 4. State Update Optimization
```javascript
// Avoid: Creating new array for each item
setPackingList(prev => [...prev, newItem]); // Remounts

// Better: Use key-based updates
setPackingList(prev => ({
  ...prev,
  [itemId]: { ...prev[itemId], packed: true }
}));
```

---

## Testing Voice Commands

### Manual Testing Checklist
```
[ ] "Show my packing list" - Display all items
[ ] "Confirm passport" - Mark passport as packed
[ ] "Show medical items" - Filter category
[ ] "Pack all medical" - Batch update
[ ] "Find charger" - Location lookup
[ ] "Help" - Display commands
[ ] "Logout" - Exit app
[ ] Invalid command - Error handling
```

### Browser Console Testing
```javascript
// Direct command testing
const result = VoiceAssistant.processCommand("show medical items");
console.log(result);
// Expected: { action: 'showCategory', category: 'Medical & Health' }

// Test item matching
const items = packingList.filter(i => 
  i.item.toLowerCase().includes('pass')
);
console.log(items);
```

### Accessibility Testing
- Test with screen reader enabled
- Test with voice at different volumes
- Test in noisy environment
- Test with different accents/pronunciations
- Test with slow/fast speech rates

---

## Browser Compatibility

### Web Speech API Support
```
Chrome/Chromium:  ✅ Full Support
Firefox:          ✅ Full Support  
Safari:           ⚠️ Limited (requires user gesture)
Edge:             ✅ Full Support
IE:               ❌ No Support
```

### Polyfill Recommendations
```javascript
// Check if API is available
if (!('webkitSpeechRecognition' in window || 
      'SpeechRecognition' in window)) {
  // Fallback to text input
}
```

---

## Debugging Tips

### Enable Verbose Logging
```javascript
// In VoiceAssistant.js
recognition.onresult = (event) => {
  console.log('Raw event:', event);
  console.log('Confidence:', event.results[0][0].confidence);
  console.log('Transcript:', event.results[0][0].transcript);
};
```

### Monitor State Changes
```javascript
// In PackingScreen.jsx
useEffect(() => {
  console.log('PackingList updated:', packingList);
}, [packingList]);
```

### Test Intent Matching
```javascript
// Create test suite
const testCases = [
  { input: 'show medical', expectedAction: 'showCategory' },
  { input: 'pack passport', expectedAction: 'confirmItem' },
  { input: 'help', expectedAction: 'help' }
];

testCases.forEach(test => {
  const result = VoiceAssistant.processCommand(test.input);
  console.assert(
    result.action === test.expectedAction,
    `Failed: ${test.input}`
  );
});
```

---

## Future Enhancements

### 1. Context Awareness
```javascript
// Track conversation context
// "Pack it" - knows "it" refers to previous item mentioned
```

### 2. Multi-turn Dialogs
```javascript
// Follow-up commands without full restart
User: "Show medical"
App: "Here are medical items"
User: "Pack all" // knows context = medical
```

### 3. Machine Learning
```javascript
// Learn user's preferred phrasings
// Improve recognition over time
```

### 4. Voice Profiles
```javascript
// Different voices for different disability needs
// Customizable speech rate/pitch per user
```

### 5. Offline Support
```javascript
// Cached speech recognition models
// Works without internet connection
```

---

## Resources

### Web Speech API Docs
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition

### React Native Animation
- https://reactnative.dev/docs/animated

### Accessibility Guidelines
- https://www.w3.org/WAI/WCAG21/quickref/
- https://inclusive.microsoft.design/

### Natural Language Processing
- TensorFlow.js: https://js.tensorflow.org/
- Natural.js: https://github.com/NaturalNode/natural

---

**Last Updated**: 2024  
**Version**: 2.0 (Advanced NLP)  
**Maintainer**: Accessibility Team
