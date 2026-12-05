/**
 * Portfolio Configuration
 * Auto-detects local development vs Vercel / production deployment.
 */
const CONFIG = {
  API_BASE_URL: (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && window.location.port !== "8000"
    ? "http://localhost:8000"
    : "",
  TYPING_ROLES: [
    "Software Engineering Student",
    "Aspiring Machine Learning Engineer",
    "C++ & Python Programmer",
    "Problem Solver & Linux Enthusiast"
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  initTypingAnimation();
  initNavigation();
  initScrollReveal();
  initContactForm();
  initChatbot();
  initProjectDemoButtons();
  document.getElementById("current-year").textContent = new Date().getFullYear();
});

/* ==========================================================================
   1. Typing Animation in Hero Section
   ========================================================================== */
function initTypingAnimation() {
  const typedElement = document.getElementById("typed-text");
  if (!typedElement) return;

  const roles = CONFIG.TYPING_ROLES;
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typeLoop() {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      typedElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typedElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? 45 : 85;

    if (!isDeleting && charIndex === currentRole.length) {
      speed = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      speed = 400;
    }

    setTimeout(typeLoop, speed);
  }

  typeLoop();
}

/* ==========================================================================
   2. Navigation, Mobile Toggle & Active Scroll Highlighting
   ========================================================================== */
function initNavigation() {
  const navbar = document.getElementById("navbar");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section");
  const backToTop = document.getElementById("back-to-top");

  // Mobile menu toggle
  mobileBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    mobileBtn.setAttribute("aria-expanded", isOpen);
    // Toggle icon between bars and X
    const icon = mobileBtn.querySelector("i");
    icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
  });

  // Close mobile menu on link click
  links.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
      mobileBtn.setAttribute("aria-expanded", "false");
      const icon = mobileBtn.querySelector("i");
      icon.className = "fa-solid fa-bars";
    });
  });

  // Close mobile menu on clicking outside
  document.addEventListener("click", (e) => {
    if (!navLinks.contains(e.target) && !mobileBtn.contains(e.target)) {
      navLinks.classList.remove("active");
      mobileBtn.setAttribute("aria-expanded", "false");
      const icon = mobileBtn.querySelector("i");
      icon.className = "fa-solid fa-bars";
    }
  });

  // Scroll-based navbar shadow and active section highlighting
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        // Navbar scroll effect
        if (window.scrollY > 10) {
          navbar.classList.add("scrolled");
        } else {
          navbar.classList.remove("scrolled");
        }

        // Active section highlighting
        let current = "";
        sections.forEach((section) => {
          const sectionTop = section.offsetTop - 120;
          if (window.scrollY >= sectionTop) {
            current = section.getAttribute("id");
          }
        });

        links.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${current}`) {
            link.classList.add("active");
          }
        });

        ticking = false;
      });
      ticking = true;
    }
  });

  // Back to top
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // CV download placeholder handler
  const cvBtn = document.getElementById("download-cv-btn");
  if (cvBtn) {
    cvBtn.addEventListener("click", (e) => {
      if (cvBtn.getAttribute("href") === "#") {
        e.preventDefault();
        showToast("CV placeholder: Replace the href with your actual resume PDF link in index.html.");
      }
    });
  }
}

/* ==========================================================================
   3. Scroll Reveal Observer with Staggering
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    // Fallback: show all elements immediately
    revealElements.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el, index) => {
    // Add stagger delay for grid children
    const parent = el.parentElement;
    if (parent && (
      parent.classList.contains("interests-grid") ||
      parent.classList.contains("skills-wrapper") ||
      parent.classList.contains("projects-grid")
    )) {
      const siblings = Array.from(parent.querySelectorAll(".reveal"));
      const childIndex = siblings.indexOf(el);
      el.style.setProperty("--reveal-delay", childIndex);
    }
    observer.observe(el);
  });
}

/* ==========================================================================
   4. Contact Form Validation
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    statusEl.textContent = "";
    statusEl.className = "form-status";

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    let isValid = true;

    // Clear previous errors and input error styles
    document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
    document.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));

    if (name.length < 2) {
      showFieldError("name", "Please enter your full name.");
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showFieldError("email", "Please enter a valid email address.");
      isValid = false;
    }

    if (subject.length < 3) {
      showFieldError("subject", "Please enter a subject (at least 3 characters).");
      isValid = false;
    }

    if (message.length < 10) {
      showFieldError("message", "Message must be at least 10 characters long.");
      isValid = false;
    }

    if (!isValid) return;

    // Opens user's default email client rather than faking server delivery
    const mailtoLink = `mailto:rahadh634@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

    statusEl.textContent = "Opening your default email client...";
    statusEl.className = "form-status status-success";

    window.location.href = mailtoLink;
  });

  function showFieldError(fieldId, message) {
    document.getElementById(`${fieldId}-error`).textContent = message;
    document.getElementById(fieldId).classList.add("input-error");
  }

  // Clear error on input
  ["name", "email", "subject", "message"].forEach((fieldId) => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.addEventListener("input", () => {
        field.classList.remove("input-error");
        document.getElementById(`${fieldId}-error`).textContent = "";
      });
    }
  });
}

/* ==========================================================================
   5. Project Demo Button Placeholders
   ========================================================================== */
function initProjectDemoButtons() {
  document.querySelectorAll(".project-demo-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (btn.getAttribute("href") === "#") {
        e.preventDefault();
        const projectName = btn.getAttribute("data-project") || "this project";
        showToast(`Live demo not yet available for "${projectName}". Replace the href with the actual demo URL.`);
      }
    });
  });
}

/* ==========================================================================
   6. Toast Notification Utility
   ========================================================================== */
function showToast(message, duration = 4000) {
  const toast = document.getElementById("toast-notification");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

/* ==========================================================================
   7. Real AI Chatbot Integration
   ========================================================================== */
function initChatbot() {
  const toggleBtn = document.getElementById("chatbot-toggle");
  const closeBtn = document.getElementById("close-chat-btn");
  const resetBtn = document.getElementById("reset-chat-btn");
  const chatWindow = document.getElementById("chatbot-window");
  const chatForm = document.getElementById("chatbot-form");
  const chatInput = document.getElementById("chatbot-input");
  const sendBtn = document.getElementById("chatbot-send");
  const messagesContainer = document.getElementById("chatbot-messages");
  const suggestedPrompts = document.getElementById("suggested-prompts");

  // Stores conversation turns for multi-turn context
  let conversationHistory = [];
  let isWaitingForResponse = false;

  // Toggle chat window
  toggleBtn.addEventListener("click", () => {
    const isOpen = chatWindow.classList.toggle("open");
    chatWindow.setAttribute("aria-hidden", !isOpen);
    if (isOpen) {
      chatInput.focus();
    }
  });

  // Close chat
  closeBtn.addEventListener("click", () => {
    chatWindow.classList.remove("open");
    chatWindow.setAttribute("aria-hidden", "true");
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && chatWindow.classList.contains("open")) {
      chatWindow.classList.remove("open");
      chatWindow.setAttribute("aria-hidden", "true");
    }
  });

  // Reset conversation
  resetBtn.addEventListener("click", () => {
    conversationHistory = [];
    isWaitingForResponse = false;
    chatInput.disabled = false;
    sendBtn.disabled = false;
    messagesContainer.innerHTML = `
      <div class="message ai-message">
        <div class="message-bubble">
          Conversation reset. Ask me anything about MD Rahad Hasan's background, skills, or projects!
        </div>
      </div>
    `;
  });

  // Handle suggested prompt chips (using event delegation)
  if (suggestedPrompts) {
    suggestedPrompts.addEventListener("click", (e) => {
      const chip = e.target.closest(".prompt-chip");
      if (chip && !isWaitingForResponse) {
        const question = chip.textContent;
        suggestedPrompts.remove();
        sendMessageToAI(question);
      }
    });
  }

  // Handle form submission
  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const userMessage = chatInput.value.trim();
    if (!userMessage || isWaitingForResponse) return;

    if (suggestedPrompts && suggestedPrompts.parentNode) {
      suggestedPrompts.remove();
    }

    chatInput.value = "";
    sendMessageToAI(userMessage);
  });

  function appendMessage(text, sender, isError = false) {
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${sender === "user" ? "user-message" : "ai-message"}`;

    const bubble = document.createElement("div");
    bubble.className = `message-bubble${isError ? " error-bubble" : ""}`;
    bubble.textContent = text;

    msgDiv.appendChild(bubble);
    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function showTypingIndicator() {
    const indicator = document.createElement("div");
    indicator.id = "ai-typing-indicator";
    indicator.className = "typing-indicator";
    indicator.setAttribute("aria-label", "AI is typing");
    indicator.innerHTML = "<span></span><span></span><span></span>";
    messagesContainer.appendChild(indicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById("ai-typing-indicator");
    if (indicator) indicator.remove();
  }

  async function sendMessageToAI(message) {
    isWaitingForResponse = true;
    appendMessage(message, "user");
    showTypingIndicator();
    chatInput.disabled = true;
    sendBtn.disabled = true;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

      const response = await fetch(`${CONFIG.API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: message,
          history: conversationHistory.slice(-20) // Keep last 20 turns max
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      removeTypingIndicator();

      if (!response.ok) {
        let errorMsg = "Unable to reach the AI assistant right now.";
        try {
          const data = await response.json();
          errorMsg = data.detail || errorMsg;
        } catch (e) {
          // Response wasn't JSON
        }
        appendMessage(errorMsg, "ai", true);
        return;
      }

      const data = await response.json();
      appendMessage(data.reply, "ai");

      // Update conversational context
      conversationHistory.push({ role: "user", content: message });
      conversationHistory.push({ role: "assistant", content: data.reply });

    } catch (error) {
      removeTypingIndicator();

      if (error.name === "AbortError") {
        appendMessage(
          "Request timed out. The AI backend may be slow or unreachable. Please try again.",
          "ai",
          true
        );
      } else {
        appendMessage(
          "Connection error: Ensure the Python FastAPI backend is running at " + CONFIG.API_BASE_URL + " and accessible.",
          "ai",
          true
        );
      }
    } finally {
      isWaitingForResponse = false;
      chatInput.disabled = false;
      sendBtn.disabled = false;
      chatInput.focus();
    }
  }
}
