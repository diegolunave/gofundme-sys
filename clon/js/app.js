
// =====================================
// 1. MENÚ RESPONSIVE
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
    });
  });
}


// =====================================
// 2. COMPARTIR CAMPAÑA
// =====================================

const shareButton = document.getElementById("shareCampaign");

if (shareButton) {
  shareButton.addEventListener("click", async () => {
    const shareData = {
      title: "Una oportunidad para aprender",
      text: "Conoce esta campaña solidaria de Impulsa.",
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
        shareButton.textContent = "¡Enlace copiado!";
      } else {
        shareButton.textContent = "No se pudo compartir";
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        shareButton.textContent = "No se pudo compartir";
      }
    }
  });
}


// =====================================
// 3. SELECCIÓN DE DONACIÓN
// =====================================

const amountButtons = document.querySelectorAll(".amount-option");
const customAmount = document.getElementById("customAmount");
const selectedAmount = document.getElementById("selectedAmount");

let donationAmount = 25;

function updateDonationAmount(amount) {
  donationAmount = amount;

  if (selectedAmount) {
    selectedAmount.textContent =
      "$" + amount.toFixed(2);
  }
}

amountButtons.forEach(button => {
  button.addEventListener("click", () => {
    amountButtons.forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");

    customAmount.value = "";

    const amount = Number(button.dataset.amount);

    updateDonationAmount(amount);
  });
});

if (customAmount) {
  customAmount.addEventListener("input", () => {
    amountButtons.forEach(item =>
      item.classList.remove("active")
    );

    const amount = Number(customAmount.value);

    if (Number.isFinite(amount) && amount > 0) {
      updateDonationAmount(amount);
    } else {
      updateDonationAmount(0);
    }
  });
}


// =====================================
// 4. VALIDAR Y SIMULAR DONACIÓN
// =====================================

const donationForm = document.getElementById("donationForm");
const formMessage = document.getElementById("formMessage");

if (donationForm) {
  donationForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document
      .getElementById("donorName").value.trim();

    const email = document
      .getElementById("donorEmail").value.trim();

    const anonymous = document
      .getElementById("anonymousDonation").checked;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    formMessage.className = "form-message";

    if (!Number.isFinite(donationAmount) ||
        donationAmount <= 0) {
      showMessage("Selecciona un monto válido.", "error");
      return;
    }

    if (!name) {
      showMessage("Introduce tu nombre completo.", "error");
      return;
    }

    if (!emailPattern.test(email)) {
      showMessage("Introduce un correo electrónico válido.", "error");
      return;
    }

    const displayName = anonymous ? "Donante anónimo" : name;

    showMessage(
      `¡Gracias, ${displayName}! Tu donación simulada de $${donationAmount.toFixed(2)} fue registrada correctamente en esta demostración.`,
      "success"
    );

    donationForm.reset();

    amountButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.amount === "25"
      );
    });

    updateDonationAmount(25);
  });
}

function showMessage(message, type) {
  if (!formMessage) return;

  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
}
