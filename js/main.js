// Phone number for the request form. Visible call links are also in index.html.
const SHOP = {
  whatsapp: "639609177540",
  sms: "+639609177540",
  facebook: "https://www.facebook.com/share/1C634LRHFe/?mibextid=wwXIfr",
};

const form = document.querySelector("#quote-form");
const result = document.querySelector("#form-result");
const preview = document.querySelector("#request-preview");
const copyState = document.querySelector("#copy-state");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const header = document.querySelector(".site-header");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToId(id) {
  const target = document.querySelector(id);
  if (!target) return;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function closeNav() {
  if (!nav || !toggle) return;
  nav.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "Menu";
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });
}

function onScroll() {
  if (!header) return;
  header.classList.toggle("is-stuck", window.scrollY > 8);
}

onScroll();
document.addEventListener("scroll", onScroll, { passive: true });

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function prettyDate(value) {
  if (!value) return "";
  const [yearPart, month, day] = value.split("-").map(Number);
  return new Date(yearPart, month - 1, day).toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function fieldValue(name) {
  return String(new FormData(form).get(name) || "").trim();
}

function clearErrors() {
  form.querySelectorAll(".field-error").forEach((slot) => {
    slot.textContent = "";
  });
  form.querySelectorAll("[aria-invalid]").forEach((field) => {
    field.removeAttribute("aria-invalid");
  });
}

function showError(id, message) {
  const field = form.querySelector("#" + id);
  const slot = form.querySelector("#" + id + "-error");
  if (field) field.setAttribute("aria-invalid", "true");
  if (slot) slot.textContent = message;
  return field;
}

function buildMessage() {
  const pickupTime = fieldValue("pickupTime");
  const returnDate = fieldValue("returnDate");
  const returnTime = fieldValue("returnTime");
  const notes = fieldValue("notes");
  const lines = [
    "Hello D & I Cebu Car Rental, I would like to check availability.",
    "",
    `Name: ${fieldValue("name")}`,
    `Phone: ${fieldValue("phone")}`,
    `Service: ${fieldValue("service")}`,
    `Vehicle: ${fieldValue("vehicle") || "No preference"}`,
    `Pickup: ${fieldValue("pickup") || "Not specified"}`,
    `From: ${prettyDate(fieldValue("pickupDate"))}${pickupTime ? ` ${pickupTime}` : ""}`,
  ];

  if (returnDate) {
    lines.push(`Until: ${prettyDate(returnDate)}${returnTime ? ` ${returnTime}` : ""}`);
  }
  if (notes) lines.push(`Notes: ${notes}`);
  return lines.join("\n");
}

if (form && result && preview && copyState) {
  const min = todayISO();
  form.elements.pickupDate.min = min;
  form.elements.returnDate.min = min;

  form.elements.pickupDate.addEventListener("change", () => {
    form.elements.returnDate.min = form.elements.pickupDate.value || min;
  });

  form.addEventListener("input", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLElement) || !field.id) return;
    const slot = document.querySelector("#" + field.id + "-error");
    if (slot) slot.textContent = "";
    field.removeAttribute("aria-invalid");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    const phoneDigits = fieldValue("phone").replace(/\D/g, "");
    let firstInvalid = null;

    if (!fieldValue("name")) {
      showError("name", "Add your name.");
      firstInvalid = firstInvalid || form.querySelector("#name");
    }
    if (phoneDigits.length < 7) {
      showError("phone", "Add a phone number the shop can reach.");
      firstInvalid = firstInvalid || form.querySelector("#phone");
    }
    if (!fieldValue("service")) {
      showError("service", "Choose a service.");
      firstInvalid = firstInvalid || form.querySelector("#service");
    }
    if (!fieldValue("pickupDate")) {
      showError("pickup-date", "Choose a pickup date.");
      firstInvalid = firstInvalid || form.querySelector("#pickup-date");
    }
    if (fieldValue("pickupDate") && fieldValue("returnDate") && fieldValue("returnDate") < fieldValue("pickupDate")) {
      showError("return-date", "Return is before pickup.");
      firstInvalid = firstInvalid || form.querySelector("#return-date");
    }

    if (firstInvalid) {
      result.hidden = true;
      firstInvalid.focus();
      return;
    }

    const message = buildMessage();
    const encoded = encodeURIComponent(message);
    preview.value = message;
    document.querySelector("#send-whatsapp").href = `https://wa.me/${SHOP.whatsapp}?text=${encoded}`;
    document.querySelector("#send-sms").href = `sms:${SHOP.sms}?body=${encoded}`;
    result.hidden = false;

    try {
      await navigator.clipboard.writeText(message);
      copyState.textContent = "Copied. Paste it into Facebook if that button does not attach the text.";
    } catch {
      copyState.textContent = "Select the message above if a button does not open the app.";
    }

    result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    document.querySelector("#result-title").focus();
  });
}

document.querySelectorAll("[data-vehicle], [data-service]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!form) return;
    const service = button.getAttribute("data-service");
    const vehicle = button.getAttribute("data-vehicle");
    if (service) form.elements.service.value = service;
    if (vehicle) form.elements.vehicle.value = vehicle;
    closeNav();
    scrollToId("#visit");
    window.setTimeout(() => {
      const name = form.elements.name;
      if (name && !name.value) name.focus();
    }, reduceMotion ? 0 : 350);
  });
});
