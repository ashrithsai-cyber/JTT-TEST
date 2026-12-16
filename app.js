const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#nav-links");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navLinks.classList.remove("is-open");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();

const numberFrom = (form, name) => Number(new FormData(form).get(name));
const formatNumber = (value, maximumFractionDigits = 2) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits }).format(value);

document.querySelector("#pip-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const pair = new FormData(form).get("pair").trim().toUpperCase();
  const result = document.querySelector("#pip-result");
  if (!/^[A-Z]{3}\/[A-Z]{3}$/.test(pair)) {
    result.innerHTML = 'Enter a pair like EUR/USD <span>invalid pair</span>';
    return;
  }
  const pipSize = pair.endsWith("JPY") ? 0.01 : 0.0001;
  const pips = Math.abs(numberFrom(form, "exit") - numberFrom(form, "entry")) / pipSize;
  result.innerHTML = `${formatNumber(pips, 1)} <span>pips</span>`;
});

document.querySelector("#lot-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const balance = numberFrom(form, "balance");
  const risk = numberFrom(form, "risk");
  const stop = numberFrom(form, "stop");
  const pipValue = numberFrom(form, "pipValue");
  const output = document.querySelector("#lot-result");
  if (balance <= 0 || risk <= 0 || risk > 100 || stop <= 0 || pipValue <= 0) {
    output.innerHTML = 'Check your inputs <span>valid values required</span>';
    return;
  }
  const lots = (balance * (risk / 100)) / (stop * pipValue);
  output.innerHTML = `${formatNumber(lots, 3)} <span>standard lots</span>`;
});

document.querySelector("#profit-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const lots = numberFrom(form, "lots");
  const pips = numberFrom(form, "pips");
  const pipValue = numberFrom(form, "pipValue");
  const output = document.querySelector("#profit-result");
  if (lots <= 0 || pipValue <= 0) {
    output.innerHTML = 'Check your inputs <span>valid values required</span>';
    return;
  }
  const amount = lots * pips * pipValue;
  const formatted = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(amount);
  output.innerHTML = `${formatted} <span>estimated P/L</span>`;
});

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#form-status");
  if (!form.reportValidity()) return;

  const message = {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    enquiry: form.elements.message.value.trim(),
    createdAt: new Date().toISOString()
  };
  try {
    sessionStorage.setItem("traderafroz-enquiry", JSON.stringify(message));
  } catch (error) {
    status.textContent = "Your browser could not save this enquiry. Please copy your message before leaving this page.";
    status.classList.remove("is-success");
    return;
  }
  status.textContent = "Enquiry saved in this browser session. It has not been sent; contact details and a sending service are not configured.";
  status.classList.add("is-success");
  form.reset();
});
