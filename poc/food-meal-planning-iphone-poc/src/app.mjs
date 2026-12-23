import { createSeed } from "./seed.mjs";
import {
  AGE_TIERS, MEAL_TYPES, VOTE_CHOICES, cancelContribution, castVote, createMenuItem,
  dietarySummary, evaluateDeadline, lateRsvpClosesAt, mealAttendance, overlappingMeals,
  portionQuantities, publishMenu, rsvpDeadlineForDate, saveContribution, setMealAttendance, shoppingList,
  sortedMeals, submitRsvp, updateDietaryRestrictions, validateEvent, validateMeal, voteSummary,
} from "./domain.mjs";

let session = createSeed();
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
  return form.id || `${form.className}:${form.dataset.meal ?? form.dataset.item ?? ""}`;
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
  return dirtyForms().length === 0 || window.confirm("Discard your unsaved changes?");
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
  return new Intl.DateTimeFormat(undefined, options).format(new Date(value));
}
function announce(message, kind = "info") {
  statusRegion.dataset.kind = kind;
  statusRegion.textContent = message;
  lastAnnouncement = message;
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
function tagList(values) {
  return (values ?? []).length ? values.map((value) => `<span class="tag">${esc(value)}</span>`).join("") : `<span class="muted small">None listed</span>`;
}
function scenarioBoxes(confirmed, buffer, suffix = "") {
  return `<div class="scenario-grid">
    <div class="scenario"><strong>Confirmed</strong><b>${esc(confirmed)}${suffix}</b><small>Accepted and late responses</small></div>
    <div class="scenario"><strong>With Buffer</strong><b>${esc(buffer)}${suffix}</b><small>Includes each no-response as one adult</small></div>
  </div>`;
}
function eventForm() {
  const event = session.event;
  const disabled = isLocked() ? "disabled" : "";
  return `<section class="panel" aria-labelledby="event-title">
    <div class="section-heading"><div><h2 id="event-title">Event setup</h2><p>Late responses close at the end of the local date ${esc(new Date(lateRsvpClosesAt(event)).toLocaleDateString())}.</p></div><span class="pill">${isLocked() ? "Catering locked" : "In memory"}</span></div>
    ${isLocked() ? `<p class="notice">Event setup is read-only after the catering snapshot is created.</p>` : ""}
    <form id="event-form" class="grid">
      <div class="field"><label for="event-name">Event name</label><input id="event-name" name="name" required value="${esc(event.name)}" ${disabled}></div>
      <div class="field"><label for="event-location">Location</label><input id="event-location" name="location" required value="${esc(event.location)}" ${disabled}></div>
      <div class="field"><label for="event-start">Start date</label><input id="event-start" name="startDate" type="date" required value="${esc(event.startDate)}" ${disabled}></div>
      <div class="field"><label for="event-end">End date</label><input id="event-end" name="endDate" type="date" required value="${esc(event.endDate)}" ${disabled}></div>
      <div class="field"><label for="rsvp-deadline">RSVP deadline date</label><input id="rsvp-deadline" name="rsvpDeadline" type="date" required value="${esc(localDateTime(event.rsvpDeadline).slice(0, 10))}" ${disabled}></div>
      <div class="field"><label for="late-window">Late RSVP window (days)</label><input id="late-window" name="lateRsvpWindowDays" type="number" min="1" max="30" step="1" required value="${esc(event.lateRsvpWindowDays)}" ${disabled}></div>
      <div class="field full"><p class="hint">Responses are on time through the end of the selected date, in this device's local time. Existing submitted responses freeze afterward.</p></div>
      ${!isLocked() ? `<div class="field full form-actions"><button class="btn" type="submit">Save event</button></div>` : ""}
    </form>
    <p class="hint">Fixed age tiers: FREE 0–5 (0%), CHILD 6–11 (50%), ADULT 12+ (100%).</p>
  </section>`;
}
function mealAttendanceSummary(meal) {
  const attendance = mealAttendance(session, meal.id);
  const items = mealItems(meal.id);
  const summary = dietarySummary(session, meal.id, items);
  const totals = items.map((item) => ({ item, quantity: portionQuantities(session, meal.id, item) }));
  return `<div class="panel">
    <h3>Attendance &amp; portions</h3>
    ${scenarioBoxes(attendance.confirmed, attendance.withBuffer, " people")}
    <div class="data-list">${totals.length ? totals.map(({ item, quantity }) => `<div class="data-row"><div class="row"><strong>${esc(item.name)}</strong><span class="muted">${esc(item.unit)}</span></div>${scenarioBoxes(quantity.confirmed, quantity.withBuffer, ` ${esc(item.unit)}`)}<div class="row small"><span>Votes: ${voteSummary(session, item.id).likeCount}/${voteSummary(session, item.id).total} like${voteSummary(session, item.id).popular ? " · Popular (>60%)" : ""}</span><span>${esc(item.category)}</span></div></div>`).join("") : `<p class="empty">No menu items yet.</p>`}</div>
    <h3>Dietary needs &amp; menu coverage</h3>
    ${Object.keys(summary.withBuffer).length ? `<div class="data-row"><strong>Confirmed:</strong> ${Object.entries(summary.confirmed).map(([key, count]) => `${esc(key)} ${count}`).join(" · ") || "None"}<br><strong>With Buffer:</strong> ${Object.entries(summary.withBuffer).map(([key, count]) => `${esc(key)} ${count}`).join(" · ") || "None"}</div>` : `<p class="empty">No restrictions reported. This is not a safety assessment.</p>`}
    ${summary.gaps.length ? `<p class="notice">Coverage gaps to review: ${summary.gaps.map(esc).join(", ")}. Tags do not establish medical safety.</p>` : `<p class="hint">No reported coverage gaps based on the menu tags. Tags do not establish medical safety.</p>`}
    ${session.lastDietaryChangeAtByGuest && Object.keys(session.lastDietaryChangeAtByGuest).length ? `<p class="notice">Dietary details changed after lock. The snapshot remains unchanged.</p>` : ""}
  </div>`;
}
function organizerContributions(mealId) {
  const entries = session.contributions.filter((entry) => entry.mealId === mealId);
  if (!entries.length) return `<p class="empty">No contributions declared yet.</p>`;
  return `<div class="data-list">${entries.map((entry) => {
    const guest = session.guests.find((person) => person.id === entry.guestId);
    return `<div class="data-row row"><span><strong>${esc(entry.itemName)}</strong><small class="muted"> · ${esc(guest?.displayName ?? "Guest")}</small></span><span>${esc(entry.quantity)} ${esc(entry.unit)} · ${esc(entry.status)}</span></div>`;
  }).join("")}</div>`;
}
function organizerMenuItem(item, locked) {
  const summary = voteSummary(session, item.id);
  return `<li class="menu-item"><div class="row"><strong>${esc(item.name)}</strong><span class="status-chip">${esc(item.category)}</span></div>
    <p class="muted">${esc(item.description || "No description")}</p>
    <p class="small">Planned per adult: ${esc(item.plannedPerAdult)} ${esc(item.unit)} · dietary ${tagList(item.dietaryTags)} · allergens ${tagList(item.allergens)}</p>
    <p class="small">Votes: ${summary.likeCount} LIKE / ${summary.total} cast${summary.popular ? " · Popular (>60%)" : ""}</p>
    ${summary.suggestions.length ? `<p class="small">Guest suggestions: ${summary.suggestions.map(esc).join("; ")}</p>` : ""}
    ${!locked ? `<form class="quantity-form form-actions" data-item="${esc(item.id)}"><label for="qty-${esc(item.id)}">Adjust per-adult quantity</label><input id="qty-${esc(item.id)}" name="plannedPerAdult" type="number" min="0" step="0.1" value="${esc(item.plannedPerAdult)}" aria-label="Per-adult quantity for ${esc(item.name)}"><button class="btn secondary" type="submit">Save quantity</button></form>` : ""}</li>`;
}
function organizerMealCard(meal) {
  const items = mealItems(meal.id);
  const snapshot = session.snapshots.find((entry) => entry.mealId === meal.id);
  const locked = Boolean(snapshot);
  return `<article class="meal-card" id="${esc(meal.id)}">
    <div class="meal-top"><div><p class="meal-type">${esc(meal.type.replaceAll("_", " "))}</p><h2>${esc(meal.name)}</h2><p class="muted">${esc(prettyDate(meal.scheduledAt))} · ${esc(meal.location || "Location not set")}</p></div><span class="status-chip ${locked ? "warn" : ""}">${locked ? "Snapshot locked" : meal.menuPublished ? "Menu published" : "Draft menu"}</span></div>
    ${overlappingMeals(session.meals, meal) ? `<p class="notice">Another meal is scheduled at this same time. This overlap is allowed.</p>` : ""}
    ${locked ? `<p class="notice">Locked at ${esc(prettyDate(snapshot.lockedAt))}; observed ${esc(prettyDate(snapshot.observedAt))}. Snapshot quantities never change.</p>` : ""}
    <ul class="menu-list">${items.length ? items.map((item) => organizerMenuItem(item, locked)).join("") : `<li class="empty">No menu items yet.</li>`}</ul>
    <div class="meal-actions">
      ${!locked ? `<button type="button" class="btn secondary" data-action="publish" data-meal="${esc(meal.id)}">Publish menu</button>` : ""}
      ${locked ? `<button type="button" class="btn secondary" data-action="shopping" data-meal="${esc(meal.id)}">Open shopping list</button>` : ""}
    </div>
    ${!locked ? `<div class="panel"><h3>Add menu item</h3><form class="item-form grid" data-meal="${esc(meal.id)}">
      <div class="field"><label for="item-name-${esc(meal.id)}">Item name</label><input id="item-name-${esc(meal.id)}" name="name" required></div>
      <div class="field"><label for="item-category-${esc(meal.id)}">Category</label><select id="item-category-${esc(meal.id)}" name="category"><option>Mains</option><option>Starters</option><option>Sides</option><option>Desserts</option><option>Drinks</option></select></div>
      <div class="field"><label for="item-qty-${esc(meal.id)}">Per-adult quantity</label><input id="item-qty-${esc(meal.id)}" name="plannedPerAdult" type="number" min="0" step="0.1" value="1" required></div>
      <div class="field"><label for="item-unit-${esc(meal.id)}">Unit</label><input id="item-unit-${esc(meal.id)}" name="unit" value="servings" required></div>
      <div class="field full"><label for="item-description-${esc(meal.id)}">Description</label><input id="item-description-${esc(meal.id)}" name="description"></div>
      <div class="field"><label for="item-tags-${esc(meal.id)}">Dietary tags (comma separated)</label><input id="item-tags-${esc(meal.id)}" name="dietaryTags" placeholder="vegetarian, gluten-free"></div>
      <div class="field"><label for="item-allergens-${esc(meal.id)}">Allergens (comma separated)</label><input id="item-allergens-${esc(meal.id)}" name="allergens" placeholder="wheat, dairy"></div>
      <div class="field full form-actions"><button class="btn" type="submit">Add menu item</button></div>
    </form></div>` : ""}
  </article>`;
}
function organizerView() {
  if (currentPage === "event") return eventForm();
  if (currentPage === "meals") {
    const selected = mealById(selectedMealId);
    if (selected) return `<button type="button" class="text-button" data-action="navigate" data-page="meals">← All meals</button>${organizerMealCard(selected)}`;
    return `<section class="panel"><div class="section-heading"><div><h2>Meal schedule</h2><p>Choose a meal to manage its menu. Same-time meals are allowed with a warning.</p></div></div>
      ${session.meals.length ? `<div class="meal-list">${sortedMeals(session.meals).map((meal) => `<button type="button" class="meal-link" data-action="navigate" data-page="meals" data-meal="${esc(meal.id)}"><strong>${esc(meal.name)}</strong><span>${esc(meal.type.replaceAll("_", " "))} · ${esc(prettyDate(meal.scheduledAt))}</span></button>`).join("")}</div>` : `<p class="empty">No meals scheduled yet. Add the first meal below.</p>`}
      ${!isLocked() ? `<div class="panel"><h3>Schedule a meal</h3><form id="meal-form" class="grid">
        <div class="field"><label for="meal-name">Meal name</label><input id="meal-name" name="name" required></div>
        <div class="field"><label for="meal-type">Meal type</label><select id="meal-type" name="type">${MEAL_TYPES.map((type) => `<option value="${type}">${type.replaceAll("_", " ")}</option>`).join("")}</select></div>
        <div class="field"><label for="meal-at">Date and time</label><input id="meal-at" name="scheduledAt" type="datetime-local" required value="${esc(localDateTime(`${session.event.startDate}T12:00`))}"></div>
        <div class="field"><label for="meal-location">Meal location</label><input id="meal-location" name="location"></div>
        <div class="field full form-actions"><button class="btn" type="submit">Add meal</button></div>
      </form></div>` : `<p class="notice">The schedule is closed after the lock snapshot.</p>`}
    </section>`;
  }
  if (currentPage === "attendance") {
    return `<section class="panel"><h2>Attendance &amp; dietary</h2><p>Review both planning scenarios and Guest contributions by meal.</p>
      ${sortedMeals(session.meals).map((meal) => `<article class="meal-card"><h2>${esc(meal.name)}</h2>${mealAttendanceSummary(meal)}<div class="panel"><h3>Guest contributions</h3>${organizerContributions(meal.id)}</div></article>`).join("") || `<p class="empty">No meals scheduled yet.</p>`}</section>`;
  }
  const selected = mealById(selectedMealId);
  if (selected && session.snapshots.some((snapshot) => snapshot.mealId === selected.id)) return shoppingView(selected);
  return session.snapshots.length
    ? `<section class="panel"><h2>Locked shopping lists</h2><p>Choose a meal. Snapshots are fixed; current eligible contributions update only net amounts.</p><div class="meal-list">${session.meals.filter((meal) => session.snapshots.some((s) => s.mealId === meal.id)).map((meal) => `<button class="meal-link" type="button" data-action="navigate" data-page="shopping" data-meal="${esc(meal.id)}"><strong>${esc(meal.name)}</strong><span>Open shopping list</span></button>`).join("")}</div></section>`
    : `<section class="panel"><h2>Shopping lists</h2><p class="notice">Available automatically after the RSVP deadline lock. There is no manual lock action.</p></section>`;
}
function rsvpForm(guest) {
  const isPending = guest.status === "PENDING";
  const canFirstLate = guest.status === "NO_RESPONSE"
    && new Date() > new Date(session.event.rsvpDeadline)
    && new Date() <= lateRsvpClosesAt(session.event);
  const canUpdate = ["PENDING", "ACCEPTED", "DECLINED"].includes(guest.status) && new Date() <= new Date(session.event.rsvpDeadline);
  if (!canFirstLate && !canUpdate) {
    const message = guest.status === "NO_RESPONSE" && new Date() <= new Date(session.event.rsvpDeadline)
      ? "Late RSVP opens after the RSVP deadline and closes at the cutoff date shown above."
      : guest.status === "NO_RESPONSE"
        ? "This Guest can make a first response through the late cutoff date shown above."
      : "This submitted RSVP is read-only after the deadline.";
    return `<p class="notice">${esc(message)} Status: ${esc(guest.status)}.</p>`;
  }
  const selectedStatus = guest.status === "DECLINED" ? "DECLINED" : "ACCEPTED";
  return `<form id="rsvp-form" class="grid">
    <div class="field"><label for="rsvp-status">Response</label><select id="rsvp-status" name="status"><option value="ACCEPTED" ${selectedStatus === "ACCEPTED" ? "selected" : ""}>Accept</option><option value="DECLINED" ${selectedStatus === "DECLINED" ? "selected" : ""}>Decline</option></select></div>
    <div class="field"><label for="guest-age">Age (required if attending)</label><input id="guest-age" name="ageYears" type="number" min="0" max="120" value="${guest.ageYears == null ? "" : esc(guest.ageYears)}"></div>
    <div class="field full"><span class="field-label">Meal attendance</span>${session.meals.map((meal) => `<label class="checkline"><input type="checkbox" name="attendingMeals" value="${esc(meal.id)}" ${guest.mealAttendance?.[meal.id] === "ATTENDING" ? "checked" : ""}> ${esc(meal.name)} · ${esc(prettyDate(meal.scheduledAt))}</label>`).join("") || `<span class="muted">Meals will appear here when scheduled.</span>`}</div>
    <div class="field full"><p class="hint">Use the Dietary page to manage dietary needs.</p></div>
    ${canFirstLate ? `<div class="field full"><p class="notice">Late answers are recorded as LATE_RESPONSE, whether you accept or decline. They are limited to attendance and contributions; menu voting and selection are not available.</p></div>` : ""}
    <div class="field full form-actions"><button class="btn" type="submit">${canFirstLate ? "Submit first late response" : isPending ? "Submit RSVP" : "Update RSVP before deadline"}</button></div>
  </form>`;
}
function guestMenu(meal, guest) {
  const items = mealItems(meal.id);
  if (!meal.menuPublished) return `<p class="empty">The menu is not published yet.</p>`;
  if (!items.length) return `<p class="empty">No menu items to show.</p>`;
  return `<ul class="menu-list">${items.map((item) => {
    const vote = session.votes.find((entry) => entry.guestId === guest.id && entry.menuItemId === item.id);
    const allowed = guest.status === "ACCEPTED" && !meal.snapshot && new Date() <= new Date(session.event.rsvpDeadline);
    const summary = voteSummary(session, item.id);
    const duplicateCount = session.contributions.filter((entry) => {
      const contributor = session.guests.find((person) => person.id === entry.guestId);
      return entry.mealId === meal.id && entry.itemName.toLowerCase() === item.name.toLowerCase()
        && entry.status !== "CANCELLED" && ["ACCEPTED", "LATE_RESPONSE"].includes(contributor?.status);
    }).length;
    return `<li class="menu-item"><div class="row"><strong>${esc(item.name)}</strong><span class="status-chip">${esc(item.category)}</span></div>
      <p class="muted">${esc(item.description || "No description")}</p>
      <p class="small">Dietary: ${tagList(item.dietaryTags)} · Allergens: ${tagList(item.allergens)}</p>
      ${allowed ? `<form class="vote-form grid" data-item="${esc(item.id)}"><div class="field"><label for="vote-${esc(item.id)}">Your vote</label><select id="vote-${esc(item.id)}" name="choice">${VOTE_CHOICES.map((choice) => `<option value="${choice}" ${vote?.choice === choice ? "selected" : ""}>${choice.replaceAll("_", " ")}</option>`).join("")}</select></div><div class="field"><label for="suggest-${esc(item.id)}">Alternative suggestion (optional)</label><input id="suggest-${esc(item.id)}" name="suggestion" value="${esc(vote?.suggestion ?? "")}"></div><div class="field full"><button class="btn secondary" type="submit">Save vote</button></div></form>` : `<p class="hint">${guest.status === "LATE_RESPONSE" ? "Late responses cannot vote or select menu items." : guest.status === "ACCEPTED" ? "Voting closed at the deadline." : "Only accepted Guests may vote."}</p>`}
      <p class="small">Current duplicate-item count: ${duplicateCount}. Other contributors' names are private in Guest view.</p>
      <p class="small">${summary.likeCount}/${summary.total} LIKE · ${summary.popular ? "Popular (>60%)" : "No popularity flag"}</p>
    </li>`;
  }).join("")}</ul>`;
}
function guestContributions(guest) {
  const mine = session.contributions.filter((entry) => entry.guestId === guest.id && entry.status !== "CANCELLED");
  const editing = session.contributions.find((entry) => entry.id === editingContributionId && entry.guestId === guest.id);
  const eligible = ["ACCEPTED", "LATE_RESPONSE"].includes(guest.status);
  return `<div class="panel"><h3>Your contributions</h3>
    ${mine.length ? `<div class="data-list">${mine.map((entry) => `<div class="data-row row"><span>${esc(entry.itemName)} · ${esc(entry.quantity)} ${esc(entry.unit)} <span class="status-chip">${esc(entry.status)}</span></span><span class="meal-actions"><button class="btn secondary" data-action="edit-contribution" data-id="${esc(entry.id)}" type="button" aria-label="Edit your ${esc(entry.itemName)} contribution">Edit</button><button class="btn danger" data-action="cancel-contribution" data-id="${esc(entry.id)}" type="button" aria-label="Cancel your ${esc(entry.itemName)} contribution">Cancel</button></span></div>`).join("")}</div>` : `<p class="empty">No active contributions from you.</p>`}
    ${eligible ? `<form id="contribution-form" class="grid"><input type="hidden" name="id" value="${esc(editing?.id ?? "")}"><div class="field"><label for="contribution-meal">Meal</label><select id="contribution-meal" name="mealId" required>${session.meals.filter((meal) => !meal.cancelled).map((meal) => `<option value="${esc(meal.id)}" ${editing?.mealId === meal.id ? "selected" : ""}>${esc(meal.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="contribution-item">Contribution</label><input id="contribution-item" name="itemName" required value="${esc(editing?.itemName ?? "")}"></div>
      <div class="field"><label for="contribution-qty">Quantity</label><input id="contribution-qty" name="quantity" type="number" min="0.01" step="0.01" required value="${esc(editing?.quantity ?? "")}"></div>
      <div class="field"><label for="contribution-unit">Unit</label><input id="contribution-unit" name="unit" placeholder="kg, servings, pieces" required value="${esc(editing?.unit ?? "")}"></div>
      <div class="field"><label for="contribution-link">Matching menu item (optional)</label><select id="contribution-link" name="menuItemId"><option value="">Unmatched / other</option>${session.menuItems.map((item) => `<option value="${esc(item.id)}" ${editing?.menuItemId === item.id ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="contribution-status">Status</label><select id="contribution-status" name="status"><option value="TENTATIVE" ${editing?.status !== "CONFIRMED" ? "selected" : ""}>Tentative</option><option value="CONFIRMED" ${editing?.status === "CONFIRMED" ? "selected" : ""}>Confirmed</option></select></div>
      <div class="field full form-actions"><button class="btn" type="submit">${editing ? "Save contribution changes" : "Declare contribution"}</button>${editing ? `<button class="btn secondary" type="button" data-action="clear-contribution-edit">Stop editing</button>` : ""}</div></form>` : `<p class="notice">Only ACCEPTED or eligible LATE_RESPONSE Guests can contribute. A NO_RESPONSE Guest must first submit a late response.</p>`}
  </div>`;
}
function shoppingView(meal) {
  const list = shoppingList(session, meal.id);
  const text = list.rows.map((row) => `${row.name}: Confirmed ${row.confirmed} ${row.unit} (net ${row.netConfirmed}); With Buffer ${row.withBuffer} ${row.unit} (net ${row.netWithBuffer})`).join("\n");
  return `<section class="panel" aria-labelledby="shopping-title"><div class="section-heading"><div><h2 id="shopping-title" tabindex="-1">Shopping list · ${esc(meal.name)}</h2><p>Locked quantities with current compatible contributions subtracted.</p></div><button class="text-button" type="button" data-action="navigate" data-page="shopping">Back</button></div>
    <div id="shopping-list-${esc(meal.id)}">
    ${list.empty ? `<p class="empty">No menu items were in this meal's snapshot. Meal remains visible.</p>` : list.fullyCovered ? `<p class="notice">Current contributions cover both scenarios. Zero rows remain visible below.</p>` : ""}
    ${list.rows.map((row) => `<div class="shopping-row"><strong>${esc(row.name)}</strong>
      ${scenarioBoxes(`${row.confirmed} ${row.unit}`, `${row.withBuffer} ${row.unit}`)}
      <p>Compatible eligible contributions: ${esc(row.contributed)} ${esc(row.unit)}</p>
      <div class="scenario-grid"><div class="scenario"><strong>Net to buy · Confirmed</strong><b>${esc(row.netConfirmed)} ${esc(row.unit)}</b></div><div class="scenario"><strong>Net to buy · With Buffer</strong><b>${esc(row.netWithBuffer)} ${esc(row.unit)}</b></div></div>
      ${row.unmatched.length ? `<p class="notice">Incompatible contributions not subtracted: ${row.unmatched.map((c) => `${esc(c.itemName)} ${esc(c.quantity)} ${esc(c.unit)}`).join("; ")}</p>` : ""}
    </div>`).join("")}
    ${list.unmatched.length ? `<h3>Unmatched / incompatible contributions</h3>${list.unmatched.map((entry) => { const guest = session.guests.find((person) => person.id === entry.guestId); return `<p class="data-row">${esc(entry.itemName)} — ${esc(entry.quantity)} ${esc(entry.unit)} · ${esc(guest?.displayName ?? "Guest")} (not subtracted)</p>`; }).join("")}` : ""}
    </div><div class="form-actions"><button class="btn" type="button" data-action="copy" data-copy="${esc(text)}">Copy list</button><button class="btn secondary" type="button" data-action="print">Print</button></div>
  </section>`;
}
function guestView() {
  const guest = currentGuest();
  if (currentPage === "rsvp") return `<section class="panel"><h2>RSVP &amp; meal attendance</h2>${rsvpForm(guest)}</section>`;
  if (currentPage === "dietary") return `<section class="panel"><h2>Dietary details</h2>
    <form id="dietary-form" class="grid"><div class="field full"><label for="dietary-edit">Dietary profile (comma separated)</label><input id="dietary-edit" name="dietaryRestrictions" value="${esc((guest.dietaryRestrictions ?? []).join(", "))}"></div><div class="field full"><button class="btn secondary" type="submit">Update dietary details</button><p class="hint">After lock, details remain live but do not change the snapshot. Tags are informational, not a medical-safety assertion.</p></div></form></section>`;
  if (currentPage === "contributions") return guestContributions(guest);
  const selected = mealById(selectedMealId);
  if (selected?.menuPublished) return `<button type="button" class="text-button" data-action="navigate" data-page="menus">← All menus</button><article class="meal-card"><p class="meal-type">${esc(selected.type)}</p><h2>${esc(selected.name)}</h2><p class="muted">${esc(prettyDate(selected.scheduledAt))}</p>${guestMenu(selected, guest)}</article>`;
  const published = sortedMeals(session.meals.filter((meal) => meal.menuPublished));
  return `<section class="panel"><h2>Published menus</h2>${published.length ? `<div class="meal-list">${published.map((meal) => `<button type="button" class="meal-link" data-action="navigate" data-page="menus" data-meal="${esc(meal.id)}"><strong>${esc(meal.name)}</strong><span>${esc(prettyDate(meal.scheduledAt))}</span></button>`).join("")}</div>` : `<p class="empty">No published menus yet.</p>`}</section>`;
}

function render(preserveDrafts = true) {
  const drafts = preserveDrafts ? dirtyForms() : [];
  const deadline = new Date(session.event.rsvpDeadline);
  const deadlineText = deadline >= new Date()
    ? `RSVP deadline: ${prettyDate(deadline, { dateStyle: "medium" })}`
    : "Deadline passed · observed automatically";
  root.innerHTML = `<div class="toolbar"><div><strong>Shared demo session</strong><small>${esc(deadlineText)} · refresh resets the session</small></div>
    <div class="field"><label for="role-select">Demo role</label><select id="role-select" aria-label="Switch demo role"><option value="Organizer" ${session.activeRole === "Organizer" ? "selected" : ""}>Organizer</option><option value="Guest" ${session.activeRole === "Guest" ? "selected" : ""}>Guest</option></select></div>
    ${session.activeRole === "Guest" ? `<div class="field"><label for="active-guest">Demo Guest</label><select id="active-guest">${session.guests.map((person) => `<option value="${esc(person.id)}" ${person.id === currentGuest().id ? "selected" : ""}>${esc(person.displayName)} · ${esc(person.status)}</option>`).join("")}</select></div>` : ""}</div>
    <nav class="page-menu" aria-label="${esc(session.activeRole)} pages"><details><summary>Menu · ${esc(pages[session.activeRole].find(([id]) => id === currentPage)?.[1] ?? "")}</summary><div class="menu-links">${pages[session.activeRole].map(([id, label]) => `<button type="button" data-action="navigate" data-page="${id}" ${id === currentPage ? 'aria-current="page"' : ""}>${esc(label)}</button>`).join("")}</div></details></nav>
    <h1 id="page-title" class="page-title" tabindex="-1">${esc(pages[session.activeRole].find(([id]) => id === currentPage)?.[1] ?? "")}</h1>
    ${session.activeRole === "Organizer" ? organizerView() : guestView()}`;
  formBaselines = new Map(Array.from(root.querySelectorAll("form")).map((form) => [formKey(form), JSON.stringify(formValuesForDraft(form))]));
  const lostDrafts = drafts.filter(({ key, values }) => {
    const form = Array.from(root.querySelectorAll("form")).find((entry) => formKey(entry) === key);
    return !form || !restoreDraft(form, values);
  });
  if (lostDrafts.length) announce("Some unsaved changes were not applied because the deadline lock made those forms unavailable.", "error");
  if (lastAnnouncement) {
    statusRegion.textContent = lastAnnouncement;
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
  announce(error.message || "That change could not be saved.", "error");
  statusRegion.focus();
  render();
}

root.addEventListener("change", (event) => {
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

root.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  try {
    if (form.id === "event-form") {
      if (isLocked()) throw new Error("Event setup is read-only after the catering snapshot.");
      const values = formValues(form);
      const candidate = { ...session.event, ...values, lateRsvpWindowDays: Number(values.lateRsvpWindowDays), rsvpDeadline: rsvpDeadlineForDate(values.rsvpDeadline).toISOString() };
      const result = validateEvent(candidate);
      if (!result.valid) throw new Error(result.errors.join(" "));
      for (const scheduledMeal of session.meals) {
        const mealCheck = validateMeal(scheduledMeal, candidate);
        if (!mealCheck.valid) throw new Error(`Changing the event dates would exclude ${scheduledMeal.name}. ${mealCheck.errors.join(" ")}`);
      }
      session.event = candidate;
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
    } else if (form.classList.contains("quantity-form")) {
      if (isLocked()) throw new Error("Catering is locked; quantity edits are unavailable.");
      const item = session.menuItems.find((entry) => entry.id === form.dataset.item);
      const value = Number(form.elements.plannedPerAdult.value);
      if (!Number.isFinite(value) || value < 0) throw new Error("Enter a non-negative quantity.");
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
    if (action === "navigate") {
      moveTo(button.dataset.page, button.dataset.meal || null);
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
        input.setAttribute("aria-label", "Shopping list text to copy");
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
  if (!didLock) return;
  announce("RSVP deadline passed. Pending Guests became NO_RESPONSE and catering snapshots were created.", "success");
  render();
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

evaluateDeadline(session, new Date());
render();
