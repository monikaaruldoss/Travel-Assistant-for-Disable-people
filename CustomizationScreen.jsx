// CustomizationScreen.jsx - Personalize Travel Assistant
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Switch,
    Alert,
} from 'react-native';
import { languageManager } from './LanguageConfig';
import VoiceAssistant from './VoiceAssistant';

const CustomizationScreen = ({ userProfile, onSave, onBack }) => {
    const [settings, setSettings] = useState({
        communicationStyle: userProfile.communicationStyle || 'Voice',
        voiceEnabled: userProfile.voiceEnabled !== false,
        hapticEnabled: userProfile.hapticEnabled !== false,
        visualConfirmer: userProfile.visualConfirmer !== false,
        cameraEnabled: userProfile.cameraEnabled !== false,
        autoRead: userProfile.autoRead || false,
        fontSize: userProfile.fontSize || 'Medium',
        colorScheme: userProfile.colorScheme || 'Standard',
        reminderFrequency: userProfile.reminderFrequency || 'Normal',
        language: userProfile.language || 'English',
    });

    // Get translations for current language
    const t = (key) => languageManager.getText(key);

    const handleSave = () => {
        onSave(settings);
        Alert.alert(t('success'), t('settingsSaved'));
    };

    const SettingRow = ({ label, children }) => (
        <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{label}</Text>
            {children}
        </View>
    );

    const OptionButton = ({ title, isSelected, onPress }) => (
        <TouchableOpacity
            style={[styles.optionButton, isSelected && styles.optionButtonSelected]}
            onPress={() => {
                VoiceAssistant.speak(title);
                onPress();
            }}
            accessibilityLabel={title}
            accessibilityState={{ selected: isSelected }}
        >
            <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                {title}
            </Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← {t('cancel')}</Text>
                </TouchableOpacity>
                <Text style={styles.title}>{t('customizeAssistant')}</Text>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {/* Communication Style */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>📢 {t('communicationStyle')}</Text>
                    <View style={styles.optionGroup}>
                        <OptionButton
                            title={t('voice')}
                            isSelected={settings.communicationStyle === 'Voice'}
                            onPress={() => setSettings({ ...settings, communicationStyle: 'Voice' })}
                        />
                        <OptionButton
                            title={t('text')}
                            isSelected={settings.communicationStyle === 'Text'}
                            onPress={() => setSettings({ ...settings, communicationStyle: 'Text' })}
                        />
                        <OptionButton
                            title="Both"
                            isSelected={settings.communicationStyle === 'Both'}
                            onPress={() => setSettings({ ...settings, communicationStyle: 'Both' })}
                        />
                    </View>
                </View>

                {/* Accessibility Features */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>♿ {t('hapticFeedback')}</Text>
                    
                    <SettingRow label={t('hapticFeedback')}>
                        <Switch
                            value={settings.hapticEnabled}
                            onValueChange={(value) => {
                                VoiceAssistant.speak(value ? 'Haptic feedback enabled' : 'Haptic feedback disabled');
                                setSettings({ ...settings, hapticEnabled: value });
                            }}
                            trackColor={{ false: '#ddd', true: '#667eea' }}
                            accessibilityLabel="Toggle haptic feedback"
                        />
                    </SettingRow>

                    <SettingRow label={t('visualConfirmer')}>
                        <Switch
                            value={settings.visualConfirmer}
                            onValueChange={(value) => {
                                VoiceAssistant.speak(value ? 'Visual confirmer enabled' : 'Visual confirmer disabled');
                                setSettings({ ...settings, visualConfirmer: value });
                            }}
                            trackColor={{ false: '#ddd', true: '#667eea' }}
                            accessibilityLabel="Toggle visual confirmer"
                        />
                    </SettingRow>

                    <SettingRow label={t('voiceRate')}>
                        <Switch
                            value={settings.voiceEnabled}
                            onValueChange={(value) => {
                                VoiceAssistant.speak(value ? 'Voice enabled' : 'Voice disabled');
                                setSettings({ ...settings, voiceEnabled: value });
                            }}
                            trackColor={{ false: '#ddd', true: '#667eea' }}
                            accessibilityLabel="Toggle voice"
                        />
                    </SettingRow>

                    <SettingRow label="Camera Feature (Optional)">
                        <Switch
                            value={settings.cameraEnabled}
                            onValueChange={(value) => {
                                VoiceAssistant.speak(value ? 'Camera enabled' : 'Camera disabled');
                                setSettings({ ...settings, cameraEnabled: value });
                            }}
                            trackColor={{ false: '#ddd', true: '#667eea' }}
                            accessibilityLabel="Toggle camera feature"
                        />
                    </SettingRow>

                    <SettingRow label={t('autoRead') ? 'Auto-Read Items' : 'Auto-Read'}>
                        <Switch
                            value={settings.autoRead}
                            onValueChange={(value) => {
                                VoiceAssistant.speak(value ? 'Auto read enabled' : 'Auto read disabled');
                                setSettings({ ...settings, autoRead: value });
                            }}
                            trackColor={{ false: '#ddd', true: '#667eea' }}
                            accessibilityLabel="Toggle auto-read items"
                        />
                    </SettingRow>
                </View>

                {/* Display Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🎨 Display Settings</Text>
                    
                    <Text style={styles.subLabel}>{t('fontSize')}</Text>
                    <View style={styles.optionGroup}>
                        <OptionButton
                            title={t('small')}
                            isSelected={settings.fontSize === 'Small'}
                            onPress={() => setSettings({ ...settings, fontSize: 'Small' })}
                        />
                        <OptionButton
                            title={t('medium')}
                            isSelected={settings.fontSize === 'Medium'}
                            onPress={() => setSettings({ ...settings, fontSize: 'Medium' })}
                        />
                        <OptionButton
                            title={t('large')}
                            isSelected={settings.fontSize === 'Large'}
                            onPress={() => setSettings({ ...settings, fontSize: 'Large' })}
                        />
                    </View>

                    <Text style={styles.subLabel}>{t('colorScheme')}</Text>
                    <View style={styles.optionGroup}>
                        <OptionButton
                            title={t('standard')}
                            isSelected={settings.colorScheme === 'Standard'}
                            onPress={() => setSettings({ ...settings, colorScheme: 'Standard' })}
                        />
                        <OptionButton
                            title={t('highContrast')}
                            isSelected={settings.colorScheme === 'High Contrast'}
                            onPress={() => setSettings({ ...settings, colorScheme: 'High Contrast' })}
                        />
                        <OptionButton
                            title="Dark"
                            isSelected={settings.colorScheme === 'Dark'}
                            onPress={() => setSettings({ ...settings, colorScheme: 'Dark' })}
                        />
                    </View>
                </View>

                {/* Reminder Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>⏰ {t('reminderFrequency')}</Text>
                    <View style={styles.optionGroup}>
                        <OptionButton
                            title={t('rare')}
                            isSelected={settings.reminderFrequency === 'Minimal'}
                            onPress={() => setSettings({ ...settings, reminderFrequency: 'Minimal' })}
                        />
                        <OptionButton
                            title={t('normal')}
                            isSelected={settings.reminderFrequency === 'Normal'}
                            onPress={() => setSettings({ ...settings, reminderFrequency: 'Normal' })}
                        />
                        <OptionButton
                            title={t('frequent')}
                            isSelected={settings.reminderFrequency === 'Frequent'}
                            onPress={() => setSettings({ ...settings, reminderFrequency: 'Frequent' })}
                        />
                    </View>
                </View>

                {/* Language */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('language')}</Text>
                    <View style={styles.optionGroup}>
                        <OptionButton
                            title="English"
                            isSelected={settings.language === 'English'}
                            onPress={() => setSettings({ ...settings, language: 'English' })}
                        />
                        <OptionButton
                            title="Spanish"
                            isSelected={settings.language === 'Spanish'}
                            onPress={() => setSettings({ ...settings, language: 'Spanish' })}
                        />
                        <OptionButton
                            title="French"
                            isSelected={settings.language === 'French'}
                            onPress={() => setSettings({ ...settings, language: 'French' })}
                        />
                        <OptionButton
                            title="German"
                            isSelected={settings.language === 'German'}
                            onPress={() => setSettings({ ...settings, language: 'German' })}
                        />
                        <OptionButton
                            title="Hindi"
                            isSelected={settings.language === 'Hindi'}
                            onPress={() => setSettings({ ...settings, language: 'Hindi' })}
                        />
                        <OptionButton
                            title="Tamil"
                            isSelected={settings.language === 'Tamil'}
                            onPress={() => setSettings({ ...settings, language: 'Tamil' })}
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                    accessibilityLabel={t('save')}
                >
                    <Text style={styles.saveButtonText}>{t('save')}</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#0d1b3e',
    },
    backButton: {
        marginRight: 15,
    },
    backButtonText: {
        color: '#ffeb3b',
        fontSize: 18,
        fontWeight: '700',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffeb3b',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        borderLeftWidth: 5,
        borderLeftColor: '#ffeb3b',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0d1b3e',
        marginBottom: 15,
    },
    subLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#424242',
        marginTop: 15,
        marginBottom: 10,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    settingLabel: {
        fontSize: 16,
        color: '#0d1b3e',
        fontWeight: '600',
    },
    optionGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    optionButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        backgroundColor: '#f0f0f0',
        borderWidth: 2,
        borderColor: '#0d1b3e',
    },
    optionButtonSelected: {
        backgroundColor: '#ffeb3b',
        borderColor: '#0d1b3e',
    },
    optionText: {
        fontSize: 15,
        color: '#0d1b3e',
        fontWeight: '600',
    },
    optionTextSelected: {
        color: '#0d1b3e',
        fontWeight: '700',
    },
    saveButton: {
        backgroundColor: '#ffeb3b',
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
        borderWidth: 2,
        borderColor: '#0d1b3e',
    },
    saveButtonText: {
        color: '#0d1b3e',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default CustomizationScreen;
