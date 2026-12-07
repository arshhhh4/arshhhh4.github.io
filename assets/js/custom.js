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

/**
 * Laboratory Work 12: interactive skill progress module (progress.html).
 * Skill cards are generated from an array, statuses can be changed,
 * XP / level / rank / progress bar / statistics are recalculated automatically
 * and the statuses are saved in Local Storage.
 */
(function () {
  "use strict";

  const board = document.querySelector(".progress-module .kanban-board");
  if (!board) return; // the module exists only on progress.html

  const STORAGE_KEY = "arshCvSkillProgress";

  // The three statuses: value stored in the data, CSS/column key and column element id
  const STATUSES = [
    { name: "Planned", key: "planned" },
    { name: "In Progress", key: "progress" },
    { name: "Completed", key: "completed" },
  ];

  // Initial skills (same as Laboratory Work 10): total 405 XP
  const INITIAL_SKILLS = [
    { id: "typescript", name: "TypeScript", icon: "bi-filetype-tsx", status: "Planned", xp: 60 },
    { id: "react", name: "React Framework", icon: "bi-boxes", status: "Planned", xp: 80 },
    { id: "js-dom", name: "JavaScript DOM", icon: "bi-braces", status: "In Progress", xp: 50 },
    { id: "node", name: "Node.js & Express", icon: "bi-server", status: "In Progress", xp: 70 },
    { id: "responsive", name: "Responsive Design", icon: "bi-phone", status: "In Progress", xp: 40 },
    { id: "html", name: "HTML Structure", icon: "bi-filetype-html", status: "Completed", xp: 30 },
    { id: "css", name: "CSS Layout", icon: "bi-palette", status: "Completed", xp: 40 },
    { id: "git", name: "Git & GitHub", icon: "bi-git", status: "Completed", xp: 35 },
  ];

  // Level and rank system: "next" is the XP needed for the next level
  const LEVELS = [
    { level: 1, min: 0, next: 50, rank: "Beginner" },
    { level: 2, min: 50, next: 150, rank: "Trainee" },
    { level: 3, min: 150, next: 300, rank: "Specialist" },
    { level: 4, min: 300, next: null, rank: "Professional" },
  ];

  let skills = loadSkills();

  /* ---------- Local Storage ---------- */

  // Returns a fresh copy of the initial skills (so resetting never changes the original array)
  function getInitialSkills() {
    return INITIAL_SKILLS.map((skill) => ({ ...skill }));
  }

  // Loads saved statuses; falls back to the initial data if nothing valid is saved
  function loadSkills() {
    const result = getInitialSkills();

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || typeof saved !== "object") return result;

      for (const skill of result) {
        const savedStatus = saved[skill.id];
        if (STATUSES.some((status) => status.name === savedStatus)) {
          skill.status = savedStatus;
        }
      }
    } catch (error) {
      // Local Storage blocked or data corrupted: use the initial states
    }

    return result;
  }

  // Saves only what changes: { skillId: status }
  function saveSkills() {
    const statuses = {};
    skills.forEach((skill) => {
      statuses[skill.id] = skill.status;
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
    } catch (error) {
      // Saving is not possible (e.g. private mode); the module still works
    }
  }

  /* ---------- Rendering the cards ---------- */

  function getStatus(name) {
    return STATUSES.find((status) => status.name === name);
  }

  // Creates one skill card element from a skill object
  function createSkillCard(skill) {
    const status = getStatus(skill.status);

    const card = document.createElement("article");
    card.className = "skill-card";
    card.dataset.status = status.key;
    card.dataset.xp = skill.xp;

    const top = document.createElement("div");
    top.className = "skill-card-top";

    const icon = document.createElement("i");
    icon.className = "bi " + skill.icon + " skill-card-icon";
    icon.setAttribute("aria-hidden", "true");

    const name = document.createElement("h4");
    name.className = "skill-card-name";
    name.textContent = skill.name;

    top.append(icon, name);

    const meta = document.createElement("div");
    meta.className = "skill-card-meta";

    const badge = document.createElement("span");
    badge.className = "skill-status status-" + status.key;
    badge.textContent = status.name;

    const xp = document.createElement("span");
    xp.className = "skill-xp";
    xp.textContent = skill.xp + " XP";

    meta.append(badge, xp);

    // Status selector: lets the user move the card to any of the 3 statuses
    const control = document.createElement("label");
    control.className = "skill-move";

    const controlText = document.createElement("span");
    controlText.textContent = "Move to";

    const select = document.createElement("select");
    select.className = "skill-select";
    select.setAttribute("aria-label", "Change status of " + skill.name);

    STATUSES.forEach((option) => {
      const element = document.createElement("option");
      element.value = option.name;
      element.textContent = option.name;
      element.selected = option.name === skill.status;
      select.appendChild(element);
    });

    select.addEventListener("change", () => changeSkillStatus(skill.id, select.value));

    control.append(controlText, select);
    card.append(top, meta, control);
    return card;
  }

  // Clears the 3 columns and places every card in the column of its status
  function renderBoard(movedId) {
    STATUSES.forEach((status) => {
      const column = document.getElementById("cards-" + status.key);
      const columnSkills = skills.filter((skill) => skill.status === status.name);

      column.replaceChildren(
        ...columnSkills.map((skill) => {
          const card = createSkillCard(skill);
          if (skill.id === movedId) card.classList.add("just-moved"); // short highlight animation
          return card;
        })
      );

      const count = columnSkills.length;
      document.getElementById("count-" + status.key).textContent =
        count + (count === 1 ? " skill" : " skills");
    });
  }

  /* ---------- Calculations ---------- */

  // Total XP = sum of XP of completed skills only
  function calculateTotalXp() {
    return skills
      .filter((skill) => skill.status === "Completed")
      .reduce((sum, skill) => sum + skill.xp, 0);
  }

  // Finds the level for an XP value (the last level whose minimum is reached)
  function getLevelInfo(totalXp) {
    let current = LEVELS[0];
    for (const level of LEVELS) {
      if (totalXp >= level.min) current = level;
    }
    return current;
  }

  // Progress from the start of the current level to the next level, in percent
  function calculateLevelProgress(totalXp, levelInfo) {
    if (levelInfo.next === null) return 100; // Level 4: maximum progress
    const percent = ((totalXp - levelInfo.min) / (levelInfo.next - levelInfo.min)) * 100;
    return Math.round(percent);
  }

  /* ---------- Updating the page ---------- */

  function updateXpInfo(totalXp, levelInfo) {
    document.getElementById("total-xp").textContent = totalXp + " XP";
    document.getElementById("level").textContent = "Level " + levelInfo.level;
    document.getElementById("rank").textContent = levelInfo.rank;

    // Highlight the current level in the Levels and Ranks table
    document.querySelectorAll(".levels-table tr[data-level]").forEach((row) => {
      row.classList.toggle("current-level", Number(row.dataset.level) === levelInfo.level);
    });
  }

  function updateProgressBar(totalXp, levelInfo) {
    const percent = calculateLevelProgress(totalXp, levelInfo);
    const fill = document.getElementById("xp-progress-fill");
    const track = fill.parentElement;
    const label = document.getElementById("xp-progress-label");
    const text = document.getElementById("xp-progress-text");
    const note = document.getElementById("xp-progress-note");

    fill.style.width = percent + "%";
    track.classList.toggle("is-max", levelInfo.next === null);

    if (levelInfo.next === null) {
      label.textContent = "Maximum level reached";
      text.textContent = totalXp + " XP";
      note.textContent = "100% - Level " + levelInfo.level + " (" + levelInfo.rank + ") reached";
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", "100");
    } else {
      label.textContent = "Progress to Level " + (levelInfo.level + 1);
      text.textContent = totalXp + " / " + levelInfo.next + " XP";
      note.textContent =
        percent + "% of Level " + levelInfo.level + " completed · " +
        (levelInfo.next - totalXp) + " XP to go";
      track.setAttribute("aria-valuemin", String(levelInfo.min));
      track.setAttribute("aria-valuemax", String(levelInfo.next));
      track.setAttribute("aria-valuenow", String(totalXp));
    }
  }

  function updateStatistics() {
    const total = skills.length;
    const completed = skills.filter((skill) => skill.status === "Completed").length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("stat-total").textContent = total;
    document.getElementById("stat-completed").textContent = completed;
    document.getElementById("stat-rate").textContent = rate + "%";
  }

  // Recalculates and redraws everything that depends on the skill statuses
  function updateModule(movedId) {
    const totalXp = calculateTotalXp();
    const levelInfo = getLevelInfo(totalXp);

    renderBoard(movedId);
    updateXpInfo(totalXp, levelInfo);
    updateProgressBar(totalXp, levelInfo);
    updateStatistics();
  }

  /* ---------- User actions ---------- */

  function changeSkillStatus(skillId, newStatus) {
    const skill = skills.find((item) => item.id === skillId);
    if (!skill || !getStatus(newStatus) || skill.status === newStatus) return;

    skill.status = newStatus;
    saveSkills();
    updateModule(skill.id);

    // Keep keyboard focus on the moved card's selector
    const select = board.querySelector(
      'select[aria-label="Change status of ' + skill.name + '"]'
    );
    if (select) select.focus();
  }

  function resetProgress() {
    skills = getInitialSkills();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // ignore
    }
    updateModule();
  }

  const resetButton = document.getElementById("reset-progress");
  if (resetButton) resetButton.addEventListener("click", resetProgress);

  updateModule();
})();
