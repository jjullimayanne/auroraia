export function createRecognition({ onTranscript, onError, voiceState }) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();

  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "pt-BR";

  let active = false;

  recognition.onstart = () => {
    active = true;
    voiceState.setListening();
  };

  recognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript;
    onTranscript(transcript);
  };

  recognition.onerror = (event) => {
    console.error("Reconhecimento de voz:", event.error);
    onError?.(event.error);
  };

  recognition.onend = () => {
    if (!active) return;

    try {
      recognition.start();
    } catch (error) {
      console.error("Falha ao reiniciar reconhecimento:", error);
    }
  };

  return {
    start() {
      if (active) return;

      try {
        recognition.start();
      } catch (error) {
        console.error("Falha ao iniciar reconhecimento:", error);
      }
    },
    stop() {
      active = false;
      recognition.stop();
      voiceState.setReady();
    },
  };
}
