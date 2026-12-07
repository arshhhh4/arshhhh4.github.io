/**
 * Custom JavaScript - Arsh Singh CV
 * Laboratory Work 11: contact form (data collection, validation,
 * phone formatting, average rating, clear button).
 */
(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return; // the form exists only on contact.html

  const submitBtn = document.getElementById("submit-btn");
  const clearBtn = document.getElementById("clear-btn");
  const results = document.getElementById("form-results");
  const resultsList = document.getElementById("results-list");
  const resultsAverage = document.getElementById("results-average");

  // Field ids and the labels used when the data is shown below the form
  const FIELDS = {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone number",
    address: "Address",
    rating1: "Website design rating",
    rating2: "CV clarity rating",
    rating3: "Likelihood to contact rating",
  };

  const RATINGS = ["rating1", "rating2", "rating3"];

  const NAME_PATTERN = /^\p{L}+$/u; // letters only (also Lithuanian letters such as ą, č, ž)
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_PREFIX = "+370";
  const PHONE_DIGITS = 8; // 6xx xxxxx

  // Fields the user has already interacted with (errors are shown only for these)
  const touched = new Set();

  const input = (id) => document.getElementById(id);

  /* ---------- Validation rules: return an error message or "" ---------- */

  function validateField(id) {
    const value = input(id).value.trim();

    switch (id) {
      case "firstName":
      case "lastName":
        if (value === "") return "This field is required.";
        if (!NAME_PATTERN.test(value)) return "Only letters are allowed.";
        return "";

      case "email":
        if (value === "") return "This field is required.";
        if (!EMAIL_PATTERN.test(value)) return "Enter a valid email, e.g. name@example.com.";
        return "";

      case "phone": {
        const digits = phoneDigits(value);
        if (digits === "") return "This field is required.";
        if (digits[0] !== "6") return "A Lithuanian mobile number starts with 6 (+370 6xx xxxxx).";
        if (digits.length < PHONE_DIGITS) return "The number is too short (+370 6xx xxxxx).";
        return "";
      }

      case "address":
        if (value === "") return "This field is required.";
        if (value.length < 5) return "The address is too short.";
        return "";

      default: {
        // rating1, rating2, rating3
        if (value === "") return "Required.";
        const number = Number(value);
        if (!Number.isInteger(number) || number < 1 || number > 10) {
          return "Enter a whole number from 1 to 10.";
        }
        return "";
      }
    }
  }

  function showFieldState(id, message) {
    const field = input(id);
    const errorBox = document.getElementById(id + "-error");

    if (!touched.has(id)) {
      field.classList.remove("is-invalid", "is-valid");
      field.removeAttribute("aria-invalid");
      errorBox.textContent = "";
      return;
    }

    field.classList.toggle("is-invalid", message !== "");
    field.classList.toggle("is-valid", message === "");
    field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
    errorBox.textContent = message;
  }

  // Validate every field; the submit button is enabled only if all fields are valid
  function updateForm() {
    let allValid = true;

    for (const id of Object.keys(FIELDS)) {
      const message = validateField(id);
      if (message !== "") allValid = false;
      showFieldState(id, message);
    }

    submitBtn.disabled = !allValid;
    return allValid;
  }

  /* ---------- Phone number formatting: +370 6xx xxxxx ---------- */

  // Returns only the subscriber digits (without the 370 country code)
  function phoneDigits(value) {
    let rest = value.trim();
    if (rest.startsWith(PHONE_PREFIX)) {
      rest = rest.slice(PHONE_PREFIX.length);
    }

    let digits = rest.replace(/\D/g, "");

    // Pasted numbers: "370 6..." or the local form "86..."
    if (!value.trim().startsWith(PHONE_PREFIX)) {
      if (digits.startsWith("370") && digits.length > 3) digits = digits.slice(3);
      else if (digits.startsWith("8") && digits.length > 1) digits = digits.slice(1);
    }

    return digits.slice(0, PHONE_DIGITS);
  }

  function formatPhone(digits) {
    if (digits === "") return "";
    let formatted = PHONE_PREFIX + " " + digits.slice(0, 3);
    if (digits.length > 3) formatted += " " + digits.slice(3);
    return formatted;
  }

  const phoneInput = input("phone");

  // Allow only digits to be typed (control keys such as Backspace still work)
  phoneInput.addEventListener("beforeinput", (event) => {
    if (event.inputType === "insertText" && event.data && /\D/.test(event.data)) {
      event.preventDefault();
    }
  });

  phoneInput.addEventListener("input", () => {
    phoneInput.value = formatPhone(phoneDigits(phoneInput.value));
  });

  /* ---------- Real-time validation ---------- */

  for (const id of Object.keys(FIELDS)) {
    const field = input(id);

    field.addEventListener("input", () => {
      touched.add(id);
      updateForm();
    });

    field.addEventListener("blur", () => {
      touched.add(id);
      updateForm();
    });
  }

  /* ---------- Submit: collect data, log it and show it below the form ---------- */

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // do not reload the page

    // Show errors for all fields if someone submits with Enter too early
    Object.keys(FIELDS).forEach((id) => touched.add(id));
    if (!updateForm()) return;

    const formData = {
      firstName: input("firstName").value.trim(),
      lastName: input("lastName").value.trim(),
      email: input("email").value.trim(),
      phone: input("phone").value.trim(),
      address: input("address").value.trim(),
      rating1: Number(input("rating1").value),
      rating2: Number(input("rating2").value),
      rating3: Number(input("rating3").value),
    };

    console.log(formData);

    const average = RATINGS.reduce((sum, id) => sum + formData[id], 0) / RATINGS.length;

    renderResults(formData, average);
  });

  function renderResults(data, average) {
    resultsList.innerHTML = "";

    for (const [key, label] of Object.entries(FIELDS)) {
      const row = document.createElement("p");
      const name = document.createElement("span");
      name.className = "result-label";
      name.textContent = label + ": ";
      row.append(name, String(data[key])); // textContent-style output, no HTML injection
      resultsList.appendChild(row);
    }

    resultsAverage.textContent =
      data.firstName + " " + data.lastName + ": " + average.toFixed(1);

    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- Clear: back to the initial state without reloading ---------- */

  clearBtn.addEventListener("click", () => {
    form.reset();
    touched.clear();
    updateForm(); // removes error messages and red/green outlines, disables Submit

    resultsList.innerHTML = "";
    resultsAverage.textContent = "";
    results.hidden = true;

    input("firstName").focus();
  });

  updateForm();
})();
