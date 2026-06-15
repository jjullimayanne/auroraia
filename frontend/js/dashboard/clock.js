export function initClock() {
  const clock = document.getElementById("clock");
  const date = document.getElementById("date");

  function updateClock() {
    const now = new Date();

    if (clock) {
      clock.textContent = now.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (date) {
      date.textContent = now.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
      });
    }
  }

  setInterval(updateClock, 1000);
  updateClock();
}
