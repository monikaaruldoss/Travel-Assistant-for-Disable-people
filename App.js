import React, { useState, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import LoginScreen from './LoginScreen';
import PackingScreen from './PackingScreen';
import CustomizationScreen from './CustomizationScreen';
import EmergencyContactsScreen from './EmergencyContactsScreen';
import VoiceAssistant from './VoiceAssistant';
import { languageManager } from './LanguageConfig';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [userProfile, setUserProfile] = useState({
    userId: null,
    name: '',
    communicationStyle: 'Voice',
    voiceEnabled: true,
    hapticEnabled: true,
    visualConfirmer: true,
    cameraEnabled: false,
    autoRead: false,
    fontSize: 'Medium',
    colorScheme: 'Standard',
    reminderFrequency: 'Normal',
    language: 'English',
    customItems: [],
    travelFrom: '',
    travelTo: '',
  });

  useEffect(() => {
    // Configure voice assistant based on user preferences
    VoiceAssistant.setVoiceEnabled(userProfile.voiceEnabled);
    // Update voice language when user profile language changes
    VoiceAssistant.setLanguage(userProfile.language);
    languageManager.setLanguage(userProfile.language);
  }, [userProfile.voiceEnabled, userProfile.language]);

  const handleLogin = (user) => {
    const newUserProfile = { 
      ...userProfile, 
      userId: user.userId, 
      name: user.name,
      disabilityTypes: user.disabilityTypes || [],
      voiceEnabled: user.autoVoiceEnabled !== undefined ? user.autoVoiceEnabled : userProfile.voiceEnabled,
      language: user.language || 'English',
      cameraEnabled: user.cameraPermission || false,
      travelFrom: user.travelFrom || '',
      travelTo: user.travelTo || '',
      // Add default emergency contacts + user's custom contacts
      emergencyContacts: [
        { name: '🚨 Emergency (All-in-one)', phone: '112' },
        { name: '👮 Police Direct Helpline', phone: '100' },
        { name: '🚑 Ambulance (Medical)', phone: '108' },
        ...(user.emergencyContacts || [])
      ],
    };
    setUserProfile(newUserProfile);
    setCurrentScreen('packing');
    
    // Update language managers and provide welcome message
    if (user.language) {
      VoiceAssistant.setLanguage(user.language);
      languageManager.setLanguage(user.language);
    }
    
    // Welcome message with disability info
    if (userProfile.voiceEnabled || user.autoVoiceEnabled) {
      const disabilityInfo = user.disabilityTypes && user.disabilityTypes.length > 0 
        ? `with ${user.disabilityTypes.join(', ')} support` 
        : '';
      const tripInfo = user.travelFrom && user.travelTo 
        ? `traveling from ${user.travelFrom} to ${user.travelTo}`
        : '';
      VoiceAssistant.speak(`Welcome ${user.name}. Your personalized packing list ${disabilityInfo} ${tripInfo} is ready.`);
    }
  };

  const handleOpenCustomization = () => {
    setCurrentScreen('customization');
  };

  const handleSaveCustomization = (settings) => {
    // Update language managers if changed
    if (settings.language && settings.language !== userProfile.language) {
      VoiceAssistant.setLanguage(settings.language);
      languageManager.setLanguage(settings.language);
    }
    setUserProfile({ ...userProfile, ...settings });
    setCurrentScreen('packing');
  };

  const handleBackToPacking = () => {
    setCurrentScreen('packing');
  };

  const handleBackToCustomization = () => {
    setCurrentScreen('customization');
  };

  const handleOpenItemManagement = () => {
    setCurrentScreen('itemManagement');
  };

  const handleSaveItems = (items) => {
    setUserProfile({ ...userProfile, customItems: items });
    setCurrentScreen('customization');
  };

  const handleLogout = () => {
    VoiceAssistant.stop();
    setCurrentScreen('login');
    setUserProfile({
      ...userProfile,
      userId: null,
      name: '',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={currentScreen === 'login' ? 'light-content' : 'dark-content'} />
      
      {currentScreen === 'login' && (
        <LoginScreen onLogin={handleLogin} />
      )}
      
      {currentScreen === 'packing' && (
        <PackingScreen 
          userId={userProfile.userId}
          userProfile={userProfile}
          onOpenCustomization={handleOpenCustomization}
          onOpenEmergencyContacts={() => setCurrentScreen('emergencyContacts')}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'customization' && (
        <CustomizationScreen
          userProfile={userProfile}
          onSave={handleSaveCustomization}
          onBack={handleBackToPacking}
        />
      )}
      
      {currentScreen === 'emergencyContacts' && (
        <EmergencyContactsScreen
          contacts={userProfile.emergencyContacts || []}
          onClose={() => setCurrentScreen('packing')}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
