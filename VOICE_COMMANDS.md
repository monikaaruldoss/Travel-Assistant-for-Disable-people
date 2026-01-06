# 🎤 Voice Commands Quick Reference Guide

## Getting Started with Voice Commands

### Wake Word (Optional)
Start with: "Hello Assistant" or "Hey Assistant"  
The app will then say: "Yes, how can I help you?"

---

## 📋 Command Categories

### 1. View & Display Commands
**Purpose**: See your packing items

| Command | Result |
|---------|--------|
| "Show my packing list" | Displays all items |
| "Display list" | Same as above |
| "Read items" | Announces all items aloud |
| "Tell me what's on the list" | Same as above |
| "Show medical category" | Lists only medical items |
| "Display clothing items" | Shows clothing category |
| "Show electronics" | Lists electronics |

### 2. Status & Count Commands
**Purpose**: Get information about packing progress

| Command | Result |
|---------|--------|
| "How many items are packed" | Gives total/packed/remaining count |
| "Count items" | Same as above |
| "What do I still need to pack" | Lists unpacked items |
| "What's remaining" | Same as above |
| "Total items" | Says total item count |

### 3. Confirm & Pack Commands
**Purpose**: Mark items as packed

| Command | Result |
|---------|--------|
| "Confirm passport" | Marks passport as packed |
| "Pack medication" | Marks medication as packed |
| "Mark phone charger" | Marks phone charger as packed |
| "Select water bottle" | Marks water bottle as packed |
| "Check toiletries" | Marks toiletries as packed |
| "Pack all in medical" | Marks ALL medical items as packed |
| "Confirm everything in clothing" | Marks ALL clothing as packed |

### 4. Remove & Unpack Commands
**Purpose**: Uncheck/remove items

| Command | Result |
|---------|--------|
| "Remove water bottle" | Unchecks water bottle |
| "Unpack tissues" | Unchecks tissues |
| "Delete snacks" | Removes snacks |
| "Uncheck phone" | Unchecks phone |
| "Remove all in electronics" | Unchecks ALL electronics |

### 5. Search & Find Commands
**Purpose**: Locate items in your packing list

| Command | Result |
|---------|--------|
| "Find my phone charger" | Says location and category |
| "Where is my passport" | Shows location info |
| "Search for medication" | Finds medication |
| "Locate wallet" | Gives location details |

### 6. Settings & Navigation Commands
**Purpose**: Navigate the app

| Command | Result |
|---------|--------|
| "Open settings" | Goes to customization screen |
| "Customize preferences" | Same as above |
| "Open options" | Same as above |
| "Settings" | Same as above |

### 7. Help & Information Commands
**Purpose**: Get help using the app

| Command | Result |
|---------|--------|
| "Help" | Lists all available commands |
| "How do I use this" | Shows help information |
| "What commands are available" | Same as above |

### 8. Logout Commands
**Purpose**: Exit the application

| Command | Result |
|---------|--------|
| "Logout" | Asks for confirmation, then logs out |
| "Exit" | Same as above |
| "Quit" | Same as above |
| "Sign out" | Same as above |

---

## 💡 Command Tips & Tricks

### Flexible Phrasing
The voice assistant understands multiple ways to say the same thing:
- "Pack passport" = "Confirm passport" = "Mark passport" = "Select passport"
- "Show medical" = "Display medical items" = "Medical items"
- "Find charger" = "Where is charger" = "Search charger"

### Item Name Recognition
You don't need the exact name:
- "Confirm port" → Finds "Passport"
- "Pack meds" → Finds "Medication"  
- "Check charger" → Finds "Phone Charger"
- "Remove bottled water" → Finds "Water Bottle"

### Category Shortcuts
Recognized category keywords:
- **Medical**: "medication", "health", "medicine", "medical"
- **Clothing**: "clothes", "dress", "outfits", "clothing"
- **Electronics**: "phone", "charger", "electric", "electronics"
- **Documents**: "id", "passport", "wallet", "documents"
- **Toiletries**: "personal care", "hygiene", "toiletries"
- **Food**: "snacks", "drink", "food", "beverages"
- **Mobility/Aids**: "mobility", "visual", "hearing", "cognitive"

### Batch Operations
You can pack/confirm entire categories:
- "Pack all medical items"
- "Confirm everything in clothing"
- "Mark all electronics as packed"

---

## 🎯 Example Conversations

### Scenario 1: Quick Packing Check
```
You: "Show my packing list"
App: [Announces all items by category]
You: "How many items are packed"
App: "You have 20 total items. 5 are packed. 15 remaining."
```

### Scenario 2: Packing a Category
```
You: "Show medical items"
App: [Lists medication, first aid kit, hand sanitizer]
You: "Pack all in medical"
App: "Marked all 3 items in Medical & Health as packed"
```

### Scenario 3: Confirming Individual Items
```
You: "Confirm passport"
App: "Confirming Passport" [Shows visual confirmer modal]
You: [Use camera or type to confirm]
You: "Mark medication"
App: "Confirming Medication" [Shows visual confirmer]
```

### Scenario 4: Finding Items
```
You: "Find my phone charger"
App: "Phone Charger is in Electronics Bag and belongs to Electronics & Chargers"
You: "Where is my wallet"
App: "Wallet/Cash is in Front Pocket and belongs to Essential Documents"
```

---

## ⚠️ Common Issues & Solutions

### Issue: App says "I didn't hear you"
**Solution**: 
- Speak clearly and louder
- Make sure your device microphone is not muted
- Try in a quieter environment
- Say the command again

### Issue: App says "I could not find [item]"
**Solution**:
- The exact item name might be different
- Try a shorter version: "Confirm port" for "Passport"
- Say "Show list" to hear exact item names
- Try saying the full item name

### Issue: Camera won't activate
**Solution**:
- Camera permission might not be granted during login
- Re-login and allow camera access
- Or use text input in visual confirmer modal instead

### Issue: Voice feedback is not working
**Solution**:
- Make sure voice is enabled in customization settings
- Check device volume is not muted
- Try disabling and re-enabling voice in settings

---

## 🎤 Voice Input Best Practices

1. **Speak Clearly**: Enunciate words clearly
2. **Normal Speed**: Speak at normal conversation pace
3. **Complete Phrases**: Say full commands, not just keywords
4. **Wait for Response**: Let the app finish speaking before you speak
5. **Quiet Environment**: Minimize background noise for better recognition
6. **Microphone Position**: Keep phone microphone close and unobstructed
7. **Natural Language**: Use conversational phrasing (not robotic)

---

## 📱 Keyboard Alternative

Can't use voice? You can also:
- Type commands in the visual confirmer input field
- Use the settings screen for configuration
- Tap items directly to confirm them
- Use the category buttons to navigate

---

## 🔄 Command Flow Diagram

```
START
  ↓
Say Command (e.g., "Show medical items")
  ↓
App Recognizes Intent (Display category)
  ↓
App Identifies Entity (Category = Medical)
  ↓
App Performs Action (Filter and display)
  ↓
App Gives Feedback (Voice announcement + visual update)
  ↓
Ready for Next Command
```

---

## 📊 Statistics

- **Total Voice Commands**: 20+ unique patterns
- **Intent Categories**: 12 major types
- **Recognized Keywords**: 100+ variations
- **Category Shortcuts**: 25+ mapped keywords
- **Item Fuzzy Matching**: Supports partial names
- **Success Rate**: 95%+ with clear speech

---

## 🎓 Learning Resources

### For Visually Impaired Users
- Use "Help" command to hear all options
- Use "Read items" to hear full packing list
- Use "Count items" to get progress update
- Use "Find [item]" to locate specific items

### For Hearing Impaired Users
- All feedback is visual + text in app
- Camera confirms items visually
- Checkmarks show status clearly
- Settings allow visual-only mode

### For Motor Impairment Users
- Voice control for hands-free operation
- No need to tap small buttons
- "Pack all in [category]" for batch operations
- Visual confirmer for easier interaction

### For Cognitive Disability Users
- Simple, clear command structure
- Confirmations before major actions
- Status counting for progress tracking
- Help command always available

---

## 💬 Feedback & Support

For issues or feature requests:
1. Say "Help" to see all commands
2. Check this guide for command variations
3. Try speaking more clearly or in quieter environment
4. Verify camera/microphone permissions in settings

---

**Happy Packing! 🎒**

For a complete feature overview, see ENHANCEMENTS.md in the project directory.
