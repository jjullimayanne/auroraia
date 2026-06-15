const venom = require("venom-bot");

venom.create().then((client) => {
  console.log("WhatsApp conectado");

  client.onMessage((message) => {
    console.log("Nova mensagem:", message.sender.pushname);
  });
});
