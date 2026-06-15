function handle() {
  const hora = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return {
    intent: "time.now",
    speech: `Agora são ${hora}.`,
    actions: [],
  };
}

module.exports = handle;
