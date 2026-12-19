const topbar = document.querySelector(".topbar");
const navToggle = document.querySelector(".nav-toggle");
const themeToggle = document.getElementById("theme-toggle");
const nav = document.getElementById("site-nav");
const navLinks = [...nav.querySelectorAll("a")];
const revealTargets = [...document.querySelectorAll("[data-reveal]")];
const contactForm = document.getElementById("contact-form");
const formStatus = document.querySelector(".form-status");
const API_BASE_URL = ["localhost", "127.0.0.1"].includes(window.location.hostname)
  ? "http://localhost:5000"
  : "";
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function getSavedTheme() {
  try {
    const savedTheme = window.localStorage.getItem("portfolio-theme");
    return savedTheme === "dark" || savedTheme === "light" ? savedTheme : "light";
  } catch (error) {
    console.warn("Unable to read the saved theme preference.", error);
    return "light";
  }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to day theme" : "Switch to night theme",
  );

  try {
    window.localStorage.setItem("portfolio-theme", theme);
  } catch (error) {
    console.warn("Unable to save the theme preference.", error);
  }
}

document.documentElement.dataset.theme = getSavedTheme();
themeToggle.setAttribute(
  "aria-pressed",
  String(document.documentElement.dataset.theme === "dark"),
);
themeToggle.setAttribute(
  "aria-label",
  document.documentElement.dataset.theme === "dark"
    ? "Switch to day theme"
    : "Switch to night theme",
);
themeToggle.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = contactForm.querySelector("button[type=submit]");
  const formData = new FormData(contactForm);

  submitButton.disabled = true;
  formStatus.textContent = "Sending...";
  formStatus.className = "form-status";

  try {
    const response = await fetch(`${API_BASE_URL}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData)),
    });
    const responseText = await response.text();
    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("The server is unavailable right now. Please try again later.");
    }

    if (!response.ok) {
      throw new Error(result.message || "Unable to send your message.");
    }

    contactForm.reset();
    formStatus.textContent = result.emailSent
      ? "Message sent successfully."
      : "Message saved. Gmail is not configured yet.";
    formStatus.classList.add("is-success");
  } catch (error) {
    formStatus.textContent = error.message;
    formStatus.classList.add("is-error");
  } finally {
    submitButton.disabled = false;
  }
});

function setNavOpen(open) {
  topbar.classList.toggle("nav-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  const spans = navToggle.querySelectorAll("span:not(.sr-only)");
  if (open) {
    spans[0].style.transform = "rotate(45deg) translate(4px, 4px)";
    spans[0].style.transition = "transform 0.25s ease";
    spans[1].style.opacity = "0";
    spans[1].style.transition = "opacity 0.15s ease";
    spans[2].style.transform = "rotate(-45deg) translate(4px, -4px)";
    spans[2].style.transition = "transform 0.25s ease";
  } else {
    spans[0].style.transform = "";
    spans[1].style.opacity = "";
    spans[2].style.transform = "";
  }
}

navToggle.addEventListener("click", () => {
  const open = !topbar.classList.contains("nav-open");
  setNavOpen(open);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setNavOpen(false);
  });
});

document.addEventListener("click", (event) => {
  if (!topbar.contains(event.target)) {
    setNavOpen(false);
  }
});

window.addEventListener("scroll", () => {
  let current = "";

  document.querySelectorAll("section[id]").forEach((section) => {
    const sectionTop = section.offsetTop - 150;

    if (window.scrollY >= sectionTop) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("is-active");

    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("is-active");
    }
  });
});

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

function animateCounters(container) {
  const counters = [...container.querySelectorAll('.count')];
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target) || 0;
    const duration = 1400;
    const start = performance.now();

    function writeValue(value) {
      counter.textContent = value;
    }

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(progress);
      const value = Math.round(target * eased);
      writeValue(value);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        writeValue(target);
      }
    }

    requestAnimationFrame(tick);
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        if (entry.target.id === "achievements") {
          animateCounters(entry.target);
        }
        revealObserver.unobserve(entry.target);
      }
    }
  },
  {
    threshold: 0.18,
    rootMargin: "0px 0px -8% 0px",
  },
);

revealTargets.forEach((target) => revealObserver.observe(target));

const activeObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) {
      return;
    }

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${visible.target.id}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  },
  {
    threshold: [0.2, 0.35, 0.5, 0.7],
    rootMargin: "-35% 0px -50% 0px",
  },
);

sections.forEach((section) => activeObserver.observe(section));

const roles = [
  "IT Engineering Student",
  "Full Stack Developer",
  "AI Enthusiast",
  "Problem Solver",
];

const typingText = document.getElementById("typing-text");

let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeEffect() {
  const currentRole = roles[roleIndex];

  if (!isDeleting) {
    typingText.textContent = currentRole.substring(0, charIndex + 1);

    charIndex++;

    if (charIndex === currentRole.length) {
      isDeleting = true;

      setTimeout(typeEffect, 2000);

      return;
    }
  } else {
    typingText.textContent = currentRole.substring(0, charIndex - 1);

    charIndex--;

    if (charIndex === 0) {
      isDeleting = false;

      roleIndex = (roleIndex + 1) % roles.length;
    }
  }

  setTimeout(typeEffect, isDeleting ? 50 : 90);
}

typeEffect();
const loader = document.getElementById("door-loader");
const car = loader.querySelector(".loader-progress");
const soundToggle = document.getElementById("car-sound-toggle");
const engineAudio = document.getElementById("car-engine-audio");

function showSoundToggle(isPlaying) {
  soundToggle.hidden = false;
  soundToggle.setAttribute("aria-pressed", String(isPlaying));
  soundToggle.textContent = isPlaying ? "Mute car sound" : "Enable car sound";
}

soundToggle.addEventListener("click", async () => {
  if (!engineAudio.paused) {
    engineAudio.pause();
    showSoundToggle(false);
    return;
  }

  try {
    await engineAudio.play();
    showSoundToggle(true);
  } catch (error) {
    console.error("Unable to play the car sound.", error);
    showSoundToggle(false);
    soundToggle.textContent = "Car sound unavailable";
  }
});

car.addEventListener("animationend", () => {
  engineAudio.pause();
  engineAudio.currentTime = 0;
  showSoundToggle(false);

  const portfolio = document.getElementById("portfolio-content");
  loader.classList.add("open");
  portfolio.classList.add("show");

  setTimeout(() => {
    engineAudio.pause();
    loader.remove();
  }, 1200);
});

window.addEventListener("load", () => {
  loader.classList.add("is-driving");
  engineAudio.play().then(
    () => showSoundToggle(true),
    (error) => {
      console.info("Browser blocked automatic car sound playback.", error);
      showSoundToggle(false);
    },
  );
});

fetch("/api/test")
    .then(response => response.json())
    .then(data => {
        console.log(data);
    })
    .catch(error => {
        console.error("Backend connection failed:", error);
    });

const skillStack = document.querySelector("[data-skill-stack]");

if (skillStack) {
  const stage = skillStack.querySelector("[data-skill-stage]");
  const cards = [...stage.querySelectorAll(".skill-card")];
  const resetButton = skillStack.querySelector("[data-stack-reset]");
  const status = skillStack.querySelector("[data-stack-status]");
  const hint = skillStack.querySelector("#skill-stack-hint");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const initialHint = hint.textContent.trim();
  const gravity = 1650;
  const restitution = 0.16;
  let bodies = [];
  let pickedBody = null;
  let frame = 0;
  let previousTime = 0;
  let stageVisible = false;
  let physicsEnabled = false;

  function announce(message) {
    status.textContent = message;
  }

  function setPicked(body) {
    if (pickedBody === body) {
      return;
    }

    if (pickedBody) {
      pickedBody.grabbed = false;
      pickedBody.element.classList.remove("is-picked");
      pickedBody.element.setAttribute("aria-pressed", "false");
    }

    pickedBody = body;

    if (body) {
      body.grabbed = true;
      body.element.classList.add("is-picked");
      body.element.setAttribute("aria-pressed", "true");
      announce(`${body.element.querySelector("strong").textContent} picked up.`);
    }
  }

  function measureBodies() {
    bodies.forEach((body) => {
      const cardBounds = body.element.getBoundingClientRect();
      body.width = cardBounds.width;
      body.height = cardBounds.height;
    });

    return { width: stage.clientWidth, height: stage.clientHeight };
  }

  function renderBody(body) {
    body.element.style.transform = `translate3d(${body.x}px, ${body.y}px, 0)`;
  }

  function keepInsideStage(body, size) {
    body.x = Math.max(0, Math.min(body.x, size.width - body.width));
    if (body.y + body.height > size.height) {
      body.y = size.height - body.height;
      if (body.vy > 0) {
        body.vy = 0;
        body.vx *= 0.84;
      }
    }
  }

  function resetStack() {
    if (!physicsEnabled) {
      announce(
        reducedMotion.matches
          ? "Reduced motion is enabled. The technologies are shown in a static layout."
          : "The stack is ready.",
      );
      return;
    }

    const size = measureBodies();
    const gap = 10;
    let x = 0;
    let row = 0;

    bodies.forEach((body) => {
      if (x > 0 && x + body.width > size.width) {
        row += 1;
        x = 0;
      }

      body.x = Math.min(x, size.width - body.width);
      body.y = -(row + 1) * (body.height + gap);
      x += body.width + gap;
      body.vx = 0;
      body.vy = 0;
      body.grabbed = false;
      body.element.classList.remove("is-picked");
      body.element.setAttribute("aria-pressed", "false");
      renderBody(body);
    });

    pickedBody = null;
    announce("The technology stack has been reset.");
  }

  function resolveCollision(a, b) {
    const overlapX = Math.min(a.x + a.width - b.x, b.x + b.width - a.x);
    const overlapY = Math.min(a.y + a.height - b.y, b.y + b.height - a.y);

    if (overlapX <= 0 || overlapY <= 0) {
      return;
    }

    const horizontal = overlapX < overlapY;
    const distance = horizontal ? overlapX : overlapY;
    const direction = horizontal
      ? a.x + a.width / 2 <= b.x + b.width / 2
        ? 1
        : -1
      : a.y + a.height / 2 <= b.y + b.height / 2
        ? 1
        : -1;
    const axis = horizontal ? "x" : "y";
    const velocityAxis = horizontal ? "vx" : "vy";
    const separation = distance + 0.01;

    if (a.grabbed) {
      b[axis] += direction * separation;
    } else if (b.grabbed) {
      a[axis] -= direction * separation;
    } else {
      a[axis] -= direction * separation / 2;
      b[axis] += direction * separation / 2;
    }

    const relativeVelocity = (b[velocityAxis] - a[velocityAxis]) * direction;
    if (relativeVelocity < 0) {
      const impulse = -(1 + restitution) * relativeVelocity;
      if (a.grabbed) {
        b[velocityAxis] += direction * impulse;
      } else if (b.grabbed) {
        a[velocityAxis] -= direction * impulse;
      } else {
        a[velocityAxis] -= direction * impulse / 2;
        b[velocityAxis] += direction * impulse / 2;
      }
    }
  }

  function animate(now) {
    if (!physicsEnabled || !stageVisible || reducedMotion.matches) {
      frame = 0;
      return;
    }

    const elapsed = Math.min((now - previousTime) / 1000, 0.032);
    previousTime = now;
    const size = measureBodies();

    bodies.forEach((body) => {
      if (!body.grabbed) {
        body.vy = Math.min(body.vy + gravity * elapsed, 1600);
        body.x += body.vx * elapsed;
        body.y += body.vy * elapsed;
      }
      keepInsideStage(body, size);
    });

    for (let pass = 0; pass < 3; pass += 1) {
      for (let i = 0; i < bodies.length; i += 1) {
        for (let j = i + 1; j < bodies.length; j += 1) {
          resolveCollision(bodies[i], bodies[j]);
        }
      }
      bodies.forEach((body) => keepInsideStage(body, size));
    }

    bodies.forEach(renderBody);
    frame = window.requestAnimationFrame(animate);
  }

  function startPhysics() {
    if (physicsEnabled || !stageVisible || reducedMotion.matches) {
      return;
    }

    bodies = cards.map((element) => {
      const name = element.querySelector("strong").textContent.trim();
      element.setAttribute("role", "button");
      element.setAttribute("tabindex", "0");
      element.setAttribute("aria-label", `${name}, draggable technology card`);
      element.setAttribute("aria-describedby", "skill-stack-hint");
      element.setAttribute("aria-pressed", "false");

      return { element, x: 0, y: 0, vx: 0, vy: 0, width: 0, height: 0, grabbed: false };
    });
    physicsEnabled = true;
    stage.classList.add("is-physics-enabled");
    resetStack();
    previousTime = performance.now();
    frame = window.requestAnimationFrame(animate);
  }

  function stopPhysics() {
    physicsEnabled = false;
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    pickedBody = null;
    stage.classList.remove("is-physics-enabled");

    cards.forEach((card) => {
      card.classList.remove("is-picked");
      card.removeAttribute("role");
      card.removeAttribute("tabindex");
      card.removeAttribute("aria-label");
      card.removeAttribute("aria-describedby");
      card.removeAttribute("aria-pressed");
      card.style.transform = "";
    });

    bodies = [];
  }

  function getLocalPoint(event) {
    const bounds = stage.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left - stage.clientLeft,
      y: event.clientY - bounds.top - stage.clientTop,
    };
  }

  cards.forEach((card) => {
    card.addEventListener("pointerdown", (event) => {
      if (!physicsEnabled || event.button !== 0) {
        return;
      }

      const body = bodies.find((candidate) => candidate.element === card);
      if (!body) {
        return;
      }

      event.preventDefault();
      card.focus();
      setPicked(body);
      const point = getLocalPoint(event);
      body.grabOffsetX = point.x - body.x;
      body.grabOffsetY = point.y - body.y;
      body.previousPointerX = point.x;
      body.previousPointerY = point.y;
      body.previousPointerTime = performance.now();
      card.setPointerCapture(event.pointerId);
    });

    card.addEventListener("pointermove", (event) => {
      const body = bodies.find((candidate) => candidate.element === card);
      if (!physicsEnabled || !body?.grabbed) {
        return;
      }

      const point = getLocalPoint(event);
      const now = performance.now();
      const elapsed = Math.max((now - body.previousPointerTime) / 1000, 0.001);
      const size = measureBodies();
      body.x = Math.max(
        0,
        Math.min(point.x - body.grabOffsetX, size.width - body.width),
      );
      body.y = Math.max(0, point.y - body.grabOffsetY);
      body.vx = Math.max(
        -1400,
        Math.min(1400, (point.x - body.previousPointerX) / elapsed),
      );
      body.vy = Math.max(
        -1400,
        Math.min(1400, (point.y - body.previousPointerY) / elapsed),
      );
      body.previousPointerX = point.x;
      body.previousPointerY = point.y;
      body.previousPointerTime = now;
    });

    function releasePointer(event) {
      const body = bodies.find((candidate) => candidate.element === card);
      if (physicsEnabled && body?.grabbed) {
        setPicked(null);
        if (card.hasPointerCapture(event.pointerId)) {
          card.releasePointerCapture(event.pointerId);
        }
        announce(`${card.querySelector("strong").textContent} dropped.`);
      }
    }

    card.addEventListener("pointerup", releasePointer);
    card.addEventListener("pointercancel", releasePointer);

    card.addEventListener("keydown", (event) => {
      if (!physicsEnabled) {
        return;
      }

      const body = bodies.find((candidate) => candidate.element === card);
      if (event.code === "Space") {
        event.preventDefault();
        if (body.grabbed) {
          setPicked(null);
          announce(`${card.querySelector("strong").textContent} dropped.`);
        } else {
          setPicked(body);
        }
      } else if (event.key === "Escape" && body.grabbed) {
        event.preventDefault();
        setPicked(null);
        announce(`${card.querySelector("strong").textContent} dropped.`);
      } else if (
        body.grabbed &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
      ) {
        event.preventDefault();
        const step = event.shiftKey ? 40 : 18;
        if (event.key === "ArrowUp") body.y -= step;
        if (event.key === "ArrowDown") body.y += step;
        if (event.key === "ArrowLeft") body.x -= step;
        if (event.key === "ArrowRight") body.x += step;
        const size = measureBodies();
        keepInsideStage(body, size);
        announce(
          `${card.querySelector("strong").textContent} moved. Press Space to drop it.`,
        );
      }
    });
  });

  resetButton.addEventListener("click", resetStack);

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      stageVisible = entries[0].isIntersecting;
      if (stageVisible) {
        startPhysics();
        if (physicsEnabled && !frame) {
          previousTime = performance.now();
          frame = window.requestAnimationFrame(animate);
        }
      } else if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    { rootMargin: "100px" },
  );
  visibilityObserver.observe(stage);

  function updateMotionPreference() {
    if (reducedMotion.matches) {
      stopPhysics();
      hint.textContent =
        "Motion is disabled by your reduced-motion preference. The technologies are shown in a static layout.";
    } else {
      hint.textContent = initialHint;
      startPhysics();
    }
  }

  reducedMotion.addEventListener("change", updateMotionPreference);
  window.addEventListener("resize", () => {
    if (physicsEnabled) {
      const size = measureBodies();
      bodies.forEach((body) => keepInsideStage(body, size));
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    } else if (!document.hidden && physicsEnabled && stageVisible && !frame) {
      previousTime = performance.now();
      frame = window.requestAnimationFrame(animate);
    }
  });

  updateMotionPreference();
}