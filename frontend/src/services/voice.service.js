export const startListening = (onResult, onError, onEnd, lang = 'auto') => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError(new Error("Your browser does not support Speech Recognition."));
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;

  // Let browser auto-detect or force a language
  if (lang !== 'auto') {
    if (lang === 'mr') recognition.lang = 'mr-IN';
    else if (lang === 'hi') recognition.lang = 'hi-IN';
    else if (lang === 'en') recognition.lang = 'en-US';
  }

  recognition.onresult = (event) => {
    let finalTranscript = '';
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    onResult(finalTranscript, interimTranscript);
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error", event.error);
    onError(new Error(event.error));
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  try {
    recognition.start();
    return recognition;
  } catch (err) {
    onError(err);
    return null;
  }
};

export const speakText = (text, lang = 'auto', onEnd) => {
  if (!window.speechSynthesis) {
    console.warn("Speech synthesis not supported");
    if (onEnd) onEnd();
    return;
  }

  window.speechSynthesis.cancel(); // Stop any current speech

  const utterance = new SpeechSynthesisUtterance(text);

  if (lang !== 'auto') {
    if (lang === 'mr') utterance.lang = 'mr-IN';
    else if (lang === 'hi') utterance.lang = 'hi-IN';
    else if (lang === 'en') utterance.lang = 'en-IN'; // Changed to Indian English
  } else {
    // If auto, try to default to an Indian locale for better Marathi/Hindi parsing if browser allows
    utterance.lang = 'hi-IN';
  }

  // Try to find a good voice
  let voices = window.speechSynthesis.getVoices();

  // Attempt to find a voice that exactly matches the language, preferably Google or a local premium voice
  let preferredVoice = voices.find(v => v.lang.startsWith(utterance.lang) && v.name.includes('Google'));

  // Fallback to any voice that matches the language
  if (!preferredVoice) {
    preferredVoice = voices.find(v => v.lang.startsWith(utterance.lang));
  }

  // Fallback to ANY Indian voice (en-IN, hi-IN, mr-IN) if the specific one isn't found
  if (!preferredVoice) {
    preferredVoice = voices.find(v => v.lang.includes('-IN'));
  }

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.error('Speech synthesis error', e);
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
};
