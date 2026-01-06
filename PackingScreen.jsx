// PackingScreen.jsx (React Native Front-End Component)
import React, { useState, useEffect, useRef } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity, 
    FlatList,
    Alert, 
    AccessibilityInfo, 
    Vibration,
    Modal,
    TextInput,
    ScrollView,
    Animated,
    Dimensions,
} from 'react-native';
import VoiceAssistant from './VoiceAssistant';
import { languageManager } from './LanguageConfig';

const { width, height } = Dimensions.get('window');

// Travel Data (simulated backend)
const TRAVEL_DATA = {
    "927624BAD059": {
        "disability_profile": "Physical/Mobility Challenges",
        "trip_details": { "destination": "Chennai", "duration_days": 3, "weather": "Hot" }
    },
    "927624BAD052": {
        "disability_profile": "Visually Impaired",
        "trip_details": { "destination": "Kashmir", "duration_days": 7, "weather": "Cold" }
    }
};

// Mock function to generate personalized list based on disability types
const mockGenerateList = (userId, disabilityTypes = []) => {
    const userInfo = TRAVEL_DATA[userId];
    const details = userInfo ? userInfo.trip_details : { destination: "General", duration_days: 3, weather: "Moderate" };

    // Categorized items with category property
    let list = [
        // Essential Documents
        { id: '1', item: "Passport/ID", packed: false, location: "Compartment 1", required: true, selected: true, category: "Essential Documents" },
        { id: '6', item: "Travel Documents", packed: false, location: "Compartment 1", required: true, selected: true, category: "Essential Documents" },
        { id: '7', item: "Wallet/Cash", packed: false, location: "Front Pocket", required: true, selected: true, category: "Essential Documents" },
        
        // Medical & Health
        { id: '2', item: "Medication", packed: false, location: "Compartment 2", required: true, selected: true, category: "Medical & Health" },
        { id: '24', item: "First Aid Kit", packed: false, location: "Side Pocket", required: false, selected: true, category: "Medical & Health" },
        { id: '25', item: "Hand Sanitizer", packed: false, location: "Front Pocket", required: false, selected: true, category: "Medical & Health" },
        
        // Clothing & Accessories
        { id: '3', item: "Clothing (Generic)", packed: false, location: "Main Area", required: false, selected: true, category: "Clothing & Accessories" },
        { id: '8', item: "Glasses/Contacts", packed: false, location: "Case", required: false, selected: true, category: "Clothing & Accessories" },
        
        // Electronics & Chargers
        { id: '5', item: "Phone Charger", packed: false, location: "Electronics Bag", required: true, selected: true, category: "Electronics & Chargers" },
        { id: '28', item: "Portable Charger/Power Bank", packed: false, location: "Electronics Bag", required: false, selected: true, category: "Electronics & Chargers" },
        
        // Toiletries & Personal Care
        { id: '4', item: "Toiletries", packed: false, location: "Side Pocket", required: true, selected: true, category: "Toiletries & Personal Care" },
        { id: '26', item: "Tissues/Wet Wipes", packed: false, location: "Side Pocket", required: false, selected: true, category: "Toiletries & Personal Care" },
        
        // Food & Beverages
        { id: '9', item: "Snacks", packed: false, location: "Side Pocket", required: false, selected: true, category: "Food & Beverages" },
        { id: '10', item: "Water Bottle", packed: false, location: "Side Pocket", required: false, selected: true, category: "Food & Beverages" },
        
        // Other Essentials
        { id: '27', item: "Umbrella", packed: false, location: "Side Compartment", required: false, selected: true, category: "Other Essentials" },
    ];

    // Customization based on selected Disability Types
    if (disabilityTypes.includes('mobility')) {
        list.push(
            { id: '11', item: "Portable Ramp/Transfer Aids", packed: false, location: "Outside Pocket", required: true, selected: true, category: "Mobility Aids" },
            { id: '12', item: "Wheelchair Manuals/Tools", packed: false, location: "Outside Pocket", required: false, selected: false, category: "Mobility Aids" },
            { id: '13', item: "Extra Wheelchair Battery", packed: false, location: "Main Area", required: false, selected: false, category: "Mobility Aids" },
            { id: '14', item: "Mobility Aid Cushion", packed: false, location: "Main Area", required: false, selected: false, category: "Mobility Aids" },
            { id: '29', item: "Walking Cane/Walker", packed: false, location: "Accessible Compartment", required: false, selected: false, category: "Mobility Aids" },
        );
    }

    if (disabilityTypes.includes('visual')) {
        list.push(
            { id: '15', item: "White Cane", packed: false, location: "Accessible Compartment", required: true, selected: true, category: "Visual Aids" },
            { id: '16', item: "Braille Labels", packed: false, location: "Small Pouch", required: false, selected: false, category: "Visual Aids" },
            { id: '17', item: "Audio Guide Device", packed: false, location: "Electronics Bag", required: false, selected: false, category: "Visual Aids" },
            { id: '30', item: "Magnifying Glass", packed: false, location: "Case", required: false, selected: false, category: "Visual Aids" },
        );
    }

    if (disabilityTypes.includes('hearing')) {
        list.push(
            { id: '31', item: "Hearing Aid Batteries", packed: false, location: "Small Pouch", required: true, selected: true, category: "Hearing Aids" },
            { id: '32', item: "Assistive Listening Device", packed: false, location: "Electronics Bag", required: false, selected: false, category: "Hearing Aids" },
            { id: '33', item: "Sign Language Cards", packed: false, location: "Front Pocket", required: false, selected: false, category: "Hearing Aids" },
        );
    }

    if (disabilityTypes.includes('cognitive')) {
        list.push(
            { id: '34', item: "Reminder/Alarm Device", packed: false, location: "Electronics Bag", required: false, selected: false, category: "Cognitive Aids" },
            { id: '35', item: "Emergency Contact Cards", packed: false, location: "Front Pocket", required: true, selected: true, category: "Cognitive Aids" },
            { id: '36', item: "Daily Schedule/Checklist", packed: false, location: "Front Pocket", required: false, selected: false, category: "Cognitive Aids" },
        );
    }

    if (disabilityTypes.includes('chronic')) {
        list.push(
            { id: '37', item: "Blood Glucose Monitor", packed: false, location: "Compartment 2", required: false, selected: false, category: "Medical & Health" },
            { id: '38', item: "Medical Alert Bracelet", packed: false, location: "Personal", required: true, selected: true, category: "Medical & Health" },
            { id: '39', item: "Extra Prescription Meds", packed: false, location: "Compartment 2", required: true, selected: true, category: "Medical & Health" },
            { id: '40', item: "Medical Records Copy", packed: false, location: "Compartment 1", required: false, selected: false, category: "Medical & Health" },
        );
    }

    // Customization based on Trip Details (Weather)
    if (details.weather === "Cold") {
        list.push(
            { id: '18', item: "Heavy Jacket/Thermal Layers", packed: false, location: "Main Area", required: true, selected: true, category: "Clothing & Accessories" },
            { id: '19', item: "Gloves", packed: false, location: "Side Pocket", required: false, selected: false, category: "Clothing & Accessories" },
            { id: '20', item: "Scarf", packed: false, location: "Side Pocket", required: false, selected: false, category: "Clothing & Accessories" },
        );
    } else if (details.weather === "Hot") {
        list.push(
            { id: '21', item: "Sunscreen", packed: false, location: "Toiletries Bag", required: true, selected: true, category: "Toiletries & Personal Care" },
            { id: '22', item: "Sunglasses", packed: false, location: "Case", required: false, selected: true, category: "Clothing & Accessories" },
            { id: '23', item: "Hat/Cap", packed: false, location: "Main Area", required: false, selected: false, category: "Clothing & Accessories" },
        );
    }

    return list;
};

const PackingScreen = ({ userId = "927624BAD059", userProfile = {}, onOpenCustomization, onOpenEmergencyContacts, onLogout }) => {
    const [packingList, setPackingList] = useState([]);
    const [communicationStyle, setCommunicationStyle] = useState(userProfile.communicationStyle || 'Voice');
    const [voiceOverEnabled, setVoiceOverEnabled] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [cameraInput, setCameraInput] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [cameraStream, setCameraStream] = useState(null);
    const videoRef = useRef(null);
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const [newItemCategory, setNewItemCategory] = useState('Other Essentials');
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'confirmed'
    const [currentTexts, setCurrentTexts] = useState(() => languageManager.getAllText());

    // Update translations when language changes
    useEffect(() => {
        setCurrentTexts(languageManager.getAllText());
    }, [userProfile.language]);

    // Announce tab changes for voice interaction
    useEffect(() => {
        if (userProfile.voiceEnabled) {
            const pendingCount = packingList.filter(item => item.selected && !item.packed).length;
            const confirmedCount = packingList.filter(item => item.selected && item.packed).length;
            if (activeTab === 'pending') {
                const pendingMsg = currentTexts.pendingTabAnnounce || `Pending items tab. ${pendingCount} items to pack.`;
                VoiceAssistant.speak(pendingMsg.replace('{count}', pendingCount));
            } else {
                const confirmedMsg = currentTexts.confirmedTabAnnounce || `Confirmed items tab. ${confirmedCount} items packed.`;
                VoiceAssistant.speak(confirmedMsg.replace('{count}', confirmedCount));
            }
        }
    }, [activeTab, packingList, userProfile.voiceEnabled]);

    useEffect(() => {
        // Load personalized list on component mount
        const defaultList = mockGenerateList(userId, userProfile.disabilityTypes);
        // Merge with custom items
        const customItems = userProfile.customItems || [];
        const mergedList = [...defaultList, ...customItems.filter(item => item.custom)];
        setPackingList(mergedList);

        // Check if screen reader (like VoiceOver/TalkBack) is enabled
        AccessibilityInfo.isScreenReaderEnabled().then((isEnabled) => {
            setVoiceOverEnabled(isEnabled);
        });

        // Announce welcome message and instructions immediately after login
        if (userProfile.voiceEnabled) {
            setTimeout(() => {
                const pendingCount = mergedList.filter(item => item.selected && !item.packed).length;
                VoiceAssistant.speak(`Welcome to your packing list. You have ${pendingCount} items to pack. Voice commands are ready. Tap the voice button and say Hey Zini to activate me.`);
            }, 800);
        }

        // Announce packing list if auto-read is enabled
        if (userProfile.autoRead && userProfile.voiceEnabled) {
            setTimeout(() => {
                announcePackingList(mergedList);
            }, 2500);
        }

        // Auto-enable voice commands for visually impaired users
        if (userProfile.disabilityTypes && userProfile.disabilityTypes.includes('visual') && userProfile.voiceEnabled) {
            setTimeout(() => {
                console.log('Auto-activating voice for visually impaired user');
                if (!isListening) {
                    handleVoiceCommand();
                }
            }, 3000);
        }
    }, [userId, userProfile.autoRead, userProfile.customItems, userProfile.disabilityTypes, userProfile.voiceEnabled]);

    useEffect(() => {
        // Update communication style from user profile
        setCommunicationStyle(userProfile.communicationStyle || 'Voice');
    }, [userProfile.communicationStyle]);

    // Announce all items in the packing list
    const toggleItemSelection = (itemId) => {
        const updatedList = packingList.map(item => {
            if (item.id === itemId) {
                const newSelected = !item.selected;
                if (userProfile.voiceEnabled) {
                    const translatedItemName = currentTexts[item.item] || item.item;
                    VoiceAssistant.speak(newSelected ? `${translatedItemName} added to your list` : `${translatedItemName} removed from your list`);
                }
                return { ...item, selected: newSelected };
            }
            return item;
        });
        setPackingList(updatedList);
        
        if (userProfile.hapticFeedback) {
            Vibration.vibrate(50);
        }
    };

    const announcePackingList = (list) => {
        const unpackedItems = list.filter(item => !item.packed);
        if (unpackedItems.length === 0) {
            VoiceAssistant.speak('All items are packed! You are ready to go.');
        } else {
            const itemNames = unpackedItems.map(item => item.item).join(', ');
            VoiceAssistant.speak(`You have ${unpackedItems.length} items to pack: ${itemNames}`);
        }
    };

    // Voice command handler
    const handleVoiceCommand = () => {
        if (isListening) {
            VoiceAssistant.stopListening();
            setIsListening(false);
            VoiceAssistant.speak('Voice commands stopped');
            return;
        }

        VoiceAssistant.speak('Listening for your command. Say Hey Zini or Hello Assistant to wake me up.');
        setIsListening(true);

        VoiceAssistant.startListening((transcript, error) => {
            if (error) {
                console.error('Voice recognition error:', error);
                setIsListening(false);
                const msg = (error.message || '').toLowerCase();
                if (msg.includes('permission') || msg.includes('denied') || msg.includes('blocked')) {
                    VoiceAssistant.speak('Microphone is blocked. Please allow mic access in your browser and try again.');
                } else if (msg.includes('not available')) {
                    VoiceAssistant.speak('Voice recognition is not available in this browser. Please use a supported browser like Chrome.');
                } else {
                    VoiceAssistant.speak('Sorry, I could not hear you. Please try again.');
                }
                return;
            }

            if (!transcript) {
                console.log('No transcript received');
                setIsListening(false);
                VoiceAssistant.speak('I did not hear anything. Please try again.');
                return;
            }

            console.log('Voice command received:', transcript);
            const wakeDetected = VoiceAssistant.hasWakeWord(transcript);
            const commandAfterWake = VoiceAssistant.stripWakeWord(transcript);

            if (wakeDetected) {
                // If the user said "Hey Zini" followed by a command in one sentence, execute immediately
                if (commandAfterWake && commandAfterWake.length > 0 && commandAfterWake.toLowerCase() !== transcript.toLowerCase()) {
                    setIsListening(false);
                    VoiceAssistant.speak('Got it. Processing your request.');
                    processCommand(commandAfterWake);
                    
                    // For visually impaired users, restart listening after command
                    if (userProfile.disabilityTypes && userProfile.disabilityTypes.includes('visual')) {
                        setTimeout(() => {
                            if (!isListening) handleVoiceCommand();
                        }, 2000);
                    }
                    return;
                }

                VoiceAssistant.speak('Yes, how can I help you?');
                // Give it a moment, then listen for the actual command
                setTimeout(() => {
                    VoiceAssistant.speak('I am listening.');
                    setIsListening(true); // Stay in listening mode
                    VoiceAssistant.startListening((cmdTranscript, cmdError) => {
                        setIsListening(false);
                        if (cmdError) {
                            VoiceAssistant.speak('I had trouble understanding. Please try again.');
                            
                            // For visually impaired, restart listening after error
                            if (userProfile.disabilityTypes && userProfile.disabilityTypes.includes('visual')) {
                                setTimeout(() => {
                                    if (!isListening) handleVoiceCommand();
                                }, 2000);
                            }
                            return;
                        }
                        if (cmdTranscript) {
                            processCommand(cmdTranscript);
                            
                            // For visually impaired users, restart listening after command
                            if (userProfile.disabilityTypes && userProfile.disabilityTypes.includes('visual')) {
                                setTimeout(() => {
                                    if (!isListening) handleVoiceCommand();
                                }, 2000);
                            }
                        }
                    });
                }, 1200);
                return; // Wait for the next transcript
            }
            
            processCommand(transcript);
            
            // For visually impaired users, keep listening active
            if (userProfile.disabilityTypes && userProfile.disabilityTypes.includes('visual')) {
                setTimeout(() => {
                    if (!isListening) handleVoiceCommand();
                }, 2000);
            }
        });
    };

    const processCommand = (transcript) => {
        const command = VoiceAssistant.processCommand(transcript);
        console.log('Processed command:', command);
        
        switch (command.action) {
            case 'showList':
                announcePackingList(packingList);
                VoiceAssistant.speak('Showing your complete packing list');
                break;
                
            case 'readItems':
                announcePackingList(packingList);
                break;
                
            case 'showCategory':
                if (command.category) {
                    const categoryItems = packingList.filter(item => item.category === command.category);
                    if (categoryItems.length > 0) {
                        VoiceAssistant.speak(`Here are your ${command.category} items:`);
                        const itemNames = categoryItems.map(i => i.item).join(', ');
                        VoiceAssistant.speak(itemNames);
                    } else {
                        VoiceAssistant.speak(`No items found in ${command.category} category.`);
                    }
                }
                break;
                
            case 'confirmItem':
                if (command.item && command.item.trim()) {
                    const searchTerm = command.item.toLowerCase().trim();
                    console.log('Looking for item:', searchTerm);
                    
                    // Find item with better matching - check selected items first
                    let item = packingList.find(i => 
                        i.selected && (
                            i.item.toLowerCase() === searchTerm ||
                            i.item.toLowerCase().includes(searchTerm) ||
                            searchTerm.includes(i.item.toLowerCase())
                        )
                    );
                    
                    // If not found in selected, check all items
                    if (!item) {
                        item = packingList.find(i => 
                            i.item.toLowerCase() === searchTerm ||
                            i.item.toLowerCase().includes(searchTerm) ||
                            searchTerm.includes(i.item.toLowerCase())
                        );
                    }
                    
                    if (item) {
                        console.log('Found item:', item.item, 'Packed:', item.packed, 'Selected:', item.selected);
                        
                        if (!item.selected) {
                            // Auto-select if not selected
                            setPackingList(prevList => prevList.map(i => 
                                i.id === item.id ? { ...i, selected: true, packed: true } : i
                            ));
                            VoiceAssistant.speak(`${item.item} added and confirmed as packed`);
                        } else if (!item.packed) {
                            // Mark as packed
                            setPackingList(prevList => prevList.map(i => 
                                i.id === item.id ? { ...i, packed: true } : i
                            ));
                            VoiceAssistant.speak(`${item.item} confirmed as packed`);
                        } else {
                            VoiceAssistant.speak(`${item.item} is already confirmed`);
                        }
                        
                        if (userProfile.hapticEnabled !== false) {
                            Vibration.vibrate(100);
                        }
                    } else {
                        console.log('Item not found:', searchTerm);
                        VoiceAssistant.speak(`I could not find "${command.item}" in your list. Please try saying the exact item name.`);
                    }
                } else {
                    VoiceAssistant.speak('Please specify which item you want to pack. For example, say confirm passport or pack medications.');
                }
                break;
                
            case 'removeItem':
                if (command.item && command.item.trim()) {
                    const item = packingList.find(i => 
                        i.item.toLowerCase().includes(command.item.toLowerCase()) ||
                        command.item.toLowerCase().includes(i.item.toLowerCase())
                    );
                    if (item) {
                        setPackingList(prevList => prevList.map(it => 
                            it.id === item.id ? { ...it, selected: false, packed: false } : it
                        ));
                        VoiceAssistant.speak(`Removed ${item.item} from your list`);
                    } else {
                        VoiceAssistant.speak(`Could not find "${command.item}" to remove.`);
                    }
                } else {
                    VoiceAssistant.speak('Please specify which item to remove.');
                }
                break;
                
            case 'packAllCategory':
                if (command.category) {
                    const categoryItems = packingList.filter(item => item.category === command.category);
                    if (categoryItems.length > 0) {
                        setPackingList(prevList => prevList.map(item =>
                            item.category === command.category ? { ...item, packed: true } : item
                        ));
                        VoiceAssistant.speak(`Marked all ${categoryItems.length} items in ${command.category} as packed`);
                    } else {
                        VoiceAssistant.speak(`No items found in ${command.category}`);
                    }
                }
                break;
                
            case 'openSettings':
                VoiceAssistant.speak('Opening settings');
                onOpenCustomization && onOpenCustomization();
                break;

            case 'help':
                VoiceAssistant.speak('You can say: show list, confirm passport, remove item, open settings, or say a category name like medical items');
                break;

            case 'findItem':
                if (command.item && command.item.trim()) {
                    const item = packingList.find(i => 
                        i.item.toLowerCase().includes(command.item.toLowerCase()) ||
                        command.item.toLowerCase().includes(i.item.toLowerCase())
                    );
                    if (item) {
                        VoiceAssistant.speak(`${item.item} is in ${item.location} and belongs to ${item.category}`);
                    } else {
                        VoiceAssistant.speak(`I cannot find "${command.item}" in your packing list.`);
                    }
                } else {
                    VoiceAssistant.speak('Please tell me which item you are looking for.');
                }
                break;
                
            case 'countItems':
                const totalItems = packingList.length;
                const packedItems = packingList.filter(item => item.packed).length;
                VoiceAssistant.speak(`You have ${totalItems} total items. ${packedItems} are already packed. ${totalItems - packedItems} remaining.`);
                break;
                
            case 'readRemaining':
                const remaining = packingList.filter(item => !item.packed);
                if (remaining.length > 0) {
                    VoiceAssistant.speak(`You still need to pack ${remaining.length} items:`);
                    const itemNames = remaining.map(i => i.item).join(', ');
                    VoiceAssistant.speak(itemNames);
                } else {
                    VoiceAssistant.speak('Great! All items are packed. You are ready to go!');
                }
                break;
                
            case 'help':
                VoiceAssistant.provideHelp();
                break;
                
            case 'openSettings':
                if (onOpenCustomization) {
                    onOpenCustomization();
                    VoiceAssistant.speak('Opening settings');
                }
                break;
                
            case 'logout':
                Alert.alert('Logout', 'Are you sure you want to logout?', [
                    { text: 'Cancel' },
                    { 
                        text: 'Yes', 
                        onPress: () => {
                            if (onLogout) onLogout();
                            VoiceAssistant.speak('Logging out. Goodbye!');
                        }
                    }
                ]);
                break;
                
            case 'unknown':
                VoiceAssistant.speak(`I heard: "${transcript}". Please try again or say help for available commands.`);
                break;
                
            default:
                VoiceAssistant.speak('Command not recognized. Say help for available commands.');
        }
        
        setIsListening(false);
    };

    // Mock AI Recognition
    const mockAIRecognition = (expectedItem, input) => {
        if (input.toLowerCase() === expectedItem.toLowerCase()) {
            return {
                status: 'success',
                message: `Confirmed: ${expectedItem}.`,
                haptic_code: [100]
            };
        } else {
            return {
                status: 'fail',
                message: `AI sees ${input}, not ${expectedItem}.`,
                haptic_code: [500, 200, 500]
            };
        }
    };

    // Function to simulate AI Confirmation (Visual Confirmer)
    const startVisualConfirmer = async (item) => {
        console.log('Visual confirmer activated for:', item);
        
        setCurrentItem(item);
        setCameraInput(''); // Start with empty input
        setModalVisible(true);
        
        // Always try to start camera stream for web
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { 
                        facingMode: 'user', // Use front camera by default, can switch to 'environment' for back
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    } 
                });
                setCameraStream(stream);
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
                VoiceAssistant.speak(`Camera activated for ${item.item}. Point at the item or enter the name.`);
            } catch (error) {
                console.error('Camera access error:', error);
                if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                    Alert.alert(
                        'Camera Permission Required',
                        'Please allow camera access in your browser settings to use the visual confirmer feature.',
                        [{ text: 'OK' }]
                    );
                    VoiceAssistant.speak('Camera permission is required. Please allow access in your browser.');
                } else {
                    VoiceAssistant.speak('Camera could not be accessed. Please enter the item name manually.');
                }
            }
        } else {
            Alert.alert(
                'Camera Not Supported',
                'Your browser does not support camera access. Please use a modern browser like Chrome or Safari.',
                [{ text: 'OK' }]
            );
            VoiceAssistant.speak(`Visual confirmer activated for ${item.item}. Please enter the item name to confirm.`);
        }
    };

    const stopCameraStream = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
    };

    const handleConfirmation = () => {
        if (!cameraInput.trim()) {
            const msg = 'Please enter the item name';
            Alert.alert('Error', msg);
            if (userProfile.voiceEnabled) {
                VoiceAssistant.speak(msg);
            }
            return;
        }

        console.log('Confirming item:', currentItem, 'with input:', cameraInput);
        const result = mockAIRecognition(currentItem.item, cameraInput);
        console.log('Recognition result:', result);

        if (result.status === 'success') {
            // Update list status
            setPackingList(prevList => prevList.map(item => 
                item.id === currentItem.id ? { ...item, packed: true } : item
            ));
            
            if (userProfile.voiceEnabled) {
                VoiceAssistant.speak(result.message);
            }
            Alert.alert('Success!', result.message);
        } else {
            if (userProfile.voiceEnabled) {
                VoiceAssistant.speak(result.message);
            }
            Alert.alert('Mismatch', result.message);
        }

        // Haptic Feedback for Reminders / Alerts
        if (userProfile.hapticEnabled !== false) {
            Vibration.vibrate(result.haptic_code);
        }

        stopCameraStream();
        setModalVisible(false);
        setCameraInput('');
        setCurrentItem(null);
    };

    const cancelConfirmation = () => {
        stopCameraStream();
        setModalVisible(false);
        setCameraInput('');
        setCurrentItem(null);
    };

    const addCustomItem = () => {
        if (!newItemName.trim()) {
            Alert.alert('Error', 'Please enter an item name');
            return;
        }

        const newItem = {
            id: `custom-${Date.now()}`,
            item: newItemName,
            packed: false,
            location: 'Custom Location',
            required: false,
            selected: true,
            category: newItemCategory
        };

        setPackingList(prevList => [...prevList, newItem]);
        if (userProfile.voiceEnabled) {
            VoiceAssistant.speak(`Added ${newItemName} to ${newItemCategory}`);
        }
        
        // Reset and close modal
        setNewItemName('');
        setNewItemCategory('Other Essentials');
        setShowAddItemModal(false);
        setAddItemVoiceMode('name');
    };

    const handleAddItemVoiceInput = () => {
        if (addItemVoiceMode === 'name' || addItemVoiceMode === 'waitingForName') {
            VoiceAssistant.speak('Please say the item name you want to add');
            setAddItemVoiceMode('waitingForName');
            
            VoiceAssistant.startListening((transcript, error) => {
                if (error) {
                    const msg = (error.message || '').toLowerCase();
                    if (msg.includes('permission') || msg.includes('denied') || msg.includes('blocked')) {
                        VoiceAssistant.speak('Microphone is blocked. Please allow mic access in your browser.');
                    } else {
                        VoiceAssistant.speak('Sorry, I could not hear you. Please try again.');
                    }
                    setAddItemVoiceMode('name');
                    return;
                }

                if (transcript) {
                    setNewItemName(transcript);
                    VoiceAssistant.speak(`Item name set to ${transcript}. Now, please say the category. For example, Medical, Clothing, Documents, or Other.`);
                    setAddItemVoiceMode('category');
                }
            });
        } else if (addItemVoiceMode === 'category') {
            VoiceAssistant.speak('Please say the category');
            
            VoiceAssistant.startListening((transcript, error) => {
                if (error) {
                    VoiceAssistant.speak('Sorry, I could not hear you. Keeping default category Other Essentials.');
                    addCustomItem();
                    return;
                }

                if (transcript) {
                    const categoryMap = {
                        'documents': 'Essential Documents',
                        'medical': 'Medical & Health',
                        'clothing': 'Clothing & Accessories',
                        'electronics': 'Electronics & Chargers',
                        'toiletries': 'Toiletries & Personal Care',
                        'food': 'Food & Beverages',
                        'mobility': 'Mobility Aids',
                        'visual': 'Visual Aids',
                        'hearing': 'Hearing Aids',
                        'other': 'Other Essentials'
                    };

                    let matched = false;
                    const lower = transcript.toLowerCase();
                    for (const [key, value] of Object.entries(categoryMap)) {
                        if (lower.includes(key)) {
                            setNewItemCategory(value);
                            VoiceAssistant.speak(`Category set to ${value}. Adding item.`);
                            matched = true;
                            break;
                        }
                    }

                    if (!matched) {
                        VoiceAssistant.speak(`Category not recognized. Using default category Other Essentials.`);
                    }
                    
                    setAddItemVoiceMode('name');
                    addCustomItem();
                } else {
                    addCustomItem();
                }
            });
        }
    };

    // Component for each list item
    const renderItem = ({ item }) => {
        const translatedItemName = currentTexts[item.item] || item.item;
        const translatedLocation = currentTexts[item.location] || item.location;
        const translatedCategory = currentTexts[item.category] || item.category;
        const translatedConfirmBtn = currentTexts.confirmButton || 'Confirm';
        const translatedConfirmedBtn = currentTexts.confirmedButton || 'Confirmed';
        const translatedPending = currentTexts.pendingStatus || 'Pending';
        const translatedConfirmed = currentTexts.confirmedStatus || 'Confirmed';
        const translatedRequired = currentTexts.requiredBadge || '*Required';

        return (
        <View style={[styles.itemContainer, item.packed && styles.packedItem, !item.selected && styles.unselectedItem]}>
            <TouchableOpacity 
                style={styles.selectCheckbox}
                onPress={() => toggleItemSelection(item.id)}
                accessibilityLabel={`${item.selected ? 'Deselect' : 'Select'} ${translatedItemName}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.selected }}
            >
                <View style={[styles.checkbox, item.selected && styles.checkboxSelected]}>
                    {item.selected && <Text style={styles.checkboxMark}>✓</Text>}
                </View>
            </TouchableOpacity>

            <View style={styles.itemInfo}>
                <Text style={[styles.itemText, !item.selected && styles.itemTextUnselected, item.packed && styles.itemTextPacked]} 
                      accessibilityLabel={translatedItemName + (item.packed ? ", Packed" : ", Unpacked") + (item.selected ? ", Selected" : ", Not selected")}>
                    {translatedItemName} {item.required && <Text style={styles.requiredBadge}>{translatedRequired}</Text>}
                </Text>
                <Text style={styles.itemLocation}>📍 {translatedLocation}</Text>
                <View style={[styles.statusBadge, item.packed ? styles.statusPacked : styles.statusUnpacked]}>
                    <Text style={styles.statusText}>
                        {item.packed ? `✅ ${translatedConfirmed}` : `❌ ${translatedPending}`}
                    </Text>
                </View>
            </View>
            
            {item.selected && (
                <TouchableOpacity 
                    style={[styles.confirmButton, item.packed && styles.confirmButtonConformed]}
                    onPress={() => {
                        if (!item.packed) {
                            console.log('Confirm button pressed for:', item);
                            // Directly mark as packed without visual confirmer
                            setPackingList(prevList => prevList.map(i => 
                                i.id === item.id ? { ...i, packed: true } : i
                            ));
                            if (userProfile.voiceEnabled) {
                                VoiceAssistant.speak(`${translatedItemName} confirmed as packed`);
                            }
                            if (userProfile.hapticEnabled !== false) {
                                Vibration.vibrate(100);
                            }
                        }
                    }}
                    onLongPress={() => {
                        if (userProfile.voiceEnabled) {
                            if (item.packed) {
                                VoiceAssistant.speak(`${translatedItemName} is already confirmed`);
                            } else {
                                VoiceAssistant.speak(`Press to confirm ${translatedItemName}`);
                            }
                        }
                    }}
                    disabled={item.packed}
                    accessibilityLabel={`${item.packed ? translatedConfirmedBtn : translatedConfirmBtn} ${translatedItemName}`}
                    accessibilityHint={item.packed ? 'Item already confirmed.' : 'Tap to confirm the item has been packed.'}
                >
                    <Text style={[styles.confirmButtonText, item.packed && styles.confirmButtonConformedText]}>
                        {item.packed ? `✓ ${translatedConfirmedBtn}` : `✓ ${translatedConfirmBtn}`}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
    };

    return (
        <View style={styles.container}>
            
            {/* Top Navigation Bar */}
            <View style={styles.topBar}>
            </View>
            
            {/* Top Navigation Bar */}
            <View style={styles.topBar}>
                <View style={styles.topBarLeft}>
                    <Text style={styles.userName}>👋 {userProfile.name || 'User'}</Text>
                </View>
                <View style={styles.topBarRight}>
                    <TouchableOpacity 
                        style={[styles.iconButton, styles.emergencyButton]}
                        onPress={() => {
                            if (userProfile.voiceEnabled) VoiceAssistant.speak('Emergency contacts');
                            onOpenEmergencyContacts && onOpenEmergencyContacts();
                        }}
                        onLongPress={() => VoiceAssistant.speak('Emergency contacts. Quick access to call or message family and services')}
                        accessibilityLabel="Emergency contacts"
                    >
                        <Text style={styles.iconButtonText}>🚨</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.iconButton}
                        onPress={() => {
                            if (userProfile.voiceEnabled) VoiceAssistant.speak('Add custom item');
                            setShowAddItemModal(true);
                        }}
                        onLongPress={() => VoiceAssistant.speak('Add a new item to the packing list')}
                        accessibilityLabel="Add custom item"
                    >
                        <Text style={styles.iconButtonText}>➕</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.iconButton}
                        onPress={() => {
                            if (userProfile.voiceEnabled) VoiceAssistant.speak('Settings');
                            onOpenCustomization && onOpenCustomization();
                        }}
                        onLongPress={() => VoiceAssistant.speak('Adjust accessibility, language, and packing preferences')}
                        accessibilityLabel="Open customization settings"
                    >
                        <Text style={styles.iconButtonText}>⚙️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.iconButton}
                        onPress={() => {
                            if (userProfile.voiceEnabled) VoiceAssistant.speak('Logout');
                            onLogout && onLogout();
                        }}
                        onLongPress={() => VoiceAssistant.speak('Logout and return to login screen')}
                        accessibilityLabel="Logout"
                    >
                        <Text style={styles.iconButtonText}>🚪</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.header}>📦 {currentTexts.packingTitle || 'Inclusive Packing List'}</Text>
                <Text style={styles.subHeader}>
                    {currentTexts.language || 'Language'}: <Text style={styles.boldText}>{userProfile.language || 'English'}</Text> | {currentTexts.style || 'Style'}: <Text style={styles.boldText}>{communicationStyle}</Text>
                </Text>
                
                {/* Travel Route Map */}
                {userProfile.travelFrom && userProfile.travelTo && (
                    <View style={styles.mapSection}>
                        <Text style={styles.mapHeader}>🗺️ Your Journey</Text>
                        <View style={styles.routeContainer}>
                            <View style={styles.routePoint}>
                                <Text style={styles.routeDot}>📍</Text>
                                <View style={styles.routeInfo}>
                                    <Text style={styles.routeLabel}>From</Text>
                                    <Text style={styles.routeLocation}>{userProfile.travelFrom}</Text>
                                </View>
                            </View>
                            <View style={styles.routeLine} />
                            <View style={styles.routePoint}>
                                <Text style={styles.routeDot}>🎯</Text>
                                <View style={styles.routeInfo}>
                                    <Text style={styles.routeLabel}>To</Text>
                                    <Text style={styles.routeLocation}>{userProfile.travelTo}</Text>
                                </View>
                            </View>
                        </View>
                        <TouchableOpacity 
                            style={styles.mapButton}
                            onPress={() => {
                                const mapsUrl = `https://www.google.com/maps/dir/${encodeURIComponent(userProfile.travelFrom)}/${encodeURIComponent(userProfile.travelTo)}`;
                                VoiceAssistant.speak('Opening directions in Google Maps');
                                // Open in new window/tab
                                if (typeof window !== 'undefined' && window.open) {
                                    window.open(mapsUrl, '_blank', 'noopener,noreferrer');
                                } else {
                                    window.location.href = mapsUrl;
                                }
                            }}
                        >
                            <Text style={styles.mapButtonText}>🧭 View in Maps</Text>
                        </TouchableOpacity>
                    </View>
                )}
                
                {/* Tab Navigation */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity 
                        style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
                        onPress={() => {
                            if (userProfile.voiceEnabled) VoiceAssistant.speak('Pending items');
                            setActiveTab('pending');
                        }}
                        onLongPress={() => VoiceAssistant.speak('Pending items tab')}
                    >
                        <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>
                            ⏳ Pending ({packingList.filter(item => item.selected && !item.packed).length})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.tab, activeTab === 'confirmed' && styles.activeTab]}
                        onPress={() => {
                            if (userProfile.voiceEnabled) VoiceAssistant.speak('Confirmed items');
                            setActiveTab('confirmed');
                        }}
                        onLongPress={() => VoiceAssistant.speak('Confirmed items tab')}
                    >
                        <Text style={[styles.tabText, activeTab === 'confirmed' && styles.activeTabText]}>
                            ✅ Confirmed ({packingList.filter(item => item.selected && item.packed).length})
                        </Text>
                    </TouchableOpacity>
                </View>
                
                {/* Display items based on active tab */}
                {(() => {
                    const pendingItems = packingList.filter(item => item.selected && !item.packed);
                    const confirmedItems = packingList.filter(item => item.selected && item.packed);
                    const itemsToShow = activeTab === 'pending' ? pendingItems : confirmedItems;
                    
                    return (
                        <>
                            {itemsToShow.length > 0 ? (
                                <View style={styles.sectionContainer}>
                                    {Object.entries(
                                        itemsToShow.reduce((acc, item) => {
                                            const cat = item.category || 'Other';
                                            if (!acc[cat]) acc[cat] = [];
                                            acc[cat].push(item);
                                            return acc;
                                        }, {})
                                    ).map(([category, items]) => (
                                        <View key={category} style={styles.categorySection}>
                                            <Text style={styles.categoryTitle}>{category}</Text>
                                            {items.map(item => renderItem({ item }))}
                                        </View>
                                    ))}
                                </View>
                            ) : (
                                <Text style={styles.emptyMessage}>
                                    {activeTab === 'pending' 
                                        ? 'No pending items. All items are confirmed!' 
                                        : 'No confirmed items yet. Start packing!'}
                                </Text>
                            )}
                        </>
                    );
                })()}

                {/* Voice Control Button */}
                <TouchableOpacity
                    style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
                    onPress={() => {
                        console.log('Voice button pressed. Current state:', isListening);
                        handleVoiceCommand();
                    }}
                    accessibilityLabel={isListening ? "Stop voice command" : "Start voice command"}
                >
                    <Text style={styles.voiceButtonIcon}>🎤</Text>
                    <Text style={styles.voiceButtonText}>
                        {isListening ? 'Listening...' : 'Voice Command'}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.voiceHint}>
                    Say: "Show list", "Confirm passport", "Open settings", or "Help"
                </Text>

                <Text style={styles.footerNote}>
                    *Note: AI Object Recognition and Haptic Feedback are active.
                </Text>
            </ScrollView>

            {/* Modal for Visual Confirmer */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={cancelConfirmation}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Visual Confirmer</Text>
                        <Text style={styles.modalText}>
                            {currentItem ? `Hold up your ${currentItem.item} to the camera or enter its name below.` : ''}
                        </Text>

                        <View style={styles.cameraContainer}>
                            {cameraStream ? (
                                <View style={styles.videoWrapper}>
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            transform: 'scaleX(-1)', // Mirror mode
                                        }}
                                    />
                                    <View style={styles.cameraOverlay}>
                                        <Text style={styles.cameraLiveText}>📹 LIVE</Text>
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.cameraPlaceholder}>
                                    <Text style={styles.cameraIcon}>📷</Text>
                                    <Text style={styles.cameraText}>Camera Starting...</Text>
                                    <Text style={styles.cameraSubtext}>Allow camera access when prompted</Text>
                                </View>
                            )}
                        </View>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Enter item name to confirm"
                            value={cameraInput}
                            onChangeText={setCameraInput}
                            autoFocus={!userProfile.cameraEnabled}
                        />

                        <TouchableOpacity
                            style={styles.voiceInputButton}
                            onPress={() => {
                                VoiceAssistant.speak('Please say the item name');
                                VoiceAssistant.startListening((transcript) => {
                                    if (transcript) {
                                        setCameraInput(transcript);
                                    }
                                });
                            }}
                            accessibilityLabel="Use voice input"
                        >
                            <Text style={styles.voiceInputButtonText}>🎤 Use Voice Input</Text>
                        </TouchableOpacity>
                        
                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={cancelConfirmation}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.confirmModalButton]}
                                onPress={handleConfirmation}
                            >
                                <Text style={styles.confirmModalButtonText}>Confirm</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal for Adding Custom Items */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showAddItemModal}
                onRequestClose={() => setShowAddItemModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>➕ Add Custom Item</Text>
                        
                        <Text style={styles.label}>Item Name:</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Enter item name"
                                value={newItemName}
                                onChangeText={setNewItemName}
                                autoFocus={true}
                            />
                            {userProfile.voiceEnabled && (
                                <TouchableOpacity 
                                    style={[styles.button, { paddingVertical: 8, paddingHorizontal: 10 }]}
                                    onPress={handleAddItemVoiceInput}
                                >
                                    <Text style={styles.buttonText}>🎤</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <Text style={styles.label}>Category:</Text>
                        <ScrollView style={styles.categoryPicker}>
                            {[
                                'Essential Documents',
                                'Medical & Health',
                                'Clothing & Accessories',
                                'Electronics & Chargers',
                                'Toiletries & Personal Care',
                                'Food & Beverages',
                                'Mobility Aids',
                                'Visual Aids',
                                'Hearing Aids',
                                'Other Essentials'
                            ].map((category) => (
                                <TouchableOpacity
                                    key={category}
                                    style={[
                                        styles.categoryOption,
                                        newItemCategory === category && styles.categoryOptionSelected
                                    ]}
                                    onPress={() => {
                                        setNewItemCategory(category);
                                        if (userProfile.voiceEnabled) {
                                            VoiceAssistant.speak(`Selected ${category}`);
                                        }
                                    }}
                                >
                                    <Text style={[
                                        styles.categoryOptionText,
                                        newItemCategory === category && styles.categoryOptionTextSelected
                                    ]}>
                                        {category}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={[styles.button, styles.cancelButton]} 
                                onPress={() => {
                                    setNewItemName('');
                                    setNewItemCategory('Other Essentials');
                                    setShowAddItemModal(false);
                                }}
                            >
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.button, styles.confirmButton]} 
                                onPress={addCustomItem}
                            >
                                <Text style={styles.buttonText}>Add Item</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000015', // Dark space blue
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        paddingTop: 10,
        backgroundColor: 'rgba(0, 0, 21, 0.5)', // Semi-transparent
    },
    topBarLeft: {
        flex: 1,
    },
    topBarRight: {
        flexDirection: 'row',
        gap: 10,
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    iconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 20,
    },
    emergencyButton: {
        backgroundColor: 'rgba(255,0,0,0.3)',
    },
    iconButtonText: {
        fontSize: 20,
    },
    scrollContent: {
        padding: 20,
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#fff',
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    subHeader: {
        fontSize: 16,
        color: '#f0f0f0',
        marginBottom: 20,
        textAlign: 'center',
    },
    categorySection: {
        marginBottom: 25,
    },
    categoryTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10,
        paddingLeft: 5,
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        padding: 10,
        borderRadius: 8,
        overflow: 'hidden',
    },
    boldText: {
        fontWeight: 'bold',
        color: '#007bff',
    },
    list: {
        paddingBottom: 20,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        marginVertical: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 5,
    },
    packedItem: {
        backgroundColor: '#e6ffe6',
        borderColor: '#00cc00',
    },
    itemInfo: {
        flex: 1,
        marginRight: 10,
    },
    itemText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
    },
    itemLocation: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    statusPacked: {
        backgroundColor: '#00cc00',
    },
    statusUnpacked: {
        backgroundColor: '#ff6b6b',
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    confirmButton: {
        backgroundColor: '#28a745',
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 8,
        shadowColor: '#28a745',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    confirmButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
    voiceButton: {
        backgroundColor: '#667eea',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        borderRadius: 30,
        marginTop: 20,
        marginBottom: 10,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    voiceButtonActive: {
        backgroundColor: '#ff6b6b',
    },
    voiceButtonIcon: {
        fontSize: 24,
        marginRight: 10,
    },
    voiceButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    voiceHint: {
        marginTop: 10,
        marginBottom: 15,
        fontSize: 13,
        color: '#667eea',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    footerNote: {
        marginTop: 20,
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#1a1a2e',
        borderRadius: 15,
        padding: 25,
        width: '85%',
        maxWidth: 400,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 1,
        borderColor: 'rgba(102, 126, 234, 0.5)',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 15,
        textAlign: 'center',
    },
    modalText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: 'rgba(102, 126, 234, 0.5)',
        borderRadius: 10,
        padding: 15,
        fontSize: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: '#fff',
        marginBottom: 15,
    },
    cameraContainer: {
        height: 250,
        borderRadius: 12,
        backgroundColor: '#000',
        marginBottom: 20,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#00d4ff',
    },
    videoWrapper: {
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    cameraOverlay: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255, 0, 0, 0.8)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    cameraLiveText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    cameraPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    cameraIcon: {
        fontSize: 48,
        marginBottom: 10,
    },
    cameraText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#667eea',
        marginBottom: 5,
    },
    cameraSubtext: {
        fontSize: 12,
        color: '#999',
        fontStyle: 'italic',
    },
    cameraNote: {
        fontSize: 10,
        color: '#999',
        marginTop: 5,
        fontStyle: 'italic',
    },
    cameraDisabledBox: {
        backgroundColor: '#ffe0e0',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
        borderWidth: 2,
        borderColor: '#ff6b6b',
    },
    cameraDisabledText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#cc0000',
        marginBottom: 5,
    },
    cameraDisabledSubtext: {
        fontSize: 12,
        color: '#666',
    },
    voiceInputButton: {
        padding: 12,
        borderRadius: 8,
        backgroundColor: 'rgba(102, 126, 234, 0.5)',
        alignItems: 'center',
        marginBottom: 20,
    },
    voiceInputButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: 'rgba(255, 107, 107, 0.3)',
        marginRight: 10,
    },
    cancelButtonText: {
        color: '#ff6b6b',
        fontWeight: 'bold',
    },
    selectCheckbox: {
        padding: 5,
        marginRight: 10,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderWidth: 2,
        borderColor: '#667eea',
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    checkboxSelected: {
        backgroundColor: '#667eea',
    },
    checkboxMark: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    unselectedItem: {
        opacity: 0.5,
    },
    itemTextUnselected: {
        color: '#999',
        textDecorationLine: 'line-through',
    },
    requiredBadge: {
        fontSize: 10,
        color: '#ff6b6b',
        fontWeight: 'bold',
        backgroundColor: '#ffe0e0',
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: 3,
    },
    confirmModalButton: {
        backgroundColor: '#007bff',
    },
    confirmModalButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    sectionContainer: {
        marginBottom: 25,
    },
    sectionHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        backgroundColor: 'rgba(102, 126, 234, 0.3)',
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#667eea',
    },
    emptyMessage: {
        fontSize: 16,
        color: '#999',
        textAlign: 'center',
        marginTop: 30,
        marginBottom: 30,
        fontStyle: 'italic',
    },
    confirmButtonConformed: {
        backgroundColor: '#28a745',
        opacity: 0.6,
    },
    confirmButtonConformedText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    itemTextPacked: {
        color: '#28a745',
        textDecorationLine: 'line-through',
    },
    mapSection: {
        backgroundColor: 'rgba(0, 212, 255, 0.1)',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        borderWidth: 2,
        borderColor: '#00d4ff',
    },
    mapHeader: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#00d4ff',
        marginBottom: 15,
        textAlign: 'center',
    },
    routeContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
    },
    routePoint: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10,
    },
    routeDot: {
        fontSize: 28,
        marginRight: 15,
    },
    routeInfo: {
        flex: 1,
    },
    routeLabel: {
        fontSize: 12,
        color: '#666',
        marginBottom: 3,
    },
    routeLocation: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0d1b3e',
    },
    routeLine: {
        width: 3,
        height: 30,
        backgroundColor: '#00d4ff',
        marginLeft: 13,
        marginVertical: -5,
    },
    mapButton: {
        backgroundColor: '#00d4ff',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 25,
        alignItems: 'center',
        shadowColor: '#00d4ff',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 5,
    },
    mapButtonText: {
        color: '#0a0e27',
        fontSize: 16,
        fontWeight: 'bold',
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0d1b3e',
        marginTop: 15,
        marginBottom: 5,
    },
    categoryPicker: {
        maxHeight: 200,
        marginVertical: 10,
    },
    categoryOption: {
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#f0f0f0',
        marginVertical: 4,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    categoryOptionSelected: {
        backgroundColor: '#00d4ff',
        borderColor: '#0d1b3e',
    },
    categoryOptionText: {
        fontSize: 14,
        color: '#333',
    },
    categoryOptionTextSelected: {
        fontWeight: 'bold',
        color: '#0d1b3e',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        padding: 4,
        marginVertical: 15,
        marginHorizontal: 10,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeTab: {
        backgroundColor: '#00d4ff',
        shadowColor: '#00d4ff',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    activeTabText: {
        color: '#0d1b3e',
        fontWeight: 'bold',
    },
});

export default PackingScreen;