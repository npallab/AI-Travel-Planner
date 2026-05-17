const loaderMessages = [
  "Searching for the best options...",
  "Comparing hotels and resorts...",
  "Crafting your perfect itinerary...",
  "Almost there — adding the finishing touches...",
];

let loaderInterval = null;

function showSection(id) {
  ["formSection", "loadingSection", "resultSection"].forEach((s) => {
    document.getElementById(s).classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
}

function startLoader() {
  let i = 0;
  const el = document.getElementById("loaderMsg");
  el.textContent = loaderMessages[0];
  loaderInterval = setInterval(() => {
    i = (i + 1) % loaderMessages.length;
    el.textContent = loaderMessages[i];
  }, 2200);
}

function stopLoader() {
  clearInterval(loaderInterval);
}

async function generateItinerary() {
  const place = document.getElementById("place").value.trim();
  const days = document.getElementById("days").value.trim();
  const price_range = document.getElementById("price_range").value.trim();
  const currency = document.getElementById("currency").value;
  const theme = document.getElementById("theme").value;

  if (!place || !days || !price_range || !theme) {
    shakeForm();
    return;
  }

  const btn = document.getElementById("generateBtn");
  btn.disabled = true;

  showSection("loadingSection");
  startLoader();

  try {
    const response = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ place, days, price_range, currency, theme }),
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    const data = await response.json();
    stopLoader();
    renderResult(data, { days, theme });
    showSection("resultSection");
  } catch (err) {
    stopLoader();
    showSection("formSection");
    btn.disabled = false;
    showError(err.message || "Something went wrong. Please try again.");
  }
}

function renderResult(data, meta) {
  document.getElementById("tripName").textContent = data.name || "Your Trip";
  document.getElementById("tripDescription").textContent = data.general_description || "";
  document.getElementById("metaPriceRange").textContent = "💰 " + (data.price_range || "");
  document.getElementById("metaTheme").textContent = "🎭 " + (meta.theme || "");
  document.getElementById("metaDays").textContent = "🗓 " + (meta.days || "") + " Days";

  const grid = document.getElementById("hotelsGrid");
  grid.innerHTML = "";

  const hotels = data.hotels || [];
  hotels.forEach((hotel, i) => {
    const card = document.createElement("div");
    card.className = "hotel-card";
    card.style.animationDelay = `${i * 0.12}s`;

    const imgHTML = hotel.imagelink
      ? `<img src="${escapeHTML(hotel.imagelink)}" alt="${escapeHTML(hotel.hotel_name)}" onerror="this.parentElement.innerHTML='<span class=hotel-img-placeholder>🏨</span>'">`
      : `<span class="hotel-img-placeholder">🏨</span>`;

    card.innerHTML = `
      <div class="hotel-img-wrap">${imgHTML}</div>
      <div class="hotel-body">
        <h4 class="hotel-name">${escapeHTML(hotel.hotel_name)}</h4>
        <p class="hotel-desc">${escapeHTML(hotel.description)}</p>
        ${hotel.link ? `<a href="${escapeHTML(hotel.link)}" target="_blank" rel="noopener" class="hotel-link">Book Now →</a>` : ""}
      </div>
    `;
    grid.appendChild(card);
  });
}

function resetForm() {
  document.getElementById("generateBtn").disabled = false;
  showSection("formSection");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function shakeForm() {
  const card = document.querySelector(".form-card");
  card.style.animation = "none";
  card.offsetHeight; // reflow
  card.style.animation = "shake 0.4s ease";
  setTimeout(() => (card.style.animation = ""), 500);

  // Highlight empty fields
  ["place", "days", "price_range", "theme"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      el.style.borderColor = "#e06c6c";
      setTimeout(() => (el.style.borderColor = ""), 2000);
    }
  });
}

function showError(msg) {
  const existing = document.querySelector(".error-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = "error-toast";
  toast.style.cssText = `
    position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%);
    background: rgba(220, 80, 60, 0.15); border: 1px solid rgba(220,80,60,0.35);
    color: #f5a09a; padding: 14px 28px; border-radius: 12px;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    z-index: 1000; backdrop-filter: blur(12px);
    animation: fadeUp 0.3s ease both;
  `;
  toast.textContent = "⚠ " + msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function escapeHTML(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Add shake keyframe dynamically
const style = document.createElement("style");
style.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)}
    20%{transform:translateX(-8px)}
    40%{transform:translateX(8px)}
    60%{transform:translateX(-5px)}
    80%{transform:translateX(5px)}
  }
`;
document.head.appendChild(style);