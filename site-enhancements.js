(() => {
  "use strict";

  /* =====================================
     AI TAGS INNOVATION
     SITE ENHANCEMENTS
  ===================================== */

  // QUICK HELP CHAT

  const tools = document.createElement("div");
  tools.className = "site-enhancement-tools";

  tools.innerHTML = `
    <section
      class="site-chat-panel"
      id="siteChatPanel"
      aria-label="Website help assistant"
      aria-hidden="true"
    >
      <div class="site-chat-head">
        <strong>AI TAGS · Quick Help</strong>
        <button
          type="button"
          id="siteChatClose"
          aria-label="Close chat"
        >×</button>
      </div>

      <div
        class="site-chat-messages"
        id="siteChatMessages"
        aria-live="polite"
      >
        <div class="site-chat-message">
          Hi! Welcome to AI TAGS INNOVATION.
          How can we help you?
        </div>
      </div>

      <div class="site-chat-actions">
        <button type="button" data-question="services">
          Our services
        </button>

        <button type="button" data-question="process">
          How it works
        </button>

        <button type="button" data-question="pricing">
          Project pricing
        </button>

        <button type="button" data-question="contact">
          Contact details
        </button>
      </div>

      <form class="site-chat-input" id="siteChatForm">
        <input
          id="siteChatInput"
          type="text"
          maxlength="240"
          placeholder="Type a question..."
          aria-label="Type a question"
          autocomplete="off"
        />

        <button type="submit">Send</button>
      </form>
    </section>

    <button
      class="site-tool-button"
      id="siteChatToggle"
      type="button"
      aria-label="Open quick help assistant"
      aria-expanded="false"
      title="Quick help"
    >
      ✦
    </button>
  `;

  document.body.appendChild(tools);

  const panel = document.getElementById("siteChatPanel");
  const messages = document.getElementById("siteChatMessages");
  const toggle = document.getElementById("siteChatToggle");
  const close = document.getElementById("siteChatClose");

  const addMessage = (message, who = "assistant") => {
    const bubble = document.createElement("div");

    bubble.className = `site-chat-message ${who === "user" ? "user" : ""}`;

    bubble.textContent = message;

    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  };

  const replies = {
    services:
      "We offer Web Development, AI & Automation, Digital Marketing, and Software Development.",

    process:
      "First, we understand your requirements. Then we plan, design, develop, test and deliver your digital solution.",

    pricing:
      "Project pricing depends on your requirements, features and complexity. Contact our team for a customised quotation.",

    contact:
      "Contact AI TAGS INNOVATION on WhatsApp at +91 76038 98500 or email aitagsinnovation@gmail.com.",
  };

  const answerQuestion = (raw) => {
    const question = String(raw || "").toLowerCase();

    let answer;

    if (/service|website|marketing|automation|software|design/.test(question)) {
      answer = replies.services;
    } else if (/process|work|develop|how|steps/.test(question)) {
      answer = replies.process;
    } else if (/price|cost|budget|quote|quotation/.test(question)) {
      answer = replies.pricing;
    } else if (/contact|phone|whatsapp|email|call/.test(question)) {
      answer = replies.contact;
    } else {
      answer =
        "I can help with our services, project process, pricing and contact details. For detailed requirements, please contact our team.";
    }

    addMessage(answer);
  };

  const openChat = () => {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    toggle.setAttribute("aria-expanded", "true");
  };

  const closeChat = () => {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    if (panel.classList.contains("open")) {
      closeChat();
    } else {
      openChat();
    }
  });

  close.addEventListener("click", closeChat);

  tools.querySelectorAll("[data-question]").forEach((button) => {
    button.addEventListener("click", () => {
      addMessage(button.textContent.trim(), "user");
      answerQuestion(button.dataset.question);
    });
  });

  document
    .getElementById("siteChatForm")
    .addEventListener("submit", (event) => {
      event.preventDefault();

      const input = document.getElementById("siteChatInput");
      const question = input.value.trim();

      if (!question) return;

      addMessage(question, "user");
      answerQuestion(question);

      input.value = "";
      input.focus();
    });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeChat();
    }
  });

  /* =====================================
     PORTFOLIO SEARCH AND SORT
  ===================================== */

  const portfolio = document.querySelector(".portfolio-work");

  if (portfolio) {
    const filters = portfolio.querySelector(".portfolio-filters");
    const grid = portfolio.querySelector(".project-grid");

    if (filters && grid && !document.getElementById("portfolioSearch")) {
      const controls = document.createElement("div");

      controls.className = "portfolio-extra-controls";

      controls.innerHTML = `
        <input
          id="portfolioSearch"
          type="search"
          placeholder="Search projects..."
          aria-label="Search projects"
        />

        <select id="portfolioSort" aria-label="Sort projects">
          <option value="default">Default order</option>
          <option value="az">Name: A to Z</option>
          <option value="za">Name: Z to A</option>
        </select>
      `;

      filters.insertAdjacentElement("afterend", controls);

      const searchInput = document.getElementById("portfolioSearch");

      const sortSelect = document.getElementById("portfolioSort");

      const applyFilters = () => {
        const query = searchInput.value.trim().toLowerCase();
        const sort = sortSelect.value;

        const cards = Array.from(grid.querySelectorAll(".project-card"));

        cards.forEach((card, index) => {
          if (card.dataset.originalOrder === undefined) {
            card.dataset.originalOrder = String(index);
          }
        });

        if (sort === "az" || sort === "za") {
          cards.sort((a, b) => {
            const first = a.querySelector("h3")?.textContent.trim() || "";

            const second = b.querySelector("h3")?.textContent.trim() || "";

            return sort === "az"
              ? first.localeCompare(second)
              : second.localeCompare(first);
          });
        } else {
          cards.sort(
            (a, b) =>
              Number(a.dataset.originalOrder) - Number(b.dataset.originalOrder),
          );
        }

        cards.forEach((card) => grid.appendChild(card));

        const activeFilter =
          filters.querySelector("button.active")?.dataset.filter || "all";

        cards.forEach((card) => {
          const text = card.textContent.toLowerCase();

          const categoryMatch =
            activeFilter === "all" || card.dataset.category === activeFilter;

          const searchMatch = text.includes(query);

          card.hidden = !(categoryMatch && searchMatch);
        });
      };

      searchInput.addEventListener("input", applyFilters);
      sortSelect.addEventListener("change", applyFilters);

      filters.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
          setTimeout(applyFilters, 0);
        });
      });

      window.addEventListener("portfolio:updated", applyFilters);

      applyFilters();
    }
  }
})();
