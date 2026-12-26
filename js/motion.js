/**
 * Ma (間) — Quiet Motion Engine ("Wakes when you slow down")
 * 1. Gothic Cross opening sequence (breathes in silence, then unveils the page).
 * 2. Slow, deliberate scroll reveals with staggered calm pacing.
 * 3. Stillness detector: when scroll & cursor slow down / pause, subtle gothic accents "wake up".
 * 4. Slow-lagging ambient crimson halo that emerges when you slow down.
 */
(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initIntro() {
    const curtain = document.getElementById("intro-curtain");
    if (!curtain) return;

    if (prefersReduced) {
      curtain.remove();
      document.body.classList.add("intro-done");
      return;
    }

    document.body.classList.add("intro-active");

    let dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      curtain.classList.add("is-exiting");
      document.body.classList.remove("intro-active");
      document.body.classList.add("intro-done");
      setTimeout(() => {
        curtain.remove();
      }, 1150);
    }

    // Quiet opening: cross breathes in silence, then unveils
    const timer = setTimeout(dismiss, 2100);

    // Allow clicking or pressing a key to skip immediately
    curtain.addEventListener("click", () => {
      clearTimeout(timer);
      dismiss();
    });
    window.addEventListener(
      "keydown",
      () => {
        clearTimeout(timer);
        dismiss();
      },
      { once: true }
    );
  }

  let revealObserver = null;

  function initReveals() {
    const targets = document.querySelectorAll(".ma-reveal");
    if (!targets.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (revealObserver) {
      revealObserver.disconnect();
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.remove("from-top");
            el.classList.add("is-visible");
          } else {
            el.classList.remove("is-visible");
            // Remember whether element left above or below viewport for directional re-entry
            if (entry.boundingClientRect.top < 0) {
              el.classList.add("from-top");
            } else {
              el.classList.remove("from-top");
            }
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => revealObserver.observe(el));
  }

  function initStillnessEngine() {
    if (prefersReduced) {
      document.body.classList.add("is-still");
      return;
    }

    // Create subtle ambient halo that wakes when you slow down
    const halo = document.createElement("div");
    halo.id = "ma-ambient-halo";
    halo.setAttribute("aria-hidden", "true");
    document.body.appendChild(halo);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let lastMouseX = targetX;
    let lastMouseY = targetY;
    let lastScrollY = window.scrollY;
    let stillnessTimer = null;

    function markMoving() {
      document.body.classList.remove("is-still");
      document.body.classList.add("is-moving");
      clearTimeout(stillnessTimer);
      stillnessTimer = setTimeout(() => {
        document.body.classList.remove("is-moving");
        document.body.classList.add("is-still");
      }, 520);
    }

    window.addEventListener(
      "mousemove",
      (e) => {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        const speed = Math.hypot(dx, dy);
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        targetX = e.clientX;
        targetY = e.clientY;

        // Only fast motion quiets the page; slow gliding lets it stay awake
        if (speed > 22) {
          markMoving();
        } else if (!document.body.classList.contains("is-still")) {
          clearTimeout(stillnessTimer);
          stillnessTimer = setTimeout(() => {
            document.body.classList.remove("is-moving");
            document.body.classList.add("is-still");
          }, 360);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        const delta = Math.abs(window.scrollY - lastScrollY);
        lastScrollY = window.scrollY;
        if (delta > 6) {
          markMoving();
        }
      },
      { passive: true }
    );

    // Start in awake/still state right after intro completes
    stillnessTimer = setTimeout(() => {
      document.body.classList.add("is-still");
    }, 2400);

    // Slow, meditative lerp for ambient halo
    function animateHalo() {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;
      halo.style.transform = `translate3d(${currentX - 260}px, ${currentY - 260}px, 0)`;
      requestAnimationFrame(animateHalo);
    }
    requestAnimationFrame(animateHalo);
  }

  // Expose helper so dynamically loaded cards (Showreel, CV) can register for reveal
  window.MaMotion = {
    refreshReveals: initReveals
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initIntro();
      initReveals();
      initStillnessEngine();
    });
  } else {
    initIntro();
    initReveals();
    initStillnessEngine();
  }
})();
