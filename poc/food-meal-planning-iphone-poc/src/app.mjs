import { createSeed } from "./seed.mjs";
import { translateError } from "./error-translations.mjs";
import { displayEnum, formatDate, t, translateShell } from "./i18n.mjs";
import {
  AGE_TIERS, FOOD_UNITS, MEAL_TYPES, VOTE_CHOICES, cancelContribution, castVote, createMenuItem, deleteMeal, deleteMenuItem,
  dietarySummary, endDateForStartDate, evaluateDeadline, lateRsvpClosesAt, mealAttendance, overlappingMeals,
  portionQuantities, publishMenu, rsvpDeadlineForDate, saveContribution, setMealAttendance, shoppingList,
  sortedMeals, submitRsvp, updateDietaryRestrictions, updateEvent, updateMeal, updateMenuItem, validateMeal, validatePlannedQuantity, voteSummary,
} from "./domain.mjs";

let session = createSeed();
let language = "en";
const root = document.querySelector("#app");
const statusRegion = document.querySelector("#status");
const byId = (id) => document.getElementById(id);
let lastAnnouncement = "";
let editingContributionId = null;
let currentPage = "event";
let selectedMealId = null;
let historyIndex = 0;
let restoringHistory = false;
let formBaselines = new Map();
let lastAnnouncementIsError = false;
let displayedEventStart = session.event.startDate;

const pages = {
  Organizer: [
    ["event", "Event setup"], ["meals", "Meals & menus"],
    ["attendance", "Attendance & dietary"], ["shopping", "Shopping lists"],
  ],
  Guest: [
    ["rsvp", "RSVP"], ["dietary", "Dietary"],
    ["menus", "Menus & voting"], ["contributions", "Contributions"],
  ],
};

function formKey(form) {
  return form.getAttribute("id") || `${form.className}:${form.dataset.meal ?? form.dataset.item ?? ""}`;
}
function formValuesForDraft(form) {
  return Array.from(form.elements)
    .filter((element) => element.name && !element.disabled && !["submit", "button"].includes(element.type))
    .map((element) => ({ name: element.name, value: element.value, checked: element.checked, type: element.type }));
}
function dirtyForms() {
  return Array.from(root.querySelectorAll("form")).flatMap((form) => {
    const key = formKey(form);
    const values = formValuesForDraft(form);
    return formBaselines.has(key) && JSON.stringify(values) !== formBaselines.get(key) ? [{ key, values }] : [];
  });
}
function restoreDraft(form, values) {
  const elements = Array.from(form.elements).filter((element) =>
    element.name && !element.disabled && !["submit", "button"].includes(element.type));
  if (elements.length !== values.length || elements.some((element, index) =>
    element.name !== values[index].name || element.type !== values[index].type)) return false;
  elements.forEach((element, index) => {
    element.value = values[index].value;
    if (["checkbox", "radio"].includes(element.type)) element.checked = values[index].checked;
  });
  return true;
}
function mayDiscard() {
  return dirtyForms().length === 0 || window.confirm(t("Discard your unsaved changes?", language));
}
function navigationState() {
  return { hestia: true, index: historyIndex, role: session.activeRole, guestId: session.activeGuestId, page: currentPage, mealId: selectedMealId };
}
function moveTo(page, mealId = null) {
  if (!mayDiscard()) return;
  currentPage = page;
  selectedMealId = mealId;
  editingContributionId = null;
  historyIndex += 1;
  history.pushState(navigationState(), "");
  render(false);
  byId("page-title")?.focus();
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}
function localDateTime(value) {
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function prettyDate(value, options = { dateStyle: "medium", timeStyle: "short" }) {
  return formatDate(value, language, options);
}
function announce(message, kind = "info") {
  statusRegion.dataset.kind = kind;
  lastAnnouncementIsError = false;
  statusRegion.textContent = t(message, language);
  lastAnnouncement = message;
}
function announceError(message) {
  lastAnnouncementIsError = true;
  lastAnnouncement = message || "That change could not be saved.";
  statusRegion.dataset.kind = "error";
  statusRegion.textContent = translatedAnnouncement();
}
function translatedAnnouncement() {
  return lastAnnouncementIsError
    ? (translateError(lastAnnouncement, language) === lastAnnouncement
      ? t(lastAnnouncement, language)
      : translateError(lastAnnouncement, language))
    : t(lastAnnouncement, language);
}
function categoryLabel(value) {
  return t(value, language);
}
function unitLabel(unit) {
  const labels = { kg: "Kilograms (kg)", g: "Grams (g)", litres: "Litres (L)", pieces: "Pieces", portions: "Portions" };
  return t(labels[unit] ?? unit, language);
}
function unitOptions(selected = "") {
  return `<option value="" ${selected ? "" : "selected"}>${t("Choose a unit", language)}</option>${FOOD_UNITS.map((unit) => `<option value="${unit}" ${unit === selected ? "selected" : ""}>${unitLabel(unit)}</option>`).join("")}`;
}
function contributionText(entry) {
  const pieces = entry.unit === "pieces" ? ` · ${entry.portionsPerPiece} ${t("Portions per piece", language)} · ${entry.quantity * entry.portionsPerPiece} ${t("Portions", language)}` : "";
  return `${entry.quantity} ${unitLabel(entry.unit)}${pieces}`;
}
function syncUnitForm(form) {
  const unit = form.elements.unit?.value;
  const quantity = form.elements.plannedPerAdult ?? form.elements.quantity;
  if (quantity && unit !== undefined) quantity.step = ["pieces", "portions"].includes(unit) ? "1" : "any";
  if (form.getAttribute("id") !== "contribution-form") return;
  const portions = form.elements.portionsPerPiece;
  const field = form.querySelector("#portions-per-piece-field");
  field.hidden = unit !== "pieces";
  portions.required = unit === "pieces";
  const count = Number(quantity.value);
  const perPiece = Number(portions.value);
  const valid = Number.isSafeInteger(count) && count > 0 && Number.isSafeInteger(perPiece) && perPiece > 0 && Number.isSafeInteger(count * perPiece);
  form.querySelector("#total-portions").textContent = valid ? `${t("Total portions", language)}: ${count * perPiece}` : "";
}
function currentGuest() {
  return session.guests.find((guest) => guest.id === session.activeGuestId) ?? session.guests[0];
}
function isLocked() {
  return session.deadlineObserved || session.snapshots.length > 0;
}
function mealById(id) {
  return session.meals.find((meal) => meal.id === id);
}
function mealItems(mealId) {
  return session.menuItems.filter((item) => item.mealId === mealId);
}
function voteDetails(votes) {
  return votes.map((vote) => {
    const guest = session.guests.find((person) => person.id === vote.guestId);
    const item = session.menuItems.find((entry) => entry.id === vote.menuItemId);
    return `${guest?.displayName ?? t("Guest", language)}: ${item?.name ?? vote.menuItemId}`;
  }).join(", ") || t("None", language);
}
function contributionDetails(contributions) {
  return contributions.map((entry) => {
    const guest = session.guests.find((person) => person.id === entry.guestId);
    return `${guest?.displayName ?? t("Guest", language)}: ${entry.itemName}`;
  }).join(", ") || t("None", language);
}
function tagList(values) {
  return (values ?? []).length ? values.map((value) => `<span class="tag">${esc(value)}</span>`).join("") : `<span class="muted small">${t("None listed", language)}</span>`;
}
function scenarioBoxes(confirmed, buffer, suffix = "") {
  return `<div class="scenario-grid">
    <div class="scenario"><strong>${t("Confirmed", language)}</strong><b>${esc(confirmed)}${esc(suffix)}</b><small>${t("Accepted and late responses", language)}</small></div>
    <div class="scenario"><strong>${t("With Buffer", language)}</strong><b>${esc(buffer)}${esc(suffix)}</b><small>${t("Includes each no-response as one adult", language)}</small></div>
  </div>`;
}
function eventForm() {
  const event = session.event;
  const disabled = isLocked() ? "disabled" : "";
  return `<section class="panel" aria-labelledby="event-title">
    <div class="section-heading"><div><h2 id="event-title">${t("Event setup", language)}</h2><p>${t("Late responses close at the end of the local date", language)} ${esc(formatDate(lateRsvpClosesAt(event), language, {}))}.</p></div><span class="pill">${isLocked() ? t("Catering locked", language) : t("In memory", language)}</span></div>
    ${isLocked() ? `<p class="notice">${t("Event setup is read-only after the catering snapshot is created.", language)}</p>` : ""}
    <form id="event-form" class="grid">
      <div class="field"><label for="event-name">${t("Event name", language)}</label><input id="event-name" name="name" required value="${esc(event.name)}" ${disabled}></div>
      <div class="field"><label for="event-location">${t("Location", language)}</label><input id="event-location" name="location" required value="${esc(event.location)}" ${disabled}></div>
      <div class="field"><label for="event-start">${t("Start date", language)}</label><input id="event-start" name="startDate" type="date" required value="${esc(event.startDate)}" ${disabled}></div>
      <div class="field"><label for="event-end">${t("End date", language)}</label><input id="event-end" name="endDate" type="date" required value="${esc(event.endDate)}" ${disabled}></div>
      <div class="field full"><p class="hint">${t("Changing the start date shifts every meal by the same number of days. Meals must still fit within the event dates.", language)}</p></div>
      <div class="field"><label for="rsvp-deadline">${t("RSVP deadline date", language)}</label><input id="rsvp-deadline" name="rsvpDeadline" type="date" required value="${esc(localDateTime(event.rsvpDeadline).slice(0, 10))}" ${disabled}></div>
      <div class="field"><label for="late-window">${t("Late RSVP window (days)", language)}</label><input id="late-window" name="lateRsvpWindowDays" type="number" min="1" max="30" step="1" required value="${esc(event.lateRsvpWindowDays)}" ${disabled}></div>
      <div class="field full"><p class="hint">${t("Responses are on time through the end of the selected date, in this device's local time. Existing submitted responses freeze afterward.", language)}</p></div>
      ${!isLocked() ? `<div class="field full form-actions"><button class="btn" type="submit">${t("Save event", language)}</button></div>` : ""}
    </form>
    <p class="hint">${t("Fixed age tiers: FREE 0–5 (0%), CHILD 6–11 (50%), ADULT 12+ (100%).", language)}</p>
  </section>`;
}
function mealAttendanceSummary(meal) {
  const attendance = mealAttendance(session, meal.id);
  const items = mealItems(meal.id);
  const summary = dietarySummary(session, meal.id, items);
  const totals = items.map((item) => ({ item, quantity: portionQuantities(session, meal.id, item) }));
  return `<div class="panel">
    <h3>${t("Attendance & portions", language)}</h3>
    ${scenarioBoxes(attendance.confirmed, attendance.withBuffer, t(" people", language))}
    <div class="data-list">${totals.length ? totals.map(({ item, quantity }) => `<div class="data-row"><div class="row"><strong>${esc(item.name)}</strong><span class="muted">${esc(unitLabel(item.unit))}</span></div>${scenarioBoxes(quantity.confirmed, quantity.withBuffer, ` ${unitLabel(item.unit)}`)}<div class="row small"><span>${t("Votes:", language)} ${voteSummary(session, item.id).likeCount}/${voteSummary(session, item.id).total} ${t("like", language)}${voteSummary(session, item.id).popular ? t(" · Popular (>60%)", language) : ""}</span><span>${esc(categoryLabel(item.category))}</span></div></div>`).join("") : `<p class="empty">${t("No menu items yet.", language)}</p>`}</div>
    <h3>${t("Dietary needs & menu coverage", language)}</h3>
    ${Object.keys(summary.withBuffer).length ? `<div class="data-row"><strong>${t("Confirmed", language)}:</strong> ${Object.entries(summary.confirmed).map(([key, count]) => `${esc(key)} ${count}`).join(" · ") || t("None", language)}<br><strong>${t("With Buffer", language)}:</strong> ${Object.entries(summary.withBuffer).map(([key, count]) => `${esc(key)} ${count}`).join(" · ") || t("None", language)}</div>` : `<p class="empty">${t("No restrictions reported. This is not a safety assessment.", language)}</p>`}
    ${summary.gaps.length ? `<p class="notice">${t("Coverage gaps to review:", language)} ${summary.gaps.map(esc).join(", ")}. ${t("Tags do not establish medical safety.", language)}</p>` : `<p class="hint">${t("No reported coverage gaps based on the menu tags. Tags do not establish medical safety.", language)}</p>`}
    ${session.lastDietaryChangeAtByGuest && Object.keys(session.lastDietaryChangeAtByGuest).length ? `<p class="notice">${t("Dietary details changed after lock. The snapshot remains unchanged.", language)}</p>` : ""}
  </div>`;
}
function organizerContributions(mealId) {
  const entries = session.contributions.filter((entry) => entry.mealId === mealId);
  if (!entries.length) return `<p class="empty">${t("No contributions declared yet.", language)}</p>`;
  return `<div class="data-list">${entries.map((entry) => {
    const guest = session.guests.find((person) => person.id === entry.guestId);
    return `<div class="data-row row"><span><strong>${esc(entry.itemName)}</strong><small class="muted"> · ${esc(guest?.displayName ?? t("Guest", language))}</small></span><span>${esc(contributionText(entry))} · ${displayEnum(entry.status, language)}</span></div>`;
  }).join("")}</div>`;
}
function organizerMenuItem(item, locked) {
  const summary = voteSummary(session, item.id);
  const category = item.category;
  return `<li class="menu-item"><div class="row"><strong>${esc(item.name)}</strong><span class="status-chip">${esc(categoryLabel(category))}</span></div>
    <p class="muted">${esc(item.description || t("No description", language))}</p>
    <p class="small">${t("Planned per adult:", language)} ${esc(item.plannedPerAdult)} ${esc(unitLabel(item.unit))} · ${t("dietary", language)} ${tagList(item.dietaryTags)} · ${t("allergens", language)} ${tagList(item.allergens)}</p>
    <p class="small">${t("Votes:", language)} ${summary.likeCount} ${t("LIKE", language)} / ${summary.total} ${t("cast", language)}${summary.popular ? t(" · Popular (>60%)", language) : ""}</p>
    ${summary.suggestions.length ? `<p class="small">${t("Guest suggestions:", language)} ${summary.suggestions.map(esc).join("; ")}</p>` : ""}
    ${!locked ? `<form class="quantity-form form-actions" data-item="${esc(item.id)}"><label for="qty-${esc(item.id)}">${t("Adjust per-adult quantity", language)}</label><input id="qty-${esc(item.id)}" name="plannedPerAdult" type="number" min="0" step="${["pieces", "portions"].includes(item.unit) ? "1" : "any"}" required value="${esc(item.plannedPerAdult)}" aria-label="${t("Per-adult quantity for", language)} ${esc(item.name)}"><button class="btn secondary" type="submit">${t("Save quantity", language)}</button></form>
    <details><summary>${t("Edit menu item", language)}</summary><form class="edit-item-form grid" data-item="${esc(item.id)}">
      <div class="field"><label for="edit-name-${esc(item.id)}">${t("Item name", language)}</label><input id="edit-name-${esc(item.id)}" name="name" required value="${esc(item.name)}"></div>
      <div class="field"><label for="edit-category-${esc(item.id)}">${t("Category", language)}</label><select id="edit-category-${esc(item.id)}" name="category">${["Mains", "Starters", "Sides", "Desserts", "Drinks"].map((category) => `<option value="${category}" ${item.category === category ? "selected" : ""}>${t(category, language)}</option>`).join("")}</select></div>
      <div class="field"><label for="edit-qty-${esc(item.id)}">${t("Per-adult quantity", language)}</label><input id="edit-qty-${esc(item.id)}" name="plannedPerAdult" type="number" min="0" step="any" required value="${esc(item.plannedPerAdult)}"></div>
      <div class="field"><label for="edit-unit-${esc(item.id)}">${t("Unit", language)}</label><select id="edit-unit-${esc(item.id)}" name="unit" required>${unitOptions(item.unit)}</select></div>
      <div class="field full"><label for="edit-description-${esc(item.id)}">${t("Description", language)}</label><input id="edit-description-${esc(item.id)}" name="description" value="${esc(item.description)}"></div>
      <div class="field"><label for="edit-tags-${esc(item.id)}">${t("Dietary tags (comma separated)", language)}</label><input id="edit-tags-${esc(item.id)}" name="dietaryTags" value="${esc(item.dietaryTags.join(", "))}"></div>
      <div class="field"><label for="edit-allergens-${esc(item.id)}">${t("Allergens (comma separated)", language)}</label><input id="edit-allergens-${esc(item.id)}" name="allergens" value="${esc(item.allergens.join(", "))}"></div>
      <div class="field full"><button class="btn secondary" type="submit">${t("Save menu item", language)}</button></div>
    </form></details><button class="btn danger" type="button" data-action="delete-item" data-item="${esc(item.id)}">${t("Delete menu item", language)}</button>` : ""}</li>`;
}
function organizerMealCard(meal) {
  const items = mealItems(meal.id);
  const snapshot = session.snapshots.find((entry) => entry.mealId === meal.id);
  const locked = Boolean(snapshot);
  return `<article class="meal-card" id="${esc(meal.id)}">
    <div class="meal-top"><div><p class="meal-type">${displayEnum(meal.type, language, true)}</p><h2>${esc(meal.name)}</h2><p class="muted">${esc(prettyDate(meal.scheduledAt))} · ${esc(meal.location || t("Location not set", language))}</p></div><span class="status-chip ${locked ? "warn" : ""}">${locked ? t("Snapshot locked", language) : meal.menuPublished ? t("Menu published", language) : t("Draft menu", language)}</span></div>
    ${overlappingMeals(session.meals, meal) ? `<p class="notice">${t("Another meal is scheduled at this same time. This overlap is allowed.", language)}</p>` : ""}
    ${locked ? `<p class="notice">${t("Locked at", language)} ${esc(prettyDate(snapshot.lockedAt))}${t("; observed", language)} ${esc(prettyDate(snapshot.observedAt))}${t(". Snapshot quantities never change.", language)}</p>` : ""}
    ${!locked ? `<details><summary>${t("Edit meal", language)}</summary><form class="edit-meal-form grid" data-meal="${esc(meal.id)}">
      <div class="field"><label for="edit-meal-name">${t("Meal name", language)}</label><input id="edit-meal-name" name="name" required value="${esc(meal.name)}"></div>
      <div class="field"><label for="edit-meal-type">${t("Meal type", language)}</label><select id="edit-meal-type" name="type">${MEAL_TYPES.map((type) => `<option value="${type}" ${meal.type === type ? "selected" : ""}>${displayEnum(type, language, true)}</option>`).join("")}</select></div>
      <div class="field"><label for="edit-meal-at">${t("Date and time", language)}</label><input id="edit-meal-at" name="scheduledAt" type="datetime-local" required value="${esc(localDateTime(meal.scheduledAt))}"></div>
      <div class="field"><label for="edit-meal-location">${t("Meal location", language)}</label><input id="edit-meal-location" name="location" value="${esc(meal.location)}"></div>
      <div class="field full"><button class="btn secondary" type="submit">${t("Save meal", language)}</button></div>
    </form></details><button class="btn danger" type="button" data-action="delete-meal" data-meal="${esc(meal.id)}">${t("Delete meal", language)}</button>` : ""}
    <ul class="menu-list">${items.length ? items.map((item) => organizerMenuItem(item, locked)).join("") : `<li class="empty">${t("No menu items yet.", language)}</li>`}</ul>
    <div class="meal-actions">
      ${!locked ? `<button type="button" class="btn secondary" data-action="publish" data-meal="${esc(meal.id)}">${t("Publish menu", language)}</button>` : ""}
      ${locked ? `<button type="button" class="btn secondary" data-action="shopping" data-meal="${esc(meal.id)}">${t("Open shopping list", language)}</button>` : ""}
    </div>
    ${!locked ? `<div class="panel"><h3>${t("Add menu item", language)}</h3><p class="hint">${t("Weight-to-portion conversion is not yet available.", language)}</p><form class="item-form grid" data-meal="${esc(meal.id)}">
      <div class="field"><label for="item-name-${esc(meal.id)}">${t("Item name", language)}</label><input id="item-name-${esc(meal.id)}" name="name" required></div>
      <div class="field"><label for="item-category-${esc(meal.id)}">${t("Category", language)}</label><select id="item-category-${esc(meal.id)}" name="category">${["Mains", "Starters", "Sides", "Desserts", "Drinks"].map((category) => `<option value="${category}">${t(category, language)}</option>`).join("")}</select></div>
      <div class="field"><label for="item-qty-${esc(meal.id)}">${t("Per-adult quantity", language)}</label><input id="item-qty-${esc(meal.id)}" name="plannedPerAdult" type="number" min="0" step="any" value="1" required></div>
      <div class="field"><label for="item-unit-${esc(meal.id)}">${t("Unit", language)}</label><select id="item-unit-${esc(meal.id)}" name="unit" required>${unitOptions()}</select></div>
      <div class="field full"><label for="item-description-${esc(meal.id)}">${t("Description", language)}</label><input id="item-description-${esc(meal.id)}" name="description"></div>
      <div class="field"><label for="item-tags-${esc(meal.id)}">${t("Dietary tags (comma separated)", language)}</label><input id="item-tags-${esc(meal.id)}" name="dietaryTags" placeholder="${t("vegetarian, gluten-free", language)}"></div>
      <div class="field"><label for="item-allergens-${esc(meal.id)}">${t("Allergens (comma separated)", language)}</label><input id="item-allergens-${esc(meal.id)}" name="allergens" placeholder="${t("wheat, dairy", language)}"></div>
      <div class="field full form-actions"><button class="btn" type="submit">${t("Add menu item", language)}</button></div>
    </form></div>` : ""}
  </article>`;
}
function organizerView() {
  if (currentPage === "event") return eventForm();
  if (currentPage === "meals") {
    const selected = mealById(selectedMealId);
    if (selected) return `<button type="button" class="text-button" data-action="navigate" data-page="meals">${t("← All meals", language)}</button>${organizerMealCard(selected)}`;
    return `<section class="panel"><div class="section-heading"><div><h2>${t("Meal schedule", language)}</h2><p>${t("Choose a meal to manage its menu. Same-time meals are allowed with a warning.", language)}</p></div></div>
      ${session.meals.length ? `<div class="meal-list">${sortedMeals(session.meals).map((meal) => `<button type="button" class="meal-link" data-action="navigate" data-page="meals" data-meal="${esc(meal.id)}"><strong>${esc(meal.name)}</strong><span>${displayEnum(meal.type, language, true)} · ${esc(prettyDate(meal.scheduledAt))}</span></button>`).join("")}</div>` : `<p class="empty">${t("No meals scheduled yet. Add the first meal below.", language)}</p>`}
      ${!isLocked() ? `<div class="panel"><h3>${t("Schedule a meal", language)}</h3><form id="meal-form" class="grid">
        <div class="field"><label for="meal-name">${t("Meal name", language)}</label><input id="meal-name" name="name" required></div>
        <div class="field"><label for="meal-type">${t("Meal type", language)}</label><select id="meal-type" name="type">${MEAL_TYPES.map((type) => `<option value="${type}">${displayEnum(type, language, true)}</option>`).join("")}</select></div>
        <div class="field"><label for="meal-at">${t("Date and time", language)}</label><input id="meal-at" name="scheduledAt" type="datetime-local" required value="${esc(localDateTime(`${session.event.startDate}T12:00`))}"></div>
        <div class="field"><label for="meal-location">${t("Meal location", language)}</label><input id="meal-location" name="location"></div>
        <div class="field full form-actions"><button class="btn" type="submit">${t("Add meal", language)}</button></div>
      </form></div>` : `<p class="notice">${t("The schedule is closed after the lock snapshot.", language)}</p>`}
    </section>`;
  }
  if (currentPage === "attendance") {
    return `<section class="panel"><h2>${t("Attendance & dietary", language)}</h2><p>${t("Review both planning scenarios and Guest contributions by meal.", language)}</p>
      ${sortedMeals(session.meals).map((meal) => `<article class="meal-card"><h2>${esc(meal.name)}</h2>${mealAttendanceSummary(meal)}<div class="panel"><h3>${t("Guest contributions", language)}</h3>${organizerContributions(meal.id)}</div></article>`).join("") || `<p class="empty">${t("No meals scheduled yet.", language)}</p>`}</section>`;
  }
  const selected = mealById(selectedMealId);
  if (selected && session.snapshots.some((snapshot) => snapshot.mealId === selected.id)) return shoppingView(selected);
  return session.snapshots.length
    ? `<section class="panel"><h2>${t("Locked shopping lists", language)}</h2><p>${t("Choose a meal. Snapshots are fixed; current eligible contributions update only net amounts.", language)}</p><div class="meal-list">${session.meals.filter((meal) => session.snapshots.some((s) => s.mealId === meal.id)).map((meal) => `<button class="meal-link" type="button" data-action="navigate" data-page="shopping" data-meal="${esc(meal.id)}"><strong>${esc(meal.name)}</strong><span>${t("Open shopping list", language)}</span></button>`).join("")}</div></section>`
    : `<section class="panel"><h2>${t("Shopping lists", language)}</h2><p class="notice">${t("Available automatically after the RSVP deadline lock. There is no manual lock action.", language)}</p></section>`;
}
function rsvpForm(guest) {
  const isPending = guest.status === "PENDING";
  const canFirstLate = guest.status === "NO_RESPONSE"
    && new Date() > new Date(session.event.rsvpDeadline)
    && new Date() <= lateRsvpClosesAt(session.event);
  const canUpdate = ["PENDING", "ACCEPTED", "DECLINED"].includes(guest.status) && new Date() <= new Date(session.event.rsvpDeadline);
  if (!canFirstLate && !canUpdate) {
    const message = guest.status === "NO_RESPONSE" && new Date() <= new Date(session.event.rsvpDeadline)
      ? t("Late RSVP opens after the RSVP deadline and closes at the cutoff date shown above.", language)
      : guest.status === "NO_RESPONSE"
        ? t("This Guest can make a first response through the late cutoff date shown above.", language)
      : t("This submitted RSVP is read-only after the deadline.", language);
    return `<p class="notice">${esc(message)} ${t("Status:", language)} ${displayEnum(guest.status, language)}.</p>`;
  }
  const selectedStatus = guest.status === "DECLINED" ? "DECLINED" : "ACCEPTED";
  return `<form id="rsvp-form" class="grid">
    <div class="field"><label for="rsvp-status">${t("Response", language)}</label><select id="rsvp-status" name="status"><option value="ACCEPTED" ${selectedStatus === "ACCEPTED" ? "selected" : ""}>${t("Accept", language)}</option><option value="DECLINED" ${selectedStatus === "DECLINED" ? "selected" : ""}>${t("Decline", language)}</option></select></div>
    <div class="field"><label for="guest-age">${t("Age (required if attending)", language)}</label><input id="guest-age" name="ageYears" type="number" min="0" max="120" value="${guest.ageYears == null ? "" : esc(guest.ageYears)}"></div>
    <div class="field full"><span class="field-label">${t("Meal attendance", language)}</span>${session.meals.map((meal) => `<label class="checkline"><input type="checkbox" name="attendingMeals" value="${esc(meal.id)}" ${guest.mealAttendance?.[meal.id] === "ATTENDING" ? "checked" : ""}> ${esc(meal.name)} · ${esc(prettyDate(meal.scheduledAt))}</label>`).join("") || `<span class="muted">${t("Meals will appear here when scheduled.", language)}</span>`}</div>
    <div class="field full"><p class="hint">${t("Use the Dietary page to manage dietary needs.", language)}</p></div>
    ${canFirstLate ? `<div class="field full"><p class="notice">${t("Late answers are recorded as LATE_RESPONSE, whether you accept or decline. They are limited to attendance and contributions; menu voting and selection are not available.", language)}</p></div>` : ""}
    <div class="field full form-actions"><button class="btn" type="submit">${canFirstLate ? t("Submit first late response", language) : isPending ? t("Submit RSVP", language) : t("Update RSVP before deadline", language)}</button></div>
  </form>`;
}
function guestMenu(meal, guest) {
  const items = mealItems(meal.id);
  if (!meal.menuPublished) return `<p class="empty">${t("The menu is not published yet.", language)}</p>`;
  if (!items.length) return `<p class="empty">${t("No menu items to show.", language)}</p>`;
  return `<ul class="menu-list">${items.map((item) => {
    const vote = session.votes.find((entry) => entry.guestId === guest.id && entry.menuItemId === item.id);
    const allowed = guest.status === "ACCEPTED" && !meal.snapshot && new Date() <= new Date(session.event.rsvpDeadline);
    const summary = voteSummary(session, item.id);
    const duplicateCount = session.contributions.filter((entry) => {
      const contributor = session.guests.find((person) => person.id === entry.guestId);
      return entry.mealId === meal.id && entry.itemName.toLowerCase() === item.name.toLowerCase()
        && entry.status !== "CANCELLED" && ["ACCEPTED", "LATE_RESPONSE"].includes(contributor?.status);
    }).length;
    return `<li class="menu-item"><div class="row"><strong>${esc(item.name)}</strong><span class="status-chip">${esc(categoryLabel(item.category))}</span></div>
      <p class="muted">${esc(item.description || t("No description", language))}</p>
      <p class="small">${t("Dietary:", language)} ${tagList(item.dietaryTags)} ${t(" · Allergens:", language)} ${tagList(item.allergens)}</p>
      ${allowed ? `<form class="vote-form grid" data-item="${esc(item.id)}"><div class="field"><label for="vote-${esc(item.id)}">${t("Your vote", language)}</label><select id="vote-${esc(item.id)}" name="choice">${VOTE_CHOICES.map((choice) => `<option value="${choice}" ${vote?.choice === choice ? "selected" : ""}>${displayEnum(choice, language, true)}</option>`).join("")}</select></div><div class="field"><label for="suggest-${esc(item.id)}">${t("Alternative suggestion (optional)", language)}</label><input id="suggest-${esc(item.id)}" name="suggestion" value="${esc(vote?.suggestion ?? "")}"></div><div class="field full"><button class="btn secondary" type="submit">${t("Save vote", language)}</button></div></form>` : `<p class="hint">${guest.status === "LATE_RESPONSE" ? t("Late responses cannot vote or select menu items.", language) : guest.status === "ACCEPTED" ? t("Voting closed at the deadline.", language) : t("Only accepted Guests may vote.", language)}</p>`}
      <p class="small">${t("Current duplicate-item count:", language)} ${duplicateCount}. ${t("Other contributors' names are private in Guest view.", language)}</p>
      <p class="small">${summary.likeCount}/${summary.total} ${t("LIKE", language)} · ${summary.popular ? t("Popular (>60%)", language) : t("No popularity flag", language)}</p>
    </li>`;
  }).join("")}</ul>`;
}
function guestContributions(guest) {
  const mine = session.contributions.filter((entry) => entry.guestId === guest.id && entry.status !== "CANCELLED");
  const editing = session.contributions.find((entry) => entry.id === editingContributionId && entry.guestId === guest.id);
  const eligible = ["ACCEPTED", "LATE_RESPONSE"].includes(guest.status);
  return `<div class="panel"><h3>${t("Your contributions", language)}</h3>
    ${mine.length ? `<div class="data-list">${mine.map((entry) => `<div class="data-row row"><span>${esc(entry.itemName)} · ${esc(contributionText(entry))} <span class="status-chip">${displayEnum(entry.status, language)}</span></span><span class="meal-actions"><button class="btn secondary" data-action="edit-contribution" data-id="${esc(entry.id)}" type="button" aria-label="${t("Edit your", language)} ${esc(entry.itemName)} ${t("contribution", language)}">${t("Edit", language)}</button><button class="btn danger" data-action="cancel-contribution" data-id="${esc(entry.id)}" type="button" aria-label="${t("Cancel your", language)} ${esc(entry.itemName)} ${t("contribution", language)}">${t("Cancel", language)}</button></span></div>`).join("")}</div>` : `<p class="empty">${t("No active contributions from you.", language)}</p>`}
    ${eligible ? `<form id="contribution-form" class="grid"><input type="hidden" name="id" value="${esc(editing?.id ?? "")}"><div class="field"><label for="contribution-meal">${t("Meal", language)}</label><select id="contribution-meal" name="mealId" required>${session.meals.filter((meal) => !meal.cancelled).map((meal) => `<option value="${esc(meal.id)}" ${editing?.mealId === meal.id ? "selected" : ""}>${esc(meal.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="contribution-item">${t("Contribution", language)}</label><input id="contribution-item" name="itemName" required value="${esc(editing?.itemName ?? "")}"></div>
      <div class="field"><label for="contribution-qty">${t("Quantity", language)}</label><input id="contribution-qty" name="quantity" type="number" min="0" step="any" required value="${esc(editing?.quantity ?? "")}"></div>
      <div class="field"><label for="contribution-unit">${t("Unit", language)}</label><select id="contribution-unit" name="unit" required>${unitOptions(editing?.unit)}</select></div>
      <div class="field" id="portions-per-piece-field"><label for="portions-per-piece">${t("Portions per piece", language)}</label><input id="portions-per-piece" name="portionsPerPiece" type="number" min="1" step="1" value="${esc(editing?.portionsPerPiece ?? "")}"><output id="total-portions" aria-live="polite"></output></div>
      <div class="field"><label for="contribution-link">${t("Matching menu item (optional)", language)}</label><select id="contribution-link" name="menuItemId"><option value="">${t("Unmatched / other", language)}</option>${session.menuItems.map((item) => `<option value="${esc(item.id)}" ${editing?.menuItemId === item.id ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="contribution-status">${t("Status", language)}</label><select id="contribution-status" name="status"><option value="TENTATIVE" ${editing?.status !== "CONFIRMED" ? "selected" : ""}>${t("Tentative", language)}</option><option value="CONFIRMED" ${editing?.status === "CONFIRMED" ? "selected" : ""}>${t("Confirmed", language)}</option></select></div>
      <div class="field full form-actions"><button class="btn" type="submit">${editing ? t("Save contribution changes", language) : t("Declare contribution", language)}</button>${editing ? `<button class="btn secondary" type="button" data-action="clear-contribution-edit">${t("Stop editing", language)}</button>` : ""}</div></form>` : `<p class="notice">${t("Only ACCEPTED or eligible LATE_RESPONSE Guests can contribute. A NO_RESPONSE Guest must first submit a late response.", language)}</p>`}
  </div>`;
}
function shoppingView(meal) {
  const list = shoppingList(session, meal.id);
  const text = list.rows.map((row) => `${row.name}: ${t("Confirmed", language)} ${row.confirmed} ${unitLabel(row.unit)} (${t("net", language)} ${row.netConfirmed}); ${t("With Buffer", language)} ${row.withBuffer} ${unitLabel(row.unit)} (${t("net", language)} ${row.netWithBuffer})`).join("\n");
  return `<section class="panel" aria-labelledby="shopping-title"><div class="section-heading"><div><h2 id="shopping-title" tabindex="-1">${t("Shopping list", language)} · ${esc(meal.name)}</h2><p>${t("Locked quantities with current compatible contributions subtracted.", language)}</p></div><button class="text-button" type="button" data-action="navigate" data-page="shopping">${t("Back", language)}</button></div>
    <div id="shopping-list-${esc(meal.id)}">
    ${list.empty ? `<p class="empty">${t("No menu items were in this meal's snapshot. Meal remains visible.", language)}</p>` : list.fullyCovered ? `<p class="notice">${t("Current contributions cover both scenarios. Zero rows remain visible below.", language)}</p>` : ""}
    ${list.rows.map((row) => `<div class="shopping-row"><strong>${esc(row.name)}</strong>
      ${scenarioBoxes(`${row.confirmed} ${unitLabel(row.unit)}`, `${row.withBuffer} ${unitLabel(row.unit)}`)}
      <p>${t("Compatible eligible contributions:", language)} ${esc(row.contributed)} ${esc(unitLabel(row.unit))}</p>
      <div class="scenario-grid"><div class="scenario"><strong>${t("Net to buy · Confirmed", language)}</strong><b>${esc(row.netConfirmed)} ${esc(unitLabel(row.unit))}</b></div><div class="scenario"><strong>${t("Net to buy · With Buffer", language)}</strong><b>${esc(row.netWithBuffer)} ${esc(unitLabel(row.unit))}</b></div></div>
      ${row.unmatched.length ? `<p class="notice">${t("Incompatible contributions not subtracted:", language)} ${row.unmatched.map((c) => `${esc(c.itemName)} ${esc(contributionText(c))}`).join("; ")}</p>` : ""}
    </div>`).join("")}
    ${list.unmatched.length ? `<h3>${t("Unmatched / incompatible contributions", language)}</h3>${list.unmatched.map((entry) => { const guest = session.guests.find((person) => person.id === entry.guestId); return `<p class="data-row">${esc(entry.itemName)} — ${esc(contributionText(entry))} · ${esc(guest?.displayName ?? t("Guest", language))} (${t("not subtracted", language)})</p>`; }).join("")}` : ""}
    </div><div class="form-actions"><button class="btn" type="button" data-action="copy" data-copy="${esc(text)}">${t("Copy list", language)}</button><button class="btn secondary" type="button" data-action="print">${t("Print", language)}</button></div>
  </section>`;
}
function guestView() {
  const guest = currentGuest();
  if (currentPage === "rsvp") return `<section class="panel"><h2>${t("RSVP & meal attendance", language)}</h2>${rsvpForm(guest)}</section>`;
  if (currentPage === "dietary") return `<section class="panel"><h2>${t("Dietary details", language)}</h2>
    <form id="dietary-form" class="grid"><div class="field full"><label for="dietary-edit">${t("Dietary profile (comma separated)", language)}</label><input id="dietary-edit" name="dietaryRestrictions" value="${esc((guest.dietaryRestrictions ?? []).join(", "))}"></div><div class="field full"><button class="btn secondary" type="submit">${t("Update dietary details", language)}</button><p class="hint">${t("After lock, details remain live but do not change the snapshot. Tags are informational, not a medical-safety assertion.", language)}</p></div></form></section>`;
  if (currentPage === "contributions") return guestContributions(guest);
  const selected = mealById(selectedMealId);
  if (selected?.menuPublished) return `<button type="button" class="text-button" data-action="navigate" data-page="menus">${t("← All menus", language)}</button><article class="meal-card"><p class="meal-type">${displayEnum(selected.type, language)}</p><h2>${esc(selected.name)}</h2><p class="muted">${esc(prettyDate(selected.scheduledAt))}</p>${guestMenu(selected, guest)}</article>`;
  const published = sortedMeals(session.meals.filter((meal) => meal.menuPublished));
  return `<section class="panel"><h2>${t("Published menus", language)}</h2>${published.length ? `<div class="meal-list">${published.map((meal) => `<button type="button" class="meal-link" data-action="navigate" data-page="menus" data-meal="${esc(meal.id)}"><strong>${esc(meal.name)}</strong><span>${esc(prettyDate(meal.scheduledAt))}</span></button>`).join("")}</div>` : `<p class="empty">${t("No published menus yet.", language)}</p>`}</section>`;
}

function render(preserveDrafts = true) {
  const drafts = preserveDrafts ? dirtyForms() : [];
  const openEditors = preserveDrafts ? Array.from(root.querySelectorAll("details[open]")).flatMap((element) => {
    const form = element.querySelector(".edit-item-form, .edit-meal-form");
    return form ? [formKey(form)] : [];
  }) : [];
  const deadline = new Date(session.event.rsvpDeadline);
  const deadlineText = deadline >= new Date()
    ? `${t("RSVP deadline:", language)} ${prettyDate(deadline, { dateStyle: "medium" })}`
    : t("Deadline passed · observed automatically", language);
  const pageTitle = t(pages[session.activeRole].find(([id]) => id === currentPage)?.[1] ?? "", language);
  root.innerHTML = `<div class="toolbar"><div><strong>${t("Shared demo session", language)}</strong><small>${esc(deadlineText)} · ${t("refresh resets the session", language)}</small></div>
    <div class="field"><label for="role-select">${t("Demo role", language)}</label><select id="role-select" aria-label="${t("Switch demo role", language)}"><option value="Organizer" ${session.activeRole === "Organizer" ? "selected" : ""}>${t("Organizer", language)}</option><option value="Guest" ${session.activeRole === "Guest" ? "selected" : ""}>${t("Guest", language)}</option></select></div>
    ${session.activeRole === "Guest" ? `<div class="field"><label for="active-guest">${t("Demo Guest", language)}</label><select id="active-guest">${session.guests.map((person) => `<option value="${esc(person.id)}" ${person.id === currentGuest().id ? "selected" : ""}>${esc(person.displayName)} · ${displayEnum(person.status, language)}</option>`).join("")}</select></div>` : ""}</div>
    <nav class="page-menu" aria-label="${t(session.activeRole === "Organizer" ? "Organizer pages" : "Guest pages", language)}"><details><summary>${t("Menu", language)} · ${esc(pageTitle)}</summary><div class="menu-links">${pages[session.activeRole].map(([id, label]) => `<button type="button" data-action="navigate" data-page="${id}" ${id === currentPage ? 'aria-current="page"' : ""}>${t(label, language)}</button>`).join("")}</div></details></nav>
    <h1 id="page-title" class="page-title" tabindex="-1">${esc(pageTitle)}</h1>
    ${session.activeRole === "Organizer" ? organizerView() : guestView()}`;
  formBaselines = new Map(Array.from(root.querySelectorAll("form")).map((form) => [formKey(form), JSON.stringify(formValuesForDraft(form))]));
  root.querySelectorAll(".edit-item-form, .edit-meal-form").forEach((form) => {
    if (openEditors.includes(formKey(form))) form.closest("details").open = true;
  });
  const lostDrafts = drafts.filter(({ key, values }) => {
    const form = Array.from(root.querySelectorAll("form")).find((entry) => formKey(entry) === key);
    return !form || !restoreDraft(form, values);
  });
  root.querySelectorAll(".item-form, .edit-item-form, #contribution-form").forEach(syncUnitForm);
  if (byId("event-start")) displayedEventStart = byId("event-start").value;
  if (lostDrafts.length) announce("Some unsaved changes were not applied because the deadline lock made those forms unavailable.", "error");
  if (lastAnnouncement) {
    statusRegion.textContent = translatedAnnouncement();
    statusRegion.dataset.kind = statusRegion.dataset.kind || "info";
  }
}

function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function dietaryValues(value) {
  return String(value ?? "").split(",").map((part) => part.trim()).filter(Boolean);
}
function onError(error) {
  announceError(error.message || "That change could not be saved.");
  statusRegion.focus();
  render();
}

root.addEventListener("change", (event) => {
  const form = event.target.closest("form");
  if (form?.matches(".item-form, .edit-item-form, #contribution-form")) syncUnitForm(form);
  if (event.target.id === "event-start") {
    const newStart = event.target.value;
    try {
      byId("event-end").value = endDateForStartDate({ startDate: displayedEventStart, endDate: byId("event-end").value }, newStart);
      displayedEventStart = newStart;
    } catch (error) {
      displayedEventStart = newStart;
      onError(error);
      return;
    }
  }
  if (event.target.id === "role-select") {
    if (!mayDiscard()) {
      event.target.value = session.activeRole;
      return;
    }
    session.activeRole = event.target.value;
    currentPage = session.activeRole === "Organizer" ? "event" : "rsvp";
    selectedMealId = null;
    editingContributionId = null;
    historyIndex += 1;
    history.pushState(navigationState(), "");
    announce(`Switched to ${session.activeRole} demo view.`, "success");
    render(false);
    byId("page-title")?.focus();
  }
  if (event.target.id === "active-guest") {
    if (!mayDiscard()) {
      event.target.value = session.activeGuestId;
      return;
    }
    session.activeGuestId = event.target.value;
    editingContributionId = null;
    historyIndex += 1;
    history.pushState(navigationState(), "");
    announce(`Guest view: ${currentGuest().displayName}.`, "success");
    render(false);
    byId("page-title")?.focus();
  }
});

root.addEventListener("input", (event) => {
  const form = event.target.closest("#contribution-form");
  if (form) syncUnitForm(form);
});

byId("language-select").addEventListener("change", (event) => {
  language = event.target.value === "fr" ? "fr" : "en";
  translateShell(language);
  render();
});

root.addEventListener("submit", (event) => {
  event.preventDefault();
  if (checkDeadline()) return;
  const form = event.target;
  try {
    if (form.id === "event-form") {
      if (isLocked()) throw new Error("Event setup is read-only after the catering snapshot.");
      const values = formValues(form);
      const candidate = { ...session.event, ...values, lateRsvpWindowDays: Number(values.lateRsvpWindowDays), rsvpDeadline: rsvpDeadlineForDate(values.rsvpDeadline).toISOString() };
      updateEvent(session, candidate);
      const locked = evaluateDeadline(session, new Date());
      announce(locked ? "Event details saved. The deadline passed; pending Guests became NO_RESPONSE and catering snapshots were created." : "Event details saved.", "success");
    } else if (form.id === "meal-form") {
      const meal = { id: `meal-${Date.now()}`, ...formValues(form), location: form.elements.location.value, cancelled: false, menuPublished: false, menuLocked: false };
      const result = validateMeal(meal, session.event);
      if (!result.valid) throw new Error(result.errors.join(" "));
      if (isLocked()) throw new Error("The meal schedule is closed after the deadline lock.");
      const overlap = overlappingMeals(session.meals, meal);
      session.meals.push(meal);
      announce(overlap ? "Meal added. Another meal has the same time; overlaps are allowed." : "Meal added to the schedule.", overlap ? "info" : "success");
    } else if (form.id === "rsvp-form") {
      const values = formValues(form);
      const attending = new Set(new FormData(form).getAll("attendingMeals"));
      const attendance = Object.fromEntries(session.meals.map((meal) => [meal.id, attending.has(meal.id) ? "ATTENDING" : "NOT_ATTENDING"]));
      submitRsvp(session, currentGuest().id, {
        status: values.status, ageYears: values.ageYears, mealAttendance: attendance,
      }, new Date());
      announce("RSVP saved for this session.", "success");
    } else if (form.id === "dietary-form") {
      updateDietaryRestrictions(session, currentGuest().id, dietaryValues(form.elements.dietaryRestrictions.value));
      announce(isLocked() ? "Dietary details updated live; the catering snapshot is unchanged." : "Dietary details updated.", "success");
    } else if (form.classList.contains("item-form")) {
      if (isLocked()) throw new Error("Catering is locked; menu edits are unavailable.");
      const meal = mealById(form.dataset.meal);
      session.menuItems.push(createMenuItem(meal, formValues(form), `item-${Date.now()}`));
      announce("Menu item added. Publish the menu when it is ready.", "success");
    } else if (form.classList.contains("edit-meal-form")) {
      const meal = updateMeal(session, form.dataset.meal, formValues(form));
      announce(overlappingMeals(session.meals, meal) ? "Meal updated. Another meal has the same time; overlaps are allowed." : "Meal updated.", "success");
    } else if (form.classList.contains("edit-item-form")) {
      const votes = session.votes.filter((vote) => vote.menuItemId === form.dataset.item);
      const contributions = session.contributions.filter((entry) => entry.menuItemId === form.dataset.item);
      if ((votes.length || contributions.length)
        && !window.confirm(t("Existing votes and linked contributions will remain unchanged. Save these changes?", language))) return;
      if (checkDeadline()) return;
      updateMenuItem(session, form.dataset.item, formValues(form));
      announce("Menu item updated.", "success");
    } else if (form.classList.contains("quantity-form")) {
      if (isLocked()) throw new Error("Catering is locked; quantity edits are unavailable.");
      const item = session.menuItems.find((entry) => entry.id === form.dataset.item);
      const value = validatePlannedQuantity(form.elements.plannedPerAdult.value, item.unit);
      item.plannedPerAdult = value;
      announce("Planned quantity updated.", "success");
    } else if (form.classList.contains("vote-form")) {
      castVote(session, currentGuest().id, form.dataset.item, form.elements.choice.value, form.elements.suggestion.value, new Date());
      announce("Your vote was saved.", "success");
    } else if (form.getAttribute("id") === "contribution-form") {
      saveContribution(session, currentGuest().id, formValues(form), new Date());
      editingContributionId = null;
      announce("Contribution saved.", "success");
    }
    formBaselines.set(formKey(form), JSON.stringify(formValuesForDraft(form)));
    render();
  } catch (error) {
    onError(error);
  }
});

root.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  try {
    const action = button.dataset.action;
    if (["delete-item", "delete-meal"].includes(action) && checkDeadline()) return;
    if (action === "navigate") {
      moveTo(button.dataset.page, button.dataset.meal || null);
    } else if (action === "delete-item") {
      if (!mayDiscard()) return;
      const item = session.menuItems.find((entry) => entry.id === button.dataset.item);
      const votes = session.votes.filter((vote) => vote.menuItemId === item.id);
      const contributions = session.contributions.filter((entry) => entry.menuItemId === item.id);
      const lines = [t("Delete menu item?", language), item.name,
        `${t("Votes to remove:", language)} ${voteDetails(votes)}`,
        `${t("Contributions to unlink:", language)} ${contributionDetails(contributions)}`];
      if (!window.confirm(lines.join("\n"))) return;
      if (checkDeadline()) return;
      deleteMenuItem(session, item.id);
      announce("Menu item deleted. Linked contributions remain unmatched.", "success");
      render(false);
    } else if (action === "delete-meal") {
      if (!mayDiscard()) return;
      const meal = mealById(button.dataset.meal);
      const items = mealItems(meal.id);
      const ids = new Set(items.map((item) => item.id));
      const votes = session.votes.filter((vote) => ids.has(vote.menuItemId));
      const contributions = session.contributions.filter((entry) => entry.mealId === meal.id);
      const lines = [t("Delete meal and linked data?", language), meal.name,
        `${t("Menu items to remove:", language)} ${items.map((item) => item.name).join(", ") || t("None", language)}`,
        `${t("Votes to remove:", language)} ${voteDetails(votes)}`,
        `${t("Contributions to remove:", language)} ${contributionDetails(contributions)}`,
        t("Meal attendance responses will also be removed.", language)];
      if (!window.confirm(lines.join("\n"))) return;
      if (checkDeadline()) return;
      deleteMeal(session, meal.id);
      selectedMealId = null;
      history.replaceState(navigationState(), "");
      announce("Meal and linked data deleted.", "success");
      render(false);
    } else if (action === "publish") {
      publishMenu(mealById(button.dataset.meal), session.menuItems);
      announce("Menu published for Guests.", "success");
      render();
    } else if (action === "shopping") {
      moveTo("shopping", button.dataset.meal);
    } else if (action === "edit-contribution") {
      if (!mayDiscard()) return;
      editingContributionId = button.dataset.id;
      render(false);
      byId("contribution-item")?.focus();
    } else if (action === "clear-contribution-edit") {
      if (!mayDiscard()) return;
      editingContributionId = null;
      render(false);
    } else if (action === "cancel-contribution") {
      if (!mayDiscard()) return;
      cancelContribution(session, currentGuest().id, button.dataset.id);
      if (editingContributionId === button.dataset.id) editingContributionId = null;
      announce("Your contribution was cancelled.", "success");
      render(false);
    } else if (action === "copy") {
      const text = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const input = document.createElement("textarea");
        input.value = text;
        input.setAttribute("aria-label", t("Shopping list text to copy", language));
        document.body.append(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      announce("Shopping list copied to the clipboard.", "success");
    } else if (action === "print") {
      window.print();
    }
  } catch (error) {
    onError(error);
  }
});

byId("reset-demo").addEventListener("click", () => {
  if (!mayDiscard()) return;
  session = createSeed();
  currentPage = "event";
  selectedMealId = null;
  editingContributionId = null;
  historyIndex += 1;
  history.pushState(navigationState(), "");
  lastAnnouncement = "";
  statusRegion.textContent = "";
  render(false);
  announce("Demo reset to fictional seed data.", "success");
});

history.replaceState(navigationState(), "");
window.addEventListener("popstate", (event) => {
  if (restoringHistory) {
    restoringHistory = false;
    return;
  }
  const next = event.state;
  if (!next?.hestia) return;
  if (!mayDiscard()) {
    restoringHistory = true;
    history.go(historyIndex - next.index);
    return;
  }
  historyIndex = next.index;
  session.activeRole = next.role;
  session.activeGuestId = next.guestId;
  currentPage = next.page;
  selectedMealId = next.mealId;
  editingContributionId = null;
  render(false);
  byId("page-title")?.focus();
});
window.addEventListener("beforeunload", (event) => {
  if (dirtyForms().length) {
    event.preventDefault();
    event.returnValue = "";
  }
});

function checkDeadline() {
  const didLock = evaluateDeadline(session, new Date());
  if (!didLock) return false;
  announce("RSVP deadline passed. Pending Guests became NO_RESPONSE and catering snapshots were created.", "success");
  render();
  return true;
}
window.addEventListener("pageshow", checkDeadline);
window.addEventListener("focus", checkDeadline);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") checkDeadline();
});
const timer = window.setInterval(() => {
  if (document.visibilityState === "visible") checkDeadline();
}, 15000);
window.addEventListener("pagehide", () => window.clearInterval(timer), { once: true });

translateShell(language);
evaluateDeadline(session, new Date());
render();
