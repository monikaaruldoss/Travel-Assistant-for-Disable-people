import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    Linking,
    Animated,
} from 'react-native';
import VoiceAssistant from './VoiceAssistant';
import { languageManager } from './LanguageConfig';

const EmergencyContactsScreen = ({ contacts = [], onClose }) => {
    const scaleAnim = new Animated.Value(1);
    const currentTexts = languageManager.getAllText();

    const handleCall = (phoneNumber) => {
        if (!phoneNumber) {
            Alert.alert('Error', 'No phone number available');
            return;
        }
        
        const message = `Calling ${phoneNumber}`;
        VoiceAssistant.speak(message);
        
        // Simulate call (in real app, use react-native-phone-call or linking)
        Linking.openURL(`tel:${phoneNumber}`).catch(err => {
            Alert.alert('Error', 'Could not open phone dialer');
            console.error(err);
        });
    };

    const handleSMS = (phoneNumber) => {
        if (!phoneNumber) {
            Alert.alert('Error', 'No phone number available');
            return;
        }

        const message = `Sending message to ${phoneNumber}`;
        VoiceAssistant.speak(message);
        
        Linking.openURL(`sms:${phoneNumber}?body=I need help. Please contact me.`).catch(err => {
            Alert.alert('Error', 'Could not open SMS');
            console.error(err);
        });
    };

    const animatePress = () => {
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 0.95,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.closeButton}
                    onPress={onClose}
                    accessibilityLabel="Close emergency contacts"
                >
                    <Text style={styles.closeIcon}>✕</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>👨‍👩‍👧‍👦 {currentTexts.emergencyContactsTitle || 'Emergency Contacts'}</Text>
                <View style={styles.closeButton} />
            </View>

            <ScrollView style={styles.contactsList} showsVerticalScrollIndicator={false}>
                {contacts && contacts.length > 0 ? (
                    contacts.map((contact, index) => (
                        (contact.name || contact.phone) && (
                            <Animated.View
                                key={index}
                                style={[styles.contactCard, { transform: [{ scale: scaleAnim }] }]}
                            >
                                <View style={styles.contactInfo}>
                                    <Text style={styles.contactName}>{contact.name || `Contact ${index + 1}`}</Text>
                                    <Text style={styles.contactPhone}>{contact.phone || 'No number provided'}</Text>
                                </View>

                                <View style={styles.actionButtons}>
                                    <TouchableOpacity
                                        style={styles.callButton}
                                        onPress={() => {
                                            animatePress();
                                            handleCall(contact.phone);
                                        }}
                                        onLongPress={() => VoiceAssistant.speak(`Call ${contact.name || 'contact'}`)}
                                        accessibilityLabel={`Call ${contact.name || 'contact'}`}
                                    >
                                        <Text style={styles.callIcon}>📞</Text>
                                        <Text style={styles.buttonText}>{currentTexts.callButton || 'Call'}</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.smsButton}
                                        onPress={() => {
                                            animatePress();
                                            handleSMS(contact.phone);
                                        }}
                                        onLongPress={() => VoiceAssistant.speak(`Send message to ${contact.name || 'contact'}`)}
                                        accessibilityLabel={`Send SMS to ${contact.name || 'contact'}`}
                                    >
                                        <Text style={styles.smsIcon}>💬</Text>
                                        <Text style={styles.buttonText}>{currentTexts.smsButton || 'SMS'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </Animated.View>
                        )
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>📞</Text>
                        <Text style={styles.emptyText}>No emergency contacts added</Text>
                        <Text style={styles.emptySubtext}>
                            Add contacts in the login screen to use emergency calling
                        </Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity 
                    style={styles.voiceButton}
                    onPress={() => {
                        const voiceGuide = contacts.length > 0 
                            ? `You have ${contacts.length} emergency contacts. Select a contact and tap call to dial, or tap SMS to send a message.`
                            : 'No emergency contacts. Please add contacts during login.';
                        VoiceAssistant.speak(voiceGuide);
                    }}
                    accessibilityLabel="Voice instructions for emergency contacts"
                >
                    <Text style={styles.voiceIcon}>🎤</Text>
                    <Text style={styles.voiceButtonText}>Voice Help</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0e27',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 16,
        backgroundColor: '#1a1f3a',
        borderBottomWidth: 2,
        borderBottomColor: '#00d4ff',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#00d4ff',
        textAlign: 'center',
        flex: 1,
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeIcon: {
        fontSize: 24,
        color: '#00d4ff',
        fontWeight: 'bold',
    },
    contactsList: {
        flex: 1,
        padding: 16,
    },
    contactCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: '#ddd',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    contactInfo: {
        marginBottom: 12,
    },
    contactName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0a0e27',
        marginBottom: 4,
    },
    contactPhone: {
        fontSize: 16,
        color: '#666',
        fontWeight: '600',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        marginTop: 10,
    },
    callButton: {
        flex: 1,
        backgroundColor: '#10b981',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginRight: 6,
        shadowColor: '#10b981',
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 3,
    },
    smsButton: {
        flex: 1,
        backgroundColor: '#f59e0b',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginLeft: 6,
        shadowColor: '#f59e0b',
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 3,
    },
    callIcon: {
        fontSize: 20,
    },
    smsIcon: {
        fontSize: 20,
    },
    buttonText: {
        color: '#0a0e27',
        fontSize: 14,
        fontWeight: 'bold',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#aaa',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    footer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#1a1f3a',
    },
    voiceButton: {
        backgroundColor: '#00d4ff',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 10,
        shadowColor: '#00d4ff',
        shadowOpacity: 0.5,
        shadowRadius: 6,
    },
    voiceIcon: {
        fontSize: 24,
    },
    voiceButtonText: {
        color: '#0a0e27',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default EmergencyContactsScreen;
