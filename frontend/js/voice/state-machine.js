const STATES = {
  READY: "ready",
  LISTENING: "listening",
  PROCESSING: "processing",
  SPEAKING: "speaking",
};

const LABELS = {
  ready: "Pronta",
  listening: "Ouvindo...",
  processing: "Processando...",
  speaking: "Falando...",
};

export function createVoiceStateMachine(elements) {
  let state = STATES.READY;

  function setState(nextState) {
    if (!Object.values(STATES).includes(nextState)) return;

    state = nextState;

    if (elements.statusText) {
      elements.statusText.textContent = LABELS[nextState];
    }

    if (elements.statusLabel) {
      elements.statusLabel.textContent = LABELS[nextState];
    }

    if (elements.auroraTile) {
      elements.auroraTile.dataset.voiceState = nextState;
    }
  }

  return {
    STATES,
    getState() {
      return state;
    },
    setReady() {
      setState(STATES.READY);
    },
    setListening() {
      setState(STATES.LISTENING);
    },
    setProcessing() {
      setState(STATES.PROCESSING);
    },
    setSpeaking() {
      setState(STATES.SPEAKING);
    },
  };
}
