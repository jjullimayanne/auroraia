function extractQuery(text, platform) {
  return text
    .replace(/aurora/g, "")
    .replace(/pesquisar/g, "")
    .replace(platform, "")
    .trim();
}

function google(text) {
  const query = extractQuery(text, "google");

  return {
    intent: "search.google",
    speech: query ? `Pesquisando ${query} no Google.` : "O que deseja pesquisar no Google?",
    actions: query
      ? [
          {
            type: "browser.open",
            url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
          },
        ]
      : [],
  };
}

function youtube(text) {
  const query = extractQuery(text, "youtube");

  return {
    intent: "search.youtube",
    speech: query ? `Pesquisando ${query} no YouTube.` : "O que deseja pesquisar no YouTube?",
    actions: query
      ? [
          {
            type: "browser.open",
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
          },
        ]
      : [],
  };
}

module.exports = { google, youtube };
