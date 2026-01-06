// LoginScreen.jsx - Login and Authentication
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ScrollView,
    Dimensions,
    Linking,
} from 'react-native';
import VoiceAssistant from './VoiceAssistant';
import { languageManager } from './LanguageConfig';

// Animated Stars Component
const AnimatedStars = () => {
    const windowHeight = Dimensions.get('window').height;
    const stars = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.5,
    }));

    return (
        <View style={styles.starsContainer}>
            {stars.map(star => (
                <View
                    key={star.id}
                    style={[
                        styles.star,
                        {
                            left: `${star.left}%`,
                            top: `${star.top}%`,
                            width: star.size,
                            height: star.size,
                            opacity: star.opacity,
                        },
                    ]}
                />
            ))}
        </View>
    );
};

const LoginScreen = ({ onLogin }) => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [activeField, setActiveField] = useState('userId'); // 'userId' or 'password'
    const [autoVoiceEnabled, setAutoVoiceEnabled] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    const [cameraPermission, setCameraPermission] = useState(false);
    const [travelFrom, setTravelFrom] = useState('');
    const [travelTo, setTravelTo] = useState('');
    const [emergencyContacts, setEmergencyContacts] = useState([
        { name: '', phone: '' }, // Empty slot for user to add custom contact
    ]);
    const [disabilityTypes, setDisabilityTypes] = useState({
        mobility: false,
        visual: false,
        hearing: false,
        cognitive: false,
        chronic: false,
        speech: false,
        dexterity: false,
        sensory: false,
        mentalHealth: false,
        other: false
    });
    const [currentTexts, setCurrentTexts] = useState(() => languageManager.getAllText());

    // Auto-enable voice when visual impairment is selected and keep it on
    useEffect(() => {
        if (disabilityTypes.visual && !autoVoiceEnabled) {
            setAutoVoiceEnabled(true);
            VoiceAssistant.speak('Voice control enabled for visual support');
        }
    }, [disabilityTypes.visual, autoVoiceEnabled]);

    useEffect(() => {
        // Welcome voice message
        VoiceAssistant.setLanguage(selectedLanguage);
        languageManager.setLanguage(selectedLanguage);
        setCurrentTexts(languageManager.getAllText());
        VoiceAssistant.speak(languageManager.getText('loginWelcome', 'Welcome to Disability Travel Assistant. Please enter your credentials or continue as guest.'));
    }, [selectedLanguage]);

    // Update language when user selects a different language
    const handleLanguageChange = (language) => {
        setSelectedLanguage(language);
        languageManager.setLanguage(language);
        VoiceAssistant.setLanguage(language);
        setCurrentTexts(languageManager.getAllText());
        VoiceAssistant.speak(languageManager.getText('languageChanged', `Language changed to ${language}`));
    };

    const toggleDisabilityType = (type) => {
        const isChecked = !disabilityTypes[type];
        setDisabilityTypes(prev => ({ ...prev, [type]: isChecked }));
        if (type === 'visual' && isChecked && !autoVoiceEnabled) {
            setAutoVoiceEnabled(true);
            VoiceAssistant.speak('Voice control enabled for visual support');
        } else {
            VoiceAssistant.speak(isChecked ? `${type} selected` : `${type} unselected`);
        }
    };

    const handleDisabilityVoiceInput = () => {
        if (isListening) {
            VoiceAssistant.stopListening();
            setIsListening(false);
            return;
        }

        VoiceAssistant.speak('Please say the disability type you need. For example, say mobility, visual, hearing, cognitive, chronic, speech, dexterity, sensory, mental health, or other.');
        setIsListening(true);
        setActiveField('disability');

        VoiceAssistant.startListening((transcript, error) => {
            setIsListening(false);
            
            if (error) {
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

            if (transcript) {
                const lower = transcript.toLowerCase();
                const typeMap = {
                    'mobility': 'mobility',
                    'visual': 'visual',
                    'hearing': 'hearing',
                    'cognitive': 'cognitive',
                    'chronic': 'chronic',
                    'speech': 'speech',
                    'dexterity': 'dexterity',
                    'sensory': 'sensory',
                    'mental health': 'mentalHealth',
                    'mental': 'mentalHealth',
                    'anxiety': 'mentalHealth',
                    'other': 'other'
                };

                let matched = false;
                for (const [key, value] of Object.entries(typeMap)) {
                    if (lower.includes(key)) {
                        toggleDisabilityType(value);
                        matched = true;
                        break;
                    }
                }

                if (!matched) {
                    VoiceAssistant.speak('I did not recognize that disability type. Please try again.');
                }
            }
        });
    };

    const addEmergencyContact = () => {
        setEmergencyContacts([...emergencyContacts, { name: '', phone: '' }]);
        VoiceAssistant.speak('New emergency contact slot added');
    };

    const removeEmergencyContact = (index) => {
        if (emergencyContacts.length > 1) {
            setEmergencyContacts(emergencyContacts.filter((_, i) => i !== index));
            VoiceAssistant.speak('Emergency contact removed');
        }
    };

    const updateEmergencyContact = (index, field, value) => {
        const updated = [...emergencyContacts];
        if (field === 'phone') {
            // Allow only numbers and limit to 10 digits
            const numericValue = value.replace(/[^0-9]/g, '');
            if (numericValue.length <= 10) {
                updated[index][field] = numericValue;
            }
        } else {
            updated[index][field] = value;
        }
        setEmergencyContacts(updated);
    };

    const handleLogin = () => {
        if (!userId.trim()) {
            const message = 'Please enter your User ID';
            Alert.alert('Error', message);
            VoiceAssistant.speak(message);
            return;
        }

        const selectedDisabilities = Object.keys(disabilityTypes).filter(key => disabilityTypes[key]);
        if (selectedDisabilities.length === 0) {
            const message = 'Please select at least one disability type to personalize your experience.';
            Alert.alert('Disability Type Required', message);
            VoiceAssistant.speak(message);
            return;
        }

        // Validate emergency contact phone numbers
        const invalidContact = emergencyContacts.find(
            contact => contact.phone.trim() && contact.phone.trim().length !== 10
        );

        if (invalidContact) {
            const message = `Please enter a valid 10-digit phone number for ${invalidContact.name || 'a contact'}.`;
            Alert.alert('Invalid Phone Number', message);
            VoiceAssistant.speak(message);
            return;
        }

        // Simulate authentication
        setIsLoading(true);
        VoiceAssistant.speak('Logging in, please wait');
        setTimeout(() => {
            setIsLoading(false);
            VoiceAssistant.speak(`Welcome ${userId === '927624BAD059' ? 'back' : ''}`);
            // Pass user info to parent
            onLogin({
                userId: userId.trim(),
                name: userId === '927624BAD059' ? 'Monika' : 'User',
                disabilityTypes: selectedDisabilities,
                autoVoiceEnabled: autoVoiceEnabled,
                language: selectedLanguage,
                cameraPermission: cameraPermission,
                emergencyContacts: emergencyContacts.filter(contact => contact.name.trim() !== '' || contact.phone.trim() !== ''),
                travelFrom: travelFrom.trim(),
                travelTo: travelTo.trim(),
            });
        }, 1000);
    };

    const handleGuestLogin = () => {
        VoiceAssistant.speak('Continuing as guest user with default settings');
        onLogin({
            userId: '927624BAD059',
            name: 'Guest User',
            isGuest: true,
            disabilityTypes: ['mobility', 'visual'], // Default for guest
        });
    };

    const handleVoiceInput = (field, contactIndex = null) => {
        if (isListening) {
            VoiceAssistant.stopListening();
            setIsListening(false);
            return;
        }

        setActiveField(field);
        let fieldName = '';
        if (field === 'userId') fieldName = 'User ID';
        else if (field === 'password') fieldName = 'Password';
        else if (field === 'travelFrom') fieldName = 'Travel from location';
        else if (field === 'travelTo') fieldName = 'Travel to destination';
        else if (field.startsWith('contact-name')) fieldName = `Contact ${contactIndex + 1} name`;
        else if (field.startsWith('contact-phone')) fieldName = `Contact ${contactIndex + 1} phone number`;
        
        VoiceAssistant.speak(`Please say your ${fieldName}`);
        setIsListening(true);

        VoiceAssistant.startListening((transcript, error) => {
            setIsListening(false);
            
            if (error) {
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

            if (transcript) {
                if (field === 'userId') {
                    setUserId(transcript);
                    VoiceAssistant.speak(`User ID set to ${transcript}`);
                } else if (field === 'password') {
                    setPassword(transcript);
                    VoiceAssistant.speak('Password entered');
                } else if (field === 'travelFrom') {
                    setTravelFrom(transcript);
                    VoiceAssistant.speak(`Travel from ${transcript}`);
                } else if (field === 'travelTo') {
                    setTravelTo(transcript);
                    VoiceAssistant.speak(`Travel to ${transcript}`);
                } else if (field.startsWith('contact-name')) {
                    updateEmergencyContact(contactIndex, 'name', transcript);
                    VoiceAssistant.speak(`Contact name set to ${transcript}`);
                } else if (field.startsWith('contact-phone')) {
                    const digits = transcript.replace(/[^0-9]/g, '');
                    if (digits.length === 10) {
                        updateEmergencyContact(contactIndex, 'phone', digits);
                        VoiceAssistant.speak(`Phone number set to ${digits}`);
                    } else {
                        VoiceAssistant.speak('Please say a 10-digit phone number');
                    }
                }
            }
        });
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.background}>
            </View>
            <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoIcon}>🌍</Text>
                        <Text style={styles.logoSubIcon}>♿</Text>
                    </View>
                    <Text style={styles.title}>Accessible Journey</Text>
                    <Text style={styles.subtitle}>Travel Companion for Everyone</Text>
                </View>

                <View style={styles.form}>
                    <Text style={styles.label}>{currentTexts.userIdLabel || 'User ID'}</Text>
                    <View style={styles.inputRow}>
                        <TextInput
                            style={styles.input}
                            placeholder={currentTexts.userIdPlaceholder || "Enter your User ID"}
                            value={userId}
                            onChangeText={setUserId}
                               onFocus={() => VoiceAssistant.speak(currentTexts.userIdFocus || 'User ID field selected')}
                            autoCapitalize="none"
                            accessibilityLabel="User ID input"
                            accessibilityHint="Enter your unique user identification"
                        />
                        <TouchableOpacity 
                            style={[styles.voiceMiniButton, isListening && activeField === 'userId' && styles.voiceMiniButtonActive]}
                            onPress={() => handleVoiceInput('userId')}
                            accessibilityLabel="Voice input for User ID"
                        >
                            <Text style={styles.voiceMiniIcon}>🎤</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.label}>{currentTexts.passwordLabel || 'Password (Optional for Demo)'}</Text>
                    <View style={styles.inputRow}>
                        <TextInput
                            style={styles.input}
                            placeholder={currentTexts.passwordPlaceholder || "Enter password"}
                            value={password}
                            onChangeText={setPassword}
                               onFocus={() => VoiceAssistant.speak(currentTexts.passwordFocus || 'Password field selected')}
                            secureTextEntry
                            accessibilityLabel="Password input"
                        />
                        <TouchableOpacity 
                            style={[styles.voiceMiniButton, isListening && activeField === 'password' && styles.voiceMiniButtonActive]}
                            onPress={() => handleVoiceInput('password')}
                            accessibilityLabel="Voice input for Password"
                        >
                            <Text style={styles.voiceMiniIcon}>🎤</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.travelSection}>
                        <Text style={styles.sectionTitle}>🗺️ {currentTexts.travelSectionTitle || 'Travel Destination:'}</Text>
                        <View style={styles.inputRow}>
                            <TextInput
                                style={[styles.input, styles.travelInput]}
                                placeholder={currentTexts.fromPlaceholder || "From (City/Location)"}
                                value={travelFrom}
                                onChangeText={setTravelFrom}
                                onFocus={() => VoiceAssistant.speak(currentTexts.fromFocus || 'From field selected')}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity 
                                style={[styles.voiceMiniButton, isListening && activeField === 'travelFrom' && styles.voiceMiniButtonActive]}
                                onPress={() => handleVoiceInput('travelFrom')}
                                accessibilityLabel="Voice input for travel from"
                            >
                                <Text style={styles.voiceMiniIcon}>🎤</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.travelArrow}>→</Text>
                        <View style={styles.inputRow}>
                            <TextInput
                                style={[styles.input, styles.travelInput]}
                                placeholder={currentTexts.toPlaceholder || "To (City/Location)"}
                                value={travelTo}
                                onChangeText={setTravelTo}
                                onFocus={() => VoiceAssistant.speak(currentTexts.toFocus || 'To field selected')}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity 
                                style={[styles.voiceMiniButton, isListening && activeField === 'travelTo' && styles.voiceMiniButtonActive]}
                                onPress={() => handleVoiceInput('travelTo')}
                                accessibilityLabel="Voice input for travel to"
                            >
                                <Text style={styles.voiceMiniIcon}>🎤</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.labelRow}>
                        <Text style={styles.label}>{currentTexts.disabilityLabel || 'Select Your Disability Type(s):'}</Text>
                        <TouchableOpacity 
                            style={[styles.voiceMiniButton, isListening && activeField === 'disability' && styles.voiceMiniButtonActive]}
                            onPress={handleDisabilityVoiceInput}
                            accessibilityLabel="Voice input for disability selection"
                        >
                            <Text style={styles.voiceMiniIcon}>🎤</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.autoVoiceSection}>
                        <Text style={styles.sectionSubtitle}>{currentTexts.disabilitySubtext || 'This helps personalize your packing list or use voice button'}</Text>
                        
                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('mobility')}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.mobilityHint || 'Toggle mobility support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.mobility }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.mobility && styles.checkboxChecked]}>
                                {disabilityTypes.mobility && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>{currentTexts.mobilityLabel || 'Mobility (Wheelchair, Walker, Cane)'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('visual')}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.visualHint || 'Toggle visual impairment support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.visual }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.visual && styles.checkboxChecked]}>
                                {disabilityTypes.visual && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>{currentTexts.visualLabel || 'Visual Impairment'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('hearing')}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.hearingHint || 'Toggle hearing impairment support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.hearing }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.hearing && styles.checkboxChecked]}>
                                {disabilityTypes.hearing && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>{currentTexts.hearingLabel || 'Hearing Impairment'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('cognitive')}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.cognitiveHint || 'Toggle cognitive support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.cognitive }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.cognitive && styles.checkboxChecked]}>
                                {disabilityTypes.cognitive && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>{currentTexts.cognitiveLabel || 'Cognitive (Memory, Focus)'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('chronic')}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.chronicHint || 'Toggle chronic illness support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.chronic }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.chronic && styles.checkboxChecked]}>
                                {disabilityTypes.chronic && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>{currentTexts.chronicLabel || 'Chronic Illness (Diabetes, Heart)'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('speech')}
                            onLongPress={() => VoiceAssistant.speak('Toggle speech impairment support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.speech }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.speech && styles.checkboxChecked]}>
                                {disabilityTypes.speech && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>Speech Impairment</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('dexterity')}
                            onLongPress={() => VoiceAssistant.speak('Toggle dexterity limitation support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.dexterity }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.dexterity && styles.checkboxChecked]}>
                                {disabilityTypes.dexterity && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>Dexterity Limitations (Fine Motor)</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('sensory')}
                            onLongPress={() => VoiceAssistant.speak('Toggle sensory processing support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.sensory }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.sensory && styles.checkboxChecked]}>
                                {disabilityTypes.sensory && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>Sensory Processing</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('mentalHealth')}
                            onLongPress={() => VoiceAssistant.speak('Toggle mental health support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.mentalHealth }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.mentalHealth && styles.checkboxChecked]}>
                                {disabilityTypes.mentalHealth && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>Mental Health (Anxiety, PTSD)</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.checkboxRow} 
                            onPress={() => toggleDisabilityType('other')}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.otherHint || 'Toggle other disability support')}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: disabilityTypes.other }}
                        >
                            <View style={[styles.checkbox, disabilityTypes.other && styles.checkboxChecked]}>
                                {disabilityTypes.other && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>{currentTexts.otherLabel || 'Other'}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.languageSection}>
                        <Text style={styles.sectionTitle}>🌐 {currentTexts.languageLabel || 'Select Language:'}</Text>
                        <View style={styles.languageGrid}>
                            {['English', 'Spanish', 'French', 'German', 'Hindi', 'Tamil'].map(lang => (
                                <TouchableOpacity
                                    key={lang}
                                    style={[styles.languageButton, selectedLanguage === lang && styles.languageButtonSelected]}
                                    onPress={() => handleLanguageChange(lang)}
                                    onLongPress={() => VoiceAssistant.speak(`Language ${lang}`)}
                                >
                                    <Text style={[styles.languageButtonText, selectedLanguage === lang && styles.languageButtonTextSelected]}>
                                        {lang}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.cameraPermissionSection}>
                        <TouchableOpacity 
                            style={styles.permissionRow} 
                            onPress={() => {
                                setCameraPermission(!cameraPermission);
                                VoiceAssistant.speak(cameraPermission ? currentTexts.cameraDisabled || 'Camera access disabled' : currentTexts.cameraEnabled || 'Camera access enabled for visual confirmation');
                            }}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.cameraHint || 'Toggle camera access for item verification')}
                            accessibilityRole="switch"
                            accessibilityState={{ checked: cameraPermission }}
                        >
                            <View style={styles.permissionInfo}>
                                <Text style={styles.permissionLabel}>📷 {currentTexts.cameraLabel || 'Camera Access'}</Text>
                                <Text style={styles.permissionSubtext}>{currentTexts.cameraSubtext || 'Allow camera for item verification'}</Text>
                            </View>
                            <View style={[styles.toggleSwitch, cameraPermission && styles.toggleSwitchActive]}>
                                <View style={[styles.toggleThumb, cameraPermission && styles.toggleThumbActive]} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.autoVoiceSection}>
                        <TouchableOpacity 
                            style={styles.autoVoiceRow} 
                            onPress={() => {
                                if (autoVoiceEnabled && disabilityTypes.visual) {
                                    VoiceAssistant.speak(currentTexts.voiceRequired || 'Voice control is required for visual support');
                                    return;
                                }
                                setAutoVoiceEnabled(!autoVoiceEnabled);
                                VoiceAssistant.speak(autoVoiceEnabled ? (currentTexts.voiceDisabled || 'Auto voice disabled') : (currentTexts.voiceEnabled || 'Auto voice enabled. Voice commands will activate automatically.'));
                            }}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.voiceHint || 'Toggle continuous voice listening')}
                            accessibilityRole="switch"
                            accessibilityState={{ checked: autoVoiceEnabled }}
                        >
                            <View style={styles.autoVoiceInfo}>
                                <Text style={styles.autoVoiceLabel}>🎤 {currentTexts.voiceLabel || 'Auto Voice Commands'}</Text>
                                <Text style={styles.autoVoiceSubtext}>{currentTexts.voiceSubtext || 'Enable continuous voice listening'}</Text>
                            </View>
                            <View style={[styles.toggleSwitch, autoVoiceEnabled && styles.toggleSwitchActive]}>
                                <View style={[styles.toggleThumb, autoVoiceEnabled && styles.toggleThumbActive]} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Emergency Contacts Section */}
                    <View style={styles.emergencyContactsSection}>
                        <Text style={styles.sectionTitle}>👨‍👩‍👧‍👦 {currentTexts.emergencyContactsTitle || 'Emergency Family Contacts'}</Text>
                        <Text style={styles.emergencyContactsNote}>{currentTexts.emergencyContactsNote || 'Add your family emergency contacts (optional)'}</Text>
                        {emergencyContacts.map((contact, index) => (
                            <View key={index} style={styles.contactContainer}>
                                <View style={styles.contactInputs}>
                                    <View style={styles.inputRow}>
                                        <TextInput
                                            style={[styles.contactInput, styles.contactNameInput]}
                                            placeholder={currentTexts.contactNamePlaceholder || "Name"}
                                            value={contact.name}
                                            onChangeText={(value) => updateEmergencyContact(index, 'name', value)}
                                            placeholderTextColor="#999"
                                            onFocus={() => VoiceAssistant.speak(`Contact ${index + 1} name field selected`)}
                                        />
                                        <TouchableOpacity 
                                            style={[styles.voiceMiniButton, styles.contactVoiceButton, isListening && activeField === `contact-name-${index}` && styles.voiceMiniButtonActive]}
                                            onPress={() => handleVoiceInput(`contact-name-${index}`, index)}
                                            accessibilityLabel={`Voice input for contact ${index + 1} name`}
                                        >
                                            <Text style={styles.voiceMiniIcon}>🎤</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={styles.inputRow}>
                                        <TextInput
                                            style={[styles.contactInput, styles.contactPhoneInput]}
                                            placeholder={currentTexts.contactPhonePlaceholder || "Phone Number (10 digits)"}
                                            value={contact.phone}
                                            onChangeText={(value) => updateEmergencyContact(index, 'phone', value)}
                                            placeholderTextColor="#999"
                                            keyboardType="numeric"
                                            maxLength={10}
                                            onFocus={() => VoiceAssistant.speak(`Contact ${index + 1} phone field selected`)}
                                        />
                                        <TouchableOpacity 
                                            style={[styles.voiceMiniButton, styles.contactVoiceButton, isListening && activeField === `contact-phone-${index}` && styles.voiceMiniButtonActive]}
                                            onPress={() => handleVoiceInput(`contact-phone-${index}`, index)}
                                            accessibilityLabel={`Voice input for contact ${index + 1} phone`}
                                        >
                                            <Text style={styles.voiceMiniIcon}>🎤</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                <View style={styles.contactActionsRow}>
                                    {contact.phone && contact.phone.length === 10 && (
                                        <TouchableOpacity 
                                            style={styles.callContactButton}
                                            onPress={() => {
                                                VoiceAssistant.speak(`Calling ${contact.name || 'contact'}`);
                                                Linking.openURL(`tel:${contact.phone}`).catch(() => Alert.alert('Error', 'Could not open phone dialer'));
                                            }}
                                            onLongPress={() => VoiceAssistant.speak(`Call ${contact.name || 'contact'}`)}
                                        >
                                            <Text style={styles.callContactText}>📞 {currentTexts.callButton || 'Call'}</Text>
                                        </TouchableOpacity>
                                    )}

                                    {emergencyContacts.length > 1 && (
                                        <TouchableOpacity 
                                            style={styles.removeContactButton}
                                            onPress={() => removeEmergencyContact(index)}
                                            onLongPress={() => VoiceAssistant.speak(currentTexts.removeButton || 'Remove contact')}
                                        >
                                            <Text style={styles.removeContactText}>✕</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        ))}
                        <TouchableOpacity 
                            style={styles.addContactButton} 
                            onPress={addEmergencyContact}
                            onLongPress={() => VoiceAssistant.speak(currentTexts.addContactButton || 'Add family contact')}
                        >
                            <Text style={styles.addContactText}>+ {currentTexts.addContactLabel || 'Add Family Contact'}</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, isLoading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        onLongPress={() => VoiceAssistant.speak(currentTexts.loginHint || 'Login with your entered details')}
                        disabled={isLoading}
                        accessibilityLabel="Login button"
                        accessibilityHint="Tap to login with your credentials"
                    >
                        <Text style={styles.loginButtonText}>
                            {isLoading ? (currentTexts.loginLoading || 'Logging in...') : (currentTexts.loginButton || 'Login')}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.guestButton}
                        onPress={handleGuestLogin}
                        onLongPress={() => VoiceAssistant.speak(currentTexts.guestHint || 'Continue as guest without entering details')}
                        accessibilityLabel="Continue as guest"
                    >
                        <Text style={styles.guestButtonText}>{currentTexts.guestButton || 'Continue as Guest'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0e27',
    },
    background: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#0a0e27',
        zIndex: 0,
    },
    starsContainer: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundColor: '#0a0e27',
    },
    star: {
        position: 'absolute',
        backgroundColor: '#ffffff',
        borderRadius: 50,
        shadowColor: '#ffffff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 3,
        elevation: 10,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingVertical: 20,
        zIndex: 10,
    },
    content: {
        justifyContent: 'center',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        position: 'relative',
        width: 120,
        height: 120,
        marginBottom: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoIcon: {
        fontSize: 80,
        color: '#00d4ff',
        textShadowColor: 'rgba(0, 212, 255, 0.5)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 15,
    },
    logoSubIcon: {
        position: 'absolute',
        fontSize: 40,
        color: '#ffeb3b',
        bottom: 5,
        right: 5,
        textShadowColor: 'rgba(255, 235, 59, 0.5)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    icon: {
        fontSize: 80,
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#00d4ff',
        textAlign: 'center',
        marginBottom: 10,
        textShadowColor: 'rgba(0, 212, 255, 0.5)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#fff',
        textAlign: 'center',
        fontWeight: '600',
    },
    form: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 20,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.8,
        shadowRadius: 25,
        elevation: 20,
        borderWidth: 2,
        borderColor: '#00d4ff',
    },
    label: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0d1b3e',
        marginBottom: 8,
        marginTop: 10,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        marginTop: 10,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 15,
    },
    input: {
        flex: 1,
        borderWidth: 2,
        borderColor: '#0d1b3e',
        borderRadius: 10,
        padding: 15,
        fontSize: 16,
        backgroundColor: '#fff',
        color: '#0d1b3e',
    },
    voiceMiniButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#00d4ff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#00d4ff',
        shadowOpacity: 0.5,
        shadowRadius: 5,
    },
    voiceMiniButtonActive: {
        backgroundColor: '#ff4081',
    },
    voiceMiniIcon: {
        fontSize: 24,
        color: '#0a0e27',
    },
    contactVoiceButton: {
        width: 40,
        height: 40,
        marginLeft: 5,
    },
    loginButton: {
        backgroundColor: '#00d4ff',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#00d4ff',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 8,
        borderWidth: 2,
        borderColor: '#0a0e27',
    },
    buttonDisabled: {
        backgroundColor: '#999',
    },
    loginButtonText: {
        color: '#0a0e27',
        fontSize: 18,
        fontWeight: 'bold',
    },
    guestButton: {
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15,
        borderWidth: 2,
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0, 212, 255, 0.15)',
    },
    guestButtonText: {
        color: '#00d4ff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabilitySection: {
        marginTop: 20,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0d1b3e',
        marginBottom: 5,
    },
    sectionSubtitle: {
        fontSize: 13,
        color: '#424242',
        marginBottom: 12,
    },
    travelSection: {
        marginTop: 15,
        marginBottom: 15,
    },
    travelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    travelInput: {
        flex: 1,
    },
    travelArrow: {
        fontSize: 24,
        color: '#00d4ff',
        fontWeight: 'bold',
        marginHorizontal: 5,
    },
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 8,
        backgroundColor: '#f9f9f9',
        borderRadius: 8,
        marginBottom: 8,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderWidth: 2,
        borderColor: '#0d1b3e',
        borderRadius: 4,
        marginRight: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#00d4ff',
    },
    checkmark: {
        color: '#0d1b3e',
        fontSize: 14,
        fontWeight: 'bold',
    },
    checkboxLabel: {
        fontSize: 14,
        color: '#333',
        flex: 1,
    },
    languageSection: {
        marginTop: 20,
        marginBottom: 15,
    },
    languageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    languageButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#0d1b3e',
        minWidth: '30%',
        alignItems: 'center',
    },
    languageButtonSelected: {
        backgroundColor: '#00d4ff',
        borderColor: '#0a0e27',
    },
    languageButtonText: {
        fontSize: 13,
        color: '#0a0e27',
        fontWeight: '700',
    },
    languageButtonTextSelected: {
        color: '#0a0e27',
    },
    cameraPermissionSection: {
        marginTop: 15,
        marginBottom: 15,
    },
    permissionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 15,
        backgroundColor: '#fffacd',
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#ffa500',
    },
    permissionInfo: {
        flex: 1,
    },
    permissionLabel: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#0d1b3e',
        marginBottom: 3,
    },
    permissionSubtext: {
        fontSize: 12,
        color: '#666',
    },
    autoVoiceSection: {
        marginTop: 15,
        marginBottom: 15,
    },
    autoVoiceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 15,
        backgroundColor: '#e8f5e9',
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#0d1b3e',
    },
    autoVoiceInfo: {
        flex: 1,
    },
    autoVoiceLabel: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#0d1b3e',
        marginBottom: 3,
    },
    autoVoiceSubtext: {
        fontSize: 12,
        color: '#666',
    },
    toggleSwitch: {
        width: 50,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#ccc',
        padding: 2,
        justifyContent: 'center',
    },
    toggleSwitchActive: {
        backgroundColor: '#00d4ff',
    },
    toggleThumb: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    toggleThumbActive: {
        transform: [{ translateX: 22 }],
    },
    emergencyContactsSection: {
        marginTop: 20,
        padding: 15,
        backgroundColor: '#fff',
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#e74c3c',
    },
    emergencyContactsNote: {
        fontSize: 13,
        color: '#666',
        marginBottom: 10,
    },
    contactContainer: {
        marginBottom: 12,
    },
    contactInputs: {
        flexDirection: 'column',
        gap: 8,
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    contactInput: {
        height: 45,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 15,
        fontSize: 15,
        backgroundColor: '#f9f9f9',
    },
    contactNameInput: {
        flex: 1,
    },
    contactPhoneInput: {
        flex: 1,
    },
    contactActionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 10,
    },
    callContactButton: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: '#10b981',
        borderRadius: 8,
    },
    callContactText: {
        color: '#fff',
        fontWeight: '700',
    },
    removeContactButton: {
        width: 35,
        height: 35,
        backgroundColor: '#e74c3c',
        borderRadius: 17.5,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
        alignSelf: 'flex-end',
    },
    removeContactText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    addContactButton: {
        padding: 12,
        backgroundColor: '#e8f5e9',
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#4caf50',
    },
    addContactText: {
        color: '#4caf50',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default LoginScreen;
