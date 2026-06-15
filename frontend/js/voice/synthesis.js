export function createSynthesis(voiceState, apiBase) {
  let engine = "browser";

  function getBrazilianVoice() {
    const voices = speechSynthesis.getVoices();
    return (
      voices.find((voice) => voice.lang === "pt-BR" && voice.name.includes("Google")) ||
      voices.find((voice) => voice.lang === "pt-BR") ||
      null
    );
  }

  async function speakWithPiper(text) {
    const response = await fetch(`${apiBase}/voice/speak`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      return false;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    return new Promise((resolve) => {
      const audio = new Audio(url);

      audio.onplay = () => {
        engine = "piper";
        voiceState.setSpeaking();
      };

      audio.onended = () => {
        URL.revokeObjectURL(url);
        voiceState.setListening();
        resolve(true);
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };

      audio.play().catch(() => resolve(false));
    });
  }

  function speakWithBrowser(text) {
    speechSynthesis.cancel();

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = "pt-BR";
      utterance.volume = 1;
      utterance.rate = 1;
      utterance.pitch = 1;

      const voice = getBrazilianVoice();
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        engine = "browser";
        voiceState.setSpeaking();
      };

      utterance.onend = () => {
        voiceState.setListening();
        resolve(true);
      };

      utterance.onerror = () => {
        voiceState.setListening();
        resolve(false);
      };

      speechSynthesis.speak(utterance);
    });
  }

  async function speak(text) {
    if (!text) return;

    const usedPiper = await speakWithPiper(text);

    if (!usedPiper) {
      await speakWithBrowser(text);
    }
  }

  function getEngine() {
    return engine;
  }

  if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => getBrazilianVoice();
  }

  return { speak, getEngine };
}
