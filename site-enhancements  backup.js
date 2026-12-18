(() => {
  "use strict";

  const API = "https://ai-tags-backend.onrender.com";
  const digits = (value) => String(value || "").replace(/\D/g, "");

  // Global theme switcher. The preference is shared across the site's pages.
  const themeButton = document.createElement("button");
  themeButton.className = "site-theme-toggle";
  themeButton.type = "button";
  themeButton.setAttribute("aria-label", "Toggle light and dark theme");
  themeButton.title = "Toggle theme";
  const applyTheme = () => {
    const light = localStorage.getItem("aitags-theme") === "light";
    document.body.classList.toggle("site-light-mode", light);
    themeButton.textContent = light ? "☾" : "☼";
    themeButton.setAttribute("aria-pressed", String(light));
  };
  themeButton.addEventListener("click", () => {
    localStorage.setItem(
      "aitags-theme",
      document.body.classList.contains("site-light-mode") ? "dark" : "light",
    );
    applyTheme();
  });
  document.body.appendChild(themeButton);
  applyTheme();

  // Helpful FAQ assistant. It uses approved site information and hands off to WhatsApp.
  const tools = document.createElement("div");
  tools.className = "site-enhancement-tools";
  tools.innerHTML = `
    <section class="site-chat-panel" id="siteChatPanel" aria-label="Website help assistant">
      <div class="site-chat-head"><strong>AI TAGS · Quick Help</strong><button type="button" id="siteChatClose" aria-label="Close chat">×</button></div>
      <div class="site-chat-messages" id="siteChatMessages" aria-live="polite">
        <div class="site-chat-message">Hi! I can help you explore our services, project process and contact options. What would you like to know?</div>
      </div>
      <div class="site-chat-actions">
        <button type="button" data-question="services">Our services</button>
        <button type="button" data-question="process">How it works</button>
        <button type="button" data-question="pricing">Project pricing</button>
        <button type="button" data-question="contact">Contact details</button>
      </div>
      <form class="site-chat-input" id="siteChatForm"><input id="siteChatInput" maxlength="240" placeholder="Type a question..." aria-label="Type a question" /><button type="submit">Send</button></form>
    </section>
    <button class="site-tool-button" id="siteChatToggle" type="button" aria-label="Open quick help assistant" title="Quick help">✦</button>
  `;
  document.body.appendChild(tools);

  const panel = document.getElementById("siteChatPanel");
  const messages = document.getElementById("siteChatMessages");
  const addMessage = (text, who = "assistant") => {
    const bubble = document.createElement("div");
    bubble.className = `site-chat-message ${who === "user" ? "user" : ""}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  };
  const replies = {
    services:
      "We offer Web Development, Digital Marketing, AI & Automation, and UI/UX Design.",
    process:
      "We understand your requirements, plan the scope, design and develop the solution, then review it with you before launch.",
    pricing:
      "Every project is different. Use the Project Cost Calculator on the homepage to share your scope and expected budget. Our team will prepare a tailored quotation.",
    contact:
      "You can reach AI TAGS INNOVATION on WhatsApp at +91 76038 98500 or email aitagsinnovation@gmail.com.",
  };
  const answerQuestion = (raw) => {
    const q = String(raw || "").toLowerCase();
    let answer;
    if (/service|website|marketing|automation|design/.test(q))
      answer = replies.services;
    else if (/process|work|develop|how/.test(q)) answer = replies.process;
    else if (/price|cost|budget|quote|quotation/.test(q))
      answer = replies.pricing;
    else if (/contact|phone|whatsapp|email|call/.test(q))
      answer = replies.contact;
    else
      answer =
        "I can help with services, project process, pricing and contact details. For a detailed requirement, please contact our team directly.";
    addMessage(answer);
  };
  document
    .getElementById("siteChatToggle")
    .addEventListener("click", () => panel.classList.toggle("open"));
  document
    .getElementById("siteChatClose")
    .addEventListener("click", () => panel.classList.remove("open"));
  tools.querySelectorAll("[data-question]").forEach((button) => {
    button.addEventListener("click", () => {
      addMessage(button.textContent, "user");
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
    });

  // Live public aggregate metrics (never expose individual visitor records).
  const statsSection = document.getElementById("liveStats");
  if (statsSection) {
    Promise.all([
      fetch(`${API}/api/visitors/analytics`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`${API}/api/projects`)
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ]).then(([analytics, projects]) => {
      const values = {
        visits: Number(analytics?.totalVisits || 0),
        visitors: Number(analytics?.uniqueVisitors || 0),
        projects: Array.isArray(projects) ? projects.length : 0,
      };
      Object.entries(values).forEach(([key, value]) => {
        const node = statsSection.querySelector(`[data-stat="${key}"]`);
        if (!node) return;
        const start = performance.now();
        const duration = 900;
        const animate = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          node.textContent = Math.round(
            value * (1 - Math.pow(1 - progress, 3)),
          ).toLocaleString("en-IN");
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      });
    });
  }

  // Project scope planner: builds a detailed brief, not a fabricated fixed-price quote.
  const planner = document.getElementById("costPlannerForm");
  if (planner) {
    planner.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = {
        service: document.getElementById("calcService").value,
        scope: document.getElementById("calcScope").value,
        timeline: document.getElementById("calcTimeline").value,
        budget: document.getElementById("calcBudget").value,
        notes: document.getElementById("calcNotes").value.trim(),
      };
      const brief = [
        "Project Cost Calculator Brief",
        `Service: ${data.service}`,
        `Scope: ${data.scope}`,
        `Timeline: ${data.timeline}`,
        `Expected budget: ${data.budget}`,
        `Requirements: ${data.notes || "Not specified"}`,
      ].join("\n");
      document.getElementById("calcResultTitle").textContent =
        `${data.service} · ${data.scope}`;
      document.getElementById("calcResultText").textContent =
        `Timeline: ${data.timeline}. Budget: ${data.budget}. Your project brief is ready to send to our team.`;
      const details = document.getElementById("projectDetails");
      const service = document.getElementById("serviceType");
      if (details) details.value = brief;
      if (service) service.value = data.service;
      const contact = document.getElementById("contact");
      if (contact)
        contact.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // Existing enquiry endpoint; show the generated reference so it can be tracked.
  const enquiryForm = document.getElementById("enquiryForm");
  if (enquiryForm) {
    enquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = document.getElementById("submitEnquiry");
      const message = document.getElementById("enquiryMessage");
      const payload = {
        customerName: document.getElementById("customerName").value.trim(),
        phoneNumber: document.getElementById("phoneNumber").value.trim(),
        serviceType: document.getElementById("serviceType").value,
        projectDetails: document.getElementById("projectDetails").value.trim(),
        whatsappConsent: Boolean(
          document.getElementById("whatsappConsent")?.checked,
        ),
      };
      if (
        !payload.customerName ||
        !payload.phoneNumber ||
        !payload.projectDetails
      )
        return;
      button.disabled = true;
      button.textContent = "SENDING...";
      message.textContent = "Submitting your enquiry...";
      try {
        const response = await fetch(`${API}/api/enquiries`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Enquiry could not be submitted.");
        const saved = await response.json();
        message.textContent = `Thank you! Your enquiry was submitted. Reference ID: ${saved.id}. Save this ID to track your enquiry.`;
        enquiryForm.reset();
        const trackId = document.getElementById("trackingId");
        const trackPhone = document.getElementById("trackingPhone");
        if (trackId) trackId.value = saved.id || "";
        if (trackPhone) trackPhone.value = payload.phoneNumber;
      } catch (error) {
        message.textContent =
          "We couldn't submit your enquiry right now. Please try again or contact us on WhatsApp.";
      } finally {
        button.disabled = false;
        button.textContent = "SUBMIT ENQUIRY →";
      }
    });
  }

  // Privacy-preserving public tracking: backend returns status only after ID + phone match.
  const trackingForm = document.getElementById("enquiryTrackingForm");
  if (trackingForm) {
    trackingForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const result = document.getElementById("trackingResult");
      const id = document.getElementById("trackingId").value.trim();
      const phone = document.getElementById("trackingPhone").value.trim();
      result.textContent = "Checking your enquiry...";
      try {
        const url = `${API}/api/enquiries/track/${encodeURIComponent(id)}?phoneNumber=${encodeURIComponent(phone)}`;
        const response = await fetch(url);
        if (response.status === 404)
          throw new Error(
            "No matching enquiry was found. Check your reference ID and registered phone number.",
          );
        if (!response.ok)
          throw new Error(
            "Unable to check status right now. Please try again later.",
          );
        const data = await response.json();
        const status = document.createElement("span");
        status.className = "tracking-status";
        status.textContent = `Reference #${data.id} · ${data.status.replaceAll("_", " ")} · Service: ${data.serviceType} · Received: ${data.enquiryDate || "Date unavailable"}`;
        result.replaceChildren(status);
      } catch (error) {
        result.textContent = error.message;
      }
    });
  }

  // Search + sort enhancement for the existing portfolio cards.
  if (document.querySelector(".portfolio-work")) {
    const filters = document.querySelector(".portfolio-filters");
    const grid = document.querySelector(".project-grid");
    if (filters && grid && !document.getElementById("portfolioSearch")) {
      const controls = document.createElement("div");
      controls.className = "portfolio-extra-controls";
      controls.innerHTML = `<input id="portfolioSearch" type="search" placeholder="Search projects..." aria-label="Search projects" /><select id="portfolioSort" aria-label="Sort projects"><option value="default">Default order</option><option value="az">Name: A to Z</option><option value="za">Name: Z to A</option></select>`;
      filters.insertAdjacentElement("afterend", controls);
      const apply = () => {
        const query = document
          .getElementById("portfolioSearch")
          .value.trim()
          .toLowerCase();
        const sort = document.getElementById("portfolioSort").value;
        const cards = Array.from(grid.querySelectorAll(".project-card"));
        cards.forEach((card, index) => {
          if (card.dataset.originalOrder === undefined) {
            card.dataset.originalOrder = String(index);
          }
        });
        if (sort === "az" || sort === "za") {
          cards
            .sort((a, b) => {
              const x = a.querySelector("h3")?.textContent || "";
              const y = b.querySelector("h3")?.textContent || "";
              return sort === "az" ? x.localeCompare(y) : y.localeCompare(x);
            })
            .forEach((card) => grid.appendChild(card));
        } else {
          cards
            .sort(
              (a, b) =>
                Number(a.dataset.originalOrder) -
                Number(b.dataset.originalOrder),
            )
            .forEach((card) => grid.appendChild(card));
        }
        const active =
          document.querySelector(".portfolio-filters button.active")?.dataset
            .filter || "all";
        cards.forEach((card) => {
          const text = card.textContent.toLowerCase();
          const categoryMatch =
            active === "all" || card.dataset.category === active;
          card.style.display =
            categoryMatch && text.includes(query) ? "" : "none";
        });
      };
      document
        .getElementById("portfolioSearch")
        .addEventListener("input", apply);
      document
        .getElementById("portfolioSort")
        .addEventListener("change", apply);
      document
        .querySelectorAll(".portfolio-filters button")
        .forEach((button) => {
          button.addEventListener("click", () => setTimeout(apply, 0));
        });
      window.addEventListener("portfolio:updated", apply);
      apply();
    }
  }
})();
