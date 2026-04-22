class JARVIS {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.commandHistory = [];
        
        // JARVIS Voice Settings
        this.voiceSettings = {
            pitch: 0.8,      // Lower pitch for JARVIS-like sound
            rate: 0.9,       // Slightly slower for sophistication
            volume: 1.0
        };
        
        this.init();
    }
    
    init() {
        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            
            this.recognition.onstart = () => this.onListenStart();
            this.recognition.onresult = (event) => this.onResult(event);
            this.recognition.onerror = (event) => this.onError(event);
            this.recognition.onend = () => this.onListenEnd();
        } else {
            this.updateResponse("Speech recognition not supported in this browser.");
        }
        
        // Bind UI elements
        this.bindElements();
        
        // Welcome message
        this.speak("Systems online. JARVIS at your service, sir.");
    }
    
    bindElements() {
        document.getElementById('mic-btn').addEventListener('click', () => this.toggleListening());
        document.getElementById('stop-btn').addEventListener('click', () => this.stop());
        document.getElementById('settings-btn').addEventListener('click', () => this.showSettings());
    }
    
    toggleListening() {
        if (this.isListening) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }
    
    onListenStart() {
        this.isListening = true;
        document.getElementById('listening-indicator').classList.remove('hidden');
        document.getElementById('status-text').textContent = "AWAITING COMMAND";
        document.getElementById('mic-btn').style.background = "#ff6b6b";
    }
    
    onResult(event) {
        const command = event.results[0][0].transcript;
        document.getElementById('user-command').textContent = `> ${command}`;
        this.processCommand(command);
        this.addToHistory(command);
    }
    
    onError(event) {
        console.error('Speech recognition error:', event.error);
        this.updateResponse(`Error: ${event.error}`);
    }
    
    onListenEnd() {
        this.isListening = false;
        document.getElementById('listening-indicator').classList.add('hidden');
        document.getElementById('status-text').textContent = "SYSTEM STANDBY";
        document.getElementById('mic-btn').style.background = "transparent";
    }
    
    // Process Commands
    processCommand(command) {
        const cmd = command.toLowerCase();
        let response = "";
        
        // Time and Date
        if (cmd.includes('time')) {
            const now = new Date();
            response = `The current time is ${now.toLocaleTimeString()}.`;
        }
        else if (cmd.includes('date')) {
            const now = new Date();
            response = `Today is ${now.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            })}.`;
        }
        
        // Greetings
        else if (cmd.includes('hello') || cmd.includes('hi')) {
            response = "Good day, sir. How may I assist you today?";
        }
        else if (cmd.includes('how are you')) {
            response = "All systems are operating at optimal efficiency. Thank you for asking.";
        }
        
        // Web Search
        else if (cmd.includes('search') || cmd.includes('google')) {
            const query = cmd.replace(/search|google|for/g, '').trim();
            response = `Searching for ${query}.`;
            window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
        }
        
        // Open Websites
        else if (cmd.includes('open youtube')) {
            response = "Opening YouTube.";
            window.open('https://www.youtube.com', '_blank');
        }
        else if (cmd.includes('open google')) {
            response = "Opening Google.";
            window.open('https://www.google.com', '_blank');
        }
        else if (cmd.includes('open github')) {
            response = "Opening GitHub.";
            window.open('https://github.com', '_blank');
        }
        
        // System Info
        else if (cmd.includes('system status')) {
            response = `System Status: Online. Browser: ${navigator.userAgent.split(' ')[0]}. Platform: ${navigator.platform}.`;
        }
        
        // Weather (requires API integration)
        else if (cmd.includes('weather')) {
            response = "I apologize, sir. Weather data requires API integration. Would you like me to help you set that up?";
        }
        
        // Calculator
        else if (cmd.includes('calculate')) {
            try {
                const expression = cmd.replace(/calculate|what is/g, '').trim();
                // Simple calculation - use Function constructor safely
                const result = Function('"use strict"; return (' + expression + ')')();
                response = `The result is ${result}.`;
            } catch (e) {
                response = "I'm sorry, I couldn't calculate that expression.";
            }
        }
        
        // Jokes
        else if (cmd.includes('joke')) {
            const jokes = [
                "Why do programmers prefer dark mode? Because light attracts bugs.",
                "I would tell you a UDP joke, but you might not get it.",
                "There are 10 types of people in the world: those who understand binary and those who don't."
            ];
            response = jokes[Math.floor(Math.random() * jokes.length)];
        }
        
        // Shutdown
        else if (cmd.includes('goodbye') || cmd.includes('shutdown')) {
            response = "Shutting down systems. Have a pleasant evening, sir.";
            setTimeout(() => {
                document.getElementById('status-text').textContent = "SYSTEM OFFLINE";
            }, 2000);
        }
        
        // Default
        else {
            response = "I apologize, sir. I didn't understand that command. Could you please rephrase?";
        }
        
        this.updateResponse(response);
        this.speak(response);
    }
    
    // Text-to-Speech with JARVIS-style voice
    speak(text) {
        // Cancel any ongoing speech
        this.synthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.pitch = this.voiceSettings.pitch;
        utterance.rate = this.voiceSettings.rate;
        utterance.volume = this.voiceSettings.volume;
        
        // Try to find a male voice for JARVIS-like sound
        const voices = this.synthesis.getVoices();
        const maleVoice = voices.find(voice => 
            voice.name.includes('Male') || 
            voice.name.includes('David') ||
            voice.name.includes('James') ||
            voice.name.includes('Daniel')
        );
        
        if (maleVoice) {
            utterance.voice = maleVoice;
        }
        
        utterance.onstart = () => {
            document.getElementById('voice-wave').style.opacity = '1';
        };
        
        utterance.onend = () => {
            document.getElementById('voice-wave').style.opacity = '0.3';
        };
        
        this.synthesis.speak(utterance);
    }
    
    updateResponse(text) {
        document.getElementById('jarvis-response').textContent = text;
    }
    
    addToHistory(command) {
        this.commandHistory.unshift(command);
        const list = document.getElementById('command-list');
        const li = document.createElement('li');
        li.textContent = `${new Date().toLocaleTimeString()} - ${command}`;
        list.insertBefore(li, list.firstChild);
        
        // Keep only last 10 commands
        while (list.children.length > 10) {
            list.removeChild(list.lastChild);
        }
    }
    
    stop() {
        this.synthesis.cancel();
        this.recognition.stop();
        this.updateResponse("Systems paused.");
    }
    
    showSettings() {
        alert(`JARVIS Settings:
        
Voice Settings:
- Pitch: ${this.voiceSettings.pitch}
- Rate: ${this.voiceSettings.rate}
- Volume: ${this.voiceSettings.volume}

Available Voices: ${this.synthesis.getVoices().length}`);
    }
}

// Initialize JARVIS when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Load voices first
    window.speechSynthesis.onvoiceschanged = () => {
        window.jarvis = new JARVIS();
    };
    
    // Fallback if voices are already loaded
    if (window.speechSynthesis.getVoices().length > 0) {
        window.jarvis = new JARVIS();
    }
});
