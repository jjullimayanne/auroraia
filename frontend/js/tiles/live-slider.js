export function initLiveSlider(intervalMs = 5000) {
  setInterval(() => {
    document.querySelectorAll(".live-container").forEach((container) => {
      const slides = container.querySelectorAll(".slide");

      if (slides.length < 2) return;

      const active = container.querySelector(".slide.active");
      let index = [...slides].indexOf(active);

      active.classList.remove("active");

      index = (index + 1) % slides.length;
      slides[index].classList.add("active");
    });
  }, intervalMs);
}
