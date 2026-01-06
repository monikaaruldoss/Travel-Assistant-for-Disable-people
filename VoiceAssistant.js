// VoiceAssistant.js - simple speech helper for web/Expo

class VoiceAssistantImpl {
	constructor() {
		this.language = 'English';
		this.voiceEnabled = true;
		this.currentListening = false;
		this.hasWebSpeech = typeof window !== 'undefined' && !!window.speechSynthesis;
		this.Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
		this.recognizer = null;
		this.listenTimeout = null;
	}

	setLanguage(language) {
		this.language = language || 'English';
	}

	setVoiceEnabled(enabled) {
		this.voiceEnabled = enabled !== false;
	}

	getLanguageCode(language) {
		const map = {
			English: 'en-US',
			Spanish: 'es-ES',
			French: 'fr-FR',
			German: 'de-DE',
			Hindi: 'hi-IN',
			Tamil: 'ta-IN',
		};
		return map[language] || 'en-US';
	}

	// Lightweight wake word matcher so callers can react quickly to "Hey Zini"
	hasWakeWord(transcript) {
		if (!transcript) return false;
		const normalized = transcript.toLowerCase();
		return ['hello assistant', 'hey assistant', 'hey zini', 'hello zini', 'hi zini'].some(phrase => normalized.includes(phrase));
	}

	stripWakeWord(transcript) {
		if (!transcript) return '';
		const lower = transcript.toLowerCase();
		const phrases = ['hey zini', 'hello zini', 'hi zini', 'hello assistant', 'hey assistant'];
		for (const phrase of phrases) {
			const idx = lower.indexOf(phrase);
			if (idx !== -1) {
				// Remove the matched wake phrase and punctuation following it
				const trimmed = transcript.slice(idx + phrase.length).replace(/^\s*[,.:;-]?\s*/, '');
				return trimmed.trim();
			}
		}
		return transcript.trim();
	}

	speak(message) {
		if (!this.voiceEnabled || !message) return;
		console.log(`[VoiceAssistant][${this.language}]`, message);

		if (this.hasWebSpeech) {
			try {
				const utterance = new SpeechSynthesisUtterance(message);
				utterance.lang = this.getLanguageCode(this.language);
				utterance.rate = 0.9;
				utterance.pitch = 1.0;
				window.speechSynthesis.cancel();
				window.speechSynthesis.speak(utterance);
			} catch (err) {
				console.log('[VoiceAssistant] speech error', err.message);
			}
		}
	}

	stop() {
		try {
			if (this.hasWebSpeech) window.speechSynthesis.cancel();
			this.currentListening = false;
		} catch (err) {
			console.log('[VoiceAssistant] stop error', err.message);
		}
	}

	startListening(callback) {
		if (!this.voiceEnabled) return callback && callback('', new Error('Voice disabled'));
		if (this.currentListening) this.stopListening();

		const startRecognition = () => {
			// Prefer native Web Speech API when available
			if (this.Recognition) {
				try {
					this.recognizer = new this.Recognition();
					this.recognizer.lang = this.getLanguageCode(this.language);
					this.recognizer.interimResults = false;
					this.recognizer.maxAlternatives = 1;

					this.recognizer.onresult = (event) => {
						const transcript = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
						this.stopListening();
						callback && callback(transcript, null);
					};

					this.recognizer.onerror = (event) => {
						this.stopListening();
						callback && callback('', new Error(event.error || 'Voice recognition error'));
					};

					this.recognizer.onend = () => {
						if (this.currentListening) {
							this.stopListening();
							callback && callback('', new Error('Voice recognition ended'));
						}
					};

					this.currentListening = true;
					this.recognizer.start();

					// Safety timeout to avoid hanging listeners
					this.listenTimeout = setTimeout(() => {
						this.stopListening();
						callback && callback('', new Error('Voice recognition timeout'));
					}, 10000);
					return;
				} catch (err) {
					console.log('[VoiceAssistant] recognition init error', err.message);
				}
			}

			// Fallback: report not implemented
			this.currentListening = true;
			this.listenTimeout = setTimeout(() => {
				this.stopListening();
				callback && callback('', new Error('Voice recognition not available'));
			}, 2000);
		};

		// Prime microphone permission so browsers show the mic prompt before recognition
		if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
			navigator.mediaDevices.getUserMedia({ audio: true })
				.then((stream) => {
					// Immediately stop tracks after permission is granted
					stream.getTracks().forEach(track => track.stop());
					startRecognition();
				})
				.catch((err) => {
					console.log('[VoiceAssistant] mic permission error', err && err.message);
					callback && callback('', new Error('Microphone permission is blocked or unavailable'));
				});
			return;
		}

		startRecognition();
	}

	stopListening() {
		this.currentListening = false;
		if (this.listenTimeout) {
			clearTimeout(this.listenTimeout);
			this.listenTimeout = null;
		}
		if (this.recognizer) {
			try {
				this.recognizer.onresult = null;
				this.recognizer.onerror = null;
				this.recognizer.onend = null;
				this.recognizer.stop();
			} catch (_) {}
		}
	}

	processCommand(transcript) {
		if (!transcript) return { action: 'unknown' };
		const lower = transcript.toLowerCase();

		// Show list / read items
		if (lower.includes('show list') || lower.includes('show my list') || lower.includes('read list')) {
			return { action: 'showList' };
		}
		if (lower.includes('read items') || lower.includes('what do i need')) {
			return { action: 'readItems' };
		}

		// Category commands
		if (lower.includes('show') && (lower.includes('category') || lower.includes('items'))) {
			const categories = ['documents', 'medical', 'clothing', 'electronics', 'toiletries', 'food', 'mobility', 'visual', 'hearing'];
			for (const cat of categories) {
				if (lower.includes(cat)) {
					return { action: 'showCategory', category: cat.charAt(0).toUpperCase() + cat.slice(1) };
				}
			}
		}

		// Confirm/pack item
		if (lower.includes('confirm') || lower.includes('pack') || lower.includes('mark')) {
			// Try multiple patterns to extract item name
			let itemName = null;
			
			// Pattern 1: "confirm [item]", "pack [item]", "mark [item]"
			let match = lower.match(/(?:confirm|pack|mark)\s+(?:the\s+|my\s+)?(.+?)(?:\s+as\s+(?:packed|done|complete))?$/);
			if (match && match[1]) {
				itemName = match[1].trim();
			}
			
			// Pattern 2: "[item] is packed/done"
			if (!itemName) {
				match = lower.match(/^(.+?)\s+(?:is|are)\s+(?:packed|done|complete|confirmed)/);
				if (match && match[1]) {
					itemName = match[1].trim();
				}
			}
			
			// Pattern 3: "I packed [item]", "I have [item]"
			if (!itemName) {
				match = lower.match(/(?:i|i\'ve|i have)\s+(?:packed|got|have)\s+(?:the\s+|my\s+)?(.+)/);
				if (match && match[1]) {
					itemName = match[1].trim();
				}
			}
			
			if (itemName) {
				// Clean up common words
				itemName = itemName.replace(/\b(the|my|a|an)\b/g, '').trim();
				return { action: 'confirmItem', item: itemName };
			}
			
			// If no item found but confirm keyword present, return empty to prompt user
			return { action: 'confirmItem', item: '' };
		}

		// Remove item
		if (lower.includes('remove') || lower.includes('delete')) {
			const itemMatch = lower.match(/(?:remove|delete)\s+(.+)/);
			if (itemMatch && itemMatch[1]) {
				return { action: 'removeItem', item: itemMatch[1].trim() };
			}
		}

		// Open settings
		if (lower.includes('open settings') || lower.includes('settings') || lower.includes('customize')) {
			return { action: 'openSettings' };
		}

		// Help
		if (lower.includes('help') || lower.includes('what can you do')) {
			return { action: 'help' };
		}

		return { action: 'unknown' };
	}
}

const VoiceAssistant = new VoiceAssistantImpl();
export default VoiceAssistant;
