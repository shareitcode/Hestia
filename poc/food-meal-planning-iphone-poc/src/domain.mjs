export const MEAL_TYPES = Object.freeze([
  "BREAKFAST", "BRUNCH", "LUNCH", "SNACK", "DINNER", "LATE_NIGHT",
]);
export const RSVP_STATES = Object.freeze([
  "PENDING", "ACCEPTED", "DECLINED", "NO_RESPONSE", "LATE_RESPONSE",
]);
export const AGE_TIERS = Object.freeze([
  Object.freeze({ name: "FREE", min: 0, max: 5, weight: 0 }),
  Object.freeze({ name: "CHILD", min: 6, max: 11, weight: 0.5 }),
  Object.freeze({ name: "ADULT", min: 12, max: Infinity, weight: 1 }),
]);
export const VOTE_CHOICES = Object.freeze(["LIKE", "DISLIKE", "NEUTRAL", "NONE_OF_THESE"]);
export const FOOD_UNITS = Object.freeze(["kg", "g", "litres", "pieces", "portions"]);

export function validatePlannedQuantity(value, unit) {
  if (!FOOD_UNITS.includes(unit)) throw new Error("Choose a valid food unit.");
  const quantity = Number(value);
  if (value === "" || value == null || !Number.isFinite(quantity) || quantity < 0) throw new Error("Enter a valid per-adult quantity.");
  if (["pieces", "portions"].includes(unit) && !Number.isSafeInteger(quantity)) throw new Error("Pieces and portions must be whole numbers.");
  return quantity;
}

const asDate = (value) => value instanceof Date ? value : new Date(value);
const localEndOfDay = (date) => new Date(
  date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999,
);
const startOfLocalDate = (value) => {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
};
const mealDate = (value) => String(value).slice(0, 10);
export function rsvpDeadlineForDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Choose a valid RSVP deadline date.");
  const [year, month, day] = value.split("-").map(Number);
  const date = startOfLocalDate(value);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error("Choose a valid RSVP deadline date.");
  }
  return localEndOfDay(date);
}
const eligibleContributor = (session, contribution) => {
  const guest = session.guests.find((entry) => entry.id === contribution.guestId);
  return guest && ["ACCEPTED", "LATE_RESPONSE"].includes(guest.status);
};

export function lateRsvpClosesAt(event) {
  if (!event?.startDate || !Number.isInteger(Number(event.lateRsvpWindowDays))) return new Date(NaN);
  const cutoff = startOfLocalDate(event.startDate);
  cutoff.setDate(cutoff.getDate() - Number(event.lateRsvpWindowDays));
  return localEndOfDay(cutoff);
}

export function validateEvent(event) {
  const errors = [];
  if (!String(event.name ?? "").trim()) errors.push("Enter an event name.");
  if (!String(event.location ?? "").trim()) errors.push("Enter an event location.");
  if (!event.startDate || !event.endDate) errors.push("Choose an event start and end date.");
  if (event.startDate && event.endDate && event.endDate < event.startDate) {
    errors.push("The event end date must be on or after its start date.");
  }
  const deadline = asDate(event.rsvpDeadline);
  if (!Number.isFinite(deadline.getTime())) errors.push("Choose a valid RSVP deadline.");
  else if (event.startDate && deadline >= startOfLocalDate(event.startDate)) {
    errors.push("The RSVP deadline must be before the event start date.");
  }
  const windowDays = Number(event.lateRsvpWindowDays);
  if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 30) {
    errors.push("Late RSVP window must be a whole number of days from 1 to 30.");
  }
  if (event.startDate && Number.isFinite(windowDays) && windowDays >= 1
    && Number.isFinite(deadline.getTime()) && lateRsvpClosesAt({ ...event, lateRsvpWindowDays: windowDays }) <= deadline) {
    errors.push("The end-of-day late RSVP cutoff must be after the RSVP deadline.");
  }
  return { valid: errors.length === 0, errors };
}

export function validateMeal(meal, event) {
  const errors = [];
  if (!String(meal.name ?? "").trim()) errors.push("Enter a meal name.");
  if (!MEAL_TYPES.includes(meal.type)) errors.push(`Choose one of: ${MEAL_TYPES.join(", ")}.`);
  const day = mealDate(meal.scheduledAt);
  if (!day || day < event.startDate || day > event.endDate) {
    errors.push(`Meal date must be between ${event.startDate} and ${event.endDate}, inclusive.`);
  }
  return { valid: errors.length === 0, errors };
}

export function endDateForStartDate(event, startDate) {
  const parseDay = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return NaN;
    const time = Date.parse(`${value}T00:00:00Z`);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : NaN;
  };
  const start = parseDay(event.startDate);
  const end = parseDay(event.endDate);
  const nextStart = parseDay(startDate);
  if (![start, end, nextStart].every(Number.isFinite) || end < start) {
    throw new Error("Choose valid event dates.");
  }
  const result = new Date(nextStart + (end - start)).toISOString();
  if (!/^\d{4}-/.test(result)) throw new Error("Choose valid event dates.");
  return result.slice(0, 10);
}

export function updateEvent(session, candidate) {
  if (session.deadlineObserved || session.snapshots.length) throw new Error("Event setup is read-only after the catering snapshot.");
  const result = validateEvent(candidate);
  if (!result.valid) throw new Error(result.errors.join(" "));
  const dayOffset = (Date.parse(`${candidate.startDate}T00:00:00Z`) - Date.parse(`${session.event.startDate}T00:00:00Z`)) / 86400000;
  const shiftedMeals = session.meals.map((meal) => {
    const date = new Date(Date.parse(`${meal.scheduledAt.slice(0, 10)}T00:00:00Z`) + dayOffset * 86400000);
    return { ...meal, scheduledAt: date.toISOString().slice(0, 10) + meal.scheduledAt.slice(10) };
  });
  for (const meal of shiftedMeals) {
    const check = validateMeal(meal, candidate);
    if (!check.valid) throw new Error(`Changing the event dates would exclude ${meal.name}. ${check.errors.join(" ")}`);
  }
  session.event = candidate;
  session.meals.forEach((meal, index) => { meal.scheduledAt = shiftedMeals[index].scheduledAt; });
}

export function sortedMeals(meals) {
  return [...meals].sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
}

export function overlappingMeals(meals, meal) {
  return meals.some((other) => other.id !== meal.id && !other.cancelled
    && new Date(other.scheduledAt).getTime() === new Date(meal.scheduledAt).getTime());
}

export function createMenuItem(meal, input, id = `item-${Date.now()}`) {
  if (meal.snapshot || meal.menuLocked) throw new Error("Catering is locked; menu items cannot be changed.");
  if (!String(input.name ?? "").trim() || !String(input.category ?? "").trim()) {
    throw new Error("A menu item needs a name and category.");
  }
  const perAdult = validatePlannedQuantity(input.plannedPerAdult, input.unit);
  const splitTags = (value) => String(value ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  return {
    id, mealId: meal.id, name: String(input.name).trim(), category: String(input.category).trim(),
    description: String(input.description ?? "").trim(), plannedPerAdult: perAdult,
    unit: input.unit,
    dietaryTags: splitTags(input.dietaryTags), allergens: splitTags(input.allergens),
  };
}

function requireEditable(session, meal) {
  if (!meal) throw new Error("Meal or menu item not found.");
  if (session.deadlineObserved || meal.snapshot || meal.menuLocked || session.snapshots.length) {
    throw new Error("Catering is locked; changes are unavailable.");
  }
}

export function updateMeal(session, mealId, input) {
  const meal = session.meals.find((entry) => entry.id === mealId);
  requireEditable(session, meal);
  const updated = { ...meal, name: String(input.name ?? "").trim(), type: input.type,
    scheduledAt: input.scheduledAt, location: String(input.location ?? "").trim() };
  const result = validateMeal(updated, session.event);
  if (!result.valid) throw new Error(result.errors.join(" "));
  Object.assign(meal, updated);
  return meal;
}

export function deleteMeal(session, mealId) {
  const meal = session.meals.find((entry) => entry.id === mealId);
  requireEditable(session, meal);
  const itemIds = new Set(session.menuItems.filter((item) => item.mealId === mealId).map((item) => item.id));
  session.meals = session.meals.filter((entry) => entry.id !== mealId);
  session.menuItems = session.menuItems.filter((item) => item.mealId !== mealId);
  session.votes = session.votes.filter((vote) => !itemIds.has(vote.menuItemId));
  session.contributions = session.contributions.filter((entry) => entry.mealId !== mealId);
  for (const guest of session.guests) {
    if (guest.mealAttendance) delete guest.mealAttendance[mealId];
  }
}

export function updateMenuItem(session, itemId, input) {
  const item = session.menuItems.find((entry) => entry.id === itemId);
  const meal = session.meals.find((entry) => entry.id === item?.mealId);
  requireEditable(session, meal);
  const updated = createMenuItem(meal, input, itemId);
  Object.assign(item, updated);
  return item;
}

export function deleteMenuItem(session, itemId) {
  const item = session.menuItems.find((entry) => entry.id === itemId);
  const meal = session.meals.find((entry) => entry.id === item?.mealId);
  requireEditable(session, meal);
  session.menuItems = session.menuItems.filter((entry) => entry.id !== itemId);
  session.votes = session.votes.filter((vote) => vote.menuItemId !== itemId);
  for (const contribution of session.contributions) {
    if (contribution.menuItemId === itemId) contribution.menuItemId = "";
  }
}

export function publishMenu(meal, items) {
  if (meal.snapshot || meal.menuLocked) throw new Error("Catering is locked; menu publication cannot change.");
  if (!items.some((item) => item.mealId === meal.id)) throw new Error("Add at least one menu item before publishing.");
  meal.menuPublished = true;
  return meal;
}

export function ageTier(age) {
  if (age === null || age === undefined || age === "") return null;
  const years = Number(age);
  if (!Number.isInteger(years) || years < 0) return null;
  return AGE_TIERS.find((tier) => years >= tier.min && years <= tier.max) ?? null;
}

export function mealAttendance(session, mealId) {
  const confirmedGuests = session.guests.filter((guest) =>
    ["ACCEPTED", "LATE_RESPONSE"].includes(guest.status)
      && guest.mealAttendance?.[mealId] === "ATTENDING");
  const noResponseGuests = session.guests.filter((guest) => guest.status === "NO_RESPONSE");
  const withBufferGuests = [...confirmedGuests, ...noResponseGuests];
  return {
    confirmedGuests,
    withBufferGuests,
    confirmed: confirmedGuests.length,
    withBuffer: withBufferGuests.length,
    noResponseBuffer: noResponseGuests.length,
  };
}

export function portionQuantities(session, mealId, item) {
  const attendance = mealAttendance(session, mealId);
  const missingAge = attendance.confirmedGuests.filter((guest) => !ageTier(guest.ageYears));
  if (missingAge.length) throw new Error(`Age is required for attending guests: ${missingAge.map((g) => g.displayName).join(", ")}.`);
  const confirmedWeight = attendance.confirmedGuests.reduce((sum, guest) => sum + ageTier(guest.ageYears).weight, 0);
  const bufferWeight = confirmedWeight + attendance.noResponseBuffer;
  return {
    confirmed: round(confirmedWeight * item.plannedPerAdult),
    withBuffer: round(bufferWeight * item.plannedPerAdult),
    unit: item.unit,
  };
}

const round = (n) => Number(n.toPrecision(12));

export function voteSummary(session, itemId) {
  const acceptedIds = new Set(session.guests.filter((guest) => guest.status === "ACCEPTED").map((g) => g.id));
  const votes = session.votes.filter((vote) => vote.menuItemId === itemId && acceptedIds.has(vote.guestId));
  const likeCount = votes.filter((vote) => vote.choice === "LIKE").length;
  return {
    total: votes.length, likeCount, proportion: votes.length ? likeCount / votes.length : 0,
    popular: votes.length > 0 && likeCount / votes.length > 0.6,
    votes,
    suggestions: votes.filter((vote) => vote.suggestion).map((vote) => vote.suggestion),
  };
}

export function dietarySummary(session, mealId, items) {
  const attendance = mealAttendance(session, mealId);
  const counts = (guests) => {
    const result = {};
    for (const guest of guests) {
      for (const restriction of guest.dietaryRestrictions ?? []) result[restriction] = (result[restriction] ?? 0) + 1;
    }
    return result;
  };
  const confirmed = counts(attendance.confirmedGuests);
  const withBuffer = counts(attendance.withBufferGuests);
  const covered = new Set(items.filter((item) => item.mealId === mealId)
    .flatMap((item) => item.dietaryTags ?? []).map((tag) => tag.toLowerCase()));
  const gaps = [...new Set(Object.keys(withBuffer).filter((need) => !covered.has(need.toLowerCase())))];
  return { confirmed, withBuffer, gaps };
}

export function submitRsvp(session, guestId, input, now = new Date()) {
  const guest = session.guests.find((entry) => entry.id === guestId);
  if (!guest) throw new Error("Choose a demo Guest.");
  const current = asDate(now);
  const deadline = asDate(session.event.rsvpDeadline);
  if (current > deadline) evaluateDeadline(session, current);
  const status = guest.status;
  const hasSubmitted = status !== "PENDING" && status !== "NO_RESPONSE";
  if (current > deadline && hasSubmitted) throw new Error("This submitted RSVP is read-only after the deadline.");
  const isLate = current > deadline;
  if (isLate && (status !== "NO_RESPONSE" || guest.submittedAt)) {
    throw new Error("Only a first-time NO_RESPONSE Guest can submit a late response.");
  }
  if (isLate && !["ACCEPTED", "DECLINED"].includes(input.status)) {
    throw new Error("Choose Accept or Decline for the first late response.");
  }
  if (isLate && current > lateRsvpClosesAt(session.event)) {
    throw new Error("The late RSVP period has closed.");
  }
  if (!isLate && !["PENDING", "ACCEPTED", "DECLINED"].includes(status)) {
    throw new Error("This Guest already has an RSVP.");
  }
  if (!["ACCEPTED", "DECLINED"].includes(input.status)) throw new Error("Choose Accept or Decline.");
  const ageYears = input.ageYears === "" || input.ageYears == null ? null : Number(input.ageYears);
  const attendance = input.status === "DECLINED"
    ? Object.fromEntries(session.meals.map((meal) => [meal.id, "NOT_ATTENDING"]))
    : { ...(guest.mealAttendance ?? {}), ...(input.mealAttendance ?? {}) };
  if (input.status === "ACCEPTED" && Object.values(attendance).includes("ATTENDING") && !ageTier(ageYears)) {
    throw new Error("Enter a known age to attend; age is required for portion calculations.");
  }
  guest.status = isLate ? "LATE_RESPONSE" : input.status;
  guest.ageYears = ageYears;
  guest.mealAttendance = attendance;
  if (input.dietaryRestrictions) guest.dietaryRestrictions = [...input.dietaryRestrictions];
  guest.submittedAt = current.toISOString();
  guest.lateResponseEligible = false;
  return guest;
}

export function setMealAttendance(session, guestId, mealId, attending, now = new Date()) {
  const guest = session.guests.find((entry) => entry.id === guestId);
  if (!guest) throw new Error("Choose a demo Guest.");
  if (asDate(now) > asDate(session.event.rsvpDeadline) && guest.submittedAt) {
    throw new Error("Submitted RSVP attendance is read-only after the deadline.");
  }
  if (!["ACCEPTED", "PENDING"].includes(guest.status)) throw new Error("This RSVP cannot be changed.");
  if (attending && !ageTier(guest.ageYears)) throw new Error("A known age is required to attend.");
  guest.mealAttendance[mealId] = attending ? "ATTENDING" : "NOT_ATTENDING";
}

export function castVote(session, guestId, menuItemId, choice, suggestion = "", now = new Date()) {
  const guest = session.guests.find((entry) => entry.id === guestId);
  const item = session.menuItems.find((entry) => entry.id === menuItemId);
  const meal = item && session.meals.find((entry) => entry.id === item.mealId);
  if (!guest || guest.status !== "ACCEPTED") throw new Error("Only ACCEPTED Guests may vote.");
  if (!meal?.menuPublished) throw new Error("Vote on a published menu.");
  if (meal.snapshot || asDate(now) > asDate(session.event.rsvpDeadline)) throw new Error("Voting closed at the RSVP deadline.");
  if (!VOTE_CHOICES.includes(choice)) throw new Error("Choose a valid vote.");
  const existing = session.votes.find((vote) => vote.guestId === guestId && vote.menuItemId === menuItemId);
  const value = { guestId, menuItemId, choice, suggestion: String(suggestion).trim(), updatedAt: asDate(now).toISOString() };
  if (existing) Object.assign(existing, value);
  else session.votes.push(value);
  return value;
}

export function saveContribution(session, guestId, input, now = new Date()) {
  const guest = session.guests.find((entry) => entry.id === guestId);
  const meal = session.meals.find((entry) => entry.id === input.mealId);
  if (!guest || !["ACCEPTED", "LATE_RESPONSE"].includes(guest.status)) {
    throw new Error("Only ACCEPTED or LATE_RESPONSE Guests may contribute.");
  }
  if (!meal) throw new Error("Choose a scheduled meal.");
  if (!String(input.itemName ?? "").trim()) throw new Error("Enter a contribution name.");
  const quantity = Number(input.quantity);
  if (!FOOD_UNITS.includes(input.unit)) throw new Error("Choose a valid food unit.");
  if (input.quantity === "" || input.quantity == null || !Number.isFinite(quantity) || quantity <= 0) throw new Error("Contribution quantity must be greater than zero.");
  if (["pieces", "portions"].includes(input.unit) && !Number.isSafeInteger(quantity)) throw new Error("Pieces and portions must be whole numbers.");
  const portionsPerPiece = input.unit === "pieces" ? Number(input.portionsPerPiece) : null;
  if (input.unit === "pieces" && (!Number.isSafeInteger(portionsPerPiece) || portionsPerPiece <= 0 || !Number.isSafeInteger(quantity * portionsPerPiece))) {
    throw new Error("Enter a valid whole number of portions per piece.");
  }
  const existing = input.id && session.contributions.find((entry) => entry.id === input.id);
  if (existing && existing.guestId !== guestId) throw new Error("You can only edit your own contribution.");
  const contribution = {
    id: input.id || `contribution-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    guestId, mealId: meal.id, menuItemId: input.menuItemId || null,
    itemName: String(input.itemName).trim(), quantity, unit: input.unit, portionsPerPiece,
    status: input.status === "CONFIRMED" ? "CONFIRMED" : "TENTATIVE",
    updatedAt: asDate(now).toISOString(),
  };
  if (existing) Object.assign(existing, contribution);
  else session.contributions.push(contribution);
  return contribution;
}

export function cancelContribution(session, guestId, contributionId) {
  const contribution = session.contributions.find((entry) => entry.id === contributionId);
  if (!contribution || contribution.guestId !== guestId) throw new Error("You can only cancel your own contribution.");
  contribution.status = "CANCELLED";
  return contribution;
}

export function evaluateDeadline(session, now = new Date()) {
  const observedAt = asDate(now);
  if (observedAt <= asDate(session.event.rsvpDeadline)) return false;
  let changed = false;
  if (!session.deadlineObserved) {
    session.deadlineObserved = true;
    changed = true;
  }
  for (const guest of session.guests) {
    if (guest.status === "PENDING") {
      guest.status = "NO_RESPONSE";
      guest.lateResponseEligible = true;
      changed = true;
    }
  }
  for (const meal of session.meals) {
    if (meal.cancelled || session.snapshots.some((snapshot) => snapshot.mealId === meal.id)) continue;
    const items = session.menuItems.filter((item) => item.mealId === meal.id);
    const snapshot = {
      id: `snapshot-${meal.id}`, mealId: meal.id,
      lockedAt: asDate(session.event.rsvpDeadline).toISOString(),
      observedAt: observedAt.toISOString(),
      items: items.map((item) => ({ menuItemId: item.id, name: item.name, unit: item.unit, ...portionQuantities(session, meal.id, item) })),
      dietaryCounts: dietarySummary(session, meal.id, items),
    };
    meal.menuLocked = true;
    meal.snapshot = snapshot;
    session.snapshots.push(snapshot);
    changed = true;
  }
  return changed;
}

function quantityInUnit(contribution, unit) {
  if (contribution.unit === unit) return contribution.quantity;
  if (contribution.unit === "g" && unit === "kg") return contribution.quantity / 1000;
  if (contribution.unit === "kg" && unit === "g") return contribution.quantity * 1000;
  if (contribution.unit === "pieces" && unit === "portions" && Number.isSafeInteger(contribution.portionsPerPiece) && contribution.portionsPerPiece > 0) return contribution.quantity * contribution.portionsPerPiece;
  return null;
}

export function shoppingList(session, mealId) {
  const snapshot = session.snapshots.find((entry) => entry.mealId === mealId);
  if (!snapshot) throw new Error("Shopping list is available after the RSVP deadline lock.");
  const rows = snapshot.items.map((locked) => {
    const item = session.menuItems.find((entry) => entry.id === locked.menuItemId);
    const contributions = session.contributions.filter((entry) =>
      entry.mealId === mealId && entry.menuItemId === locked.menuItemId
      && entry.status !== "CANCELLED" && eligibleContributor(session, entry));
    const compatible = contributions.filter((entry) => quantityInUnit(entry, locked.unit) !== null);
    const quantity = round(compatible.reduce((sum, entry) => sum + quantityInUnit(entry, locked.unit), 0));
    return {
      menuItemId: locked.menuItemId, name: locked.name, unit: locked.unit,
      confirmed: locked.confirmed, withBuffer: locked.withBuffer,
      contributed: round(quantity),
      netConfirmed: round(Math.max(0, locked.confirmed - quantity)),
      netWithBuffer: round(Math.max(0, locked.withBuffer - quantity)),
      zeroNet: Math.max(0, locked.confirmed - quantity) === 0 && Math.max(0, locked.withBuffer - quantity) === 0,
      unmatched: contributions.filter((entry) => quantityInUnit(entry, locked.unit) === null),
      sourceItem: item,
    };
  });
  const matchedIds = new Set(snapshot.items.map((item) => item.menuItemId));
  const unmatched = session.contributions.filter((entry) =>
    entry.mealId === mealId && entry.status !== "CANCELLED" && eligibleContributor(session, entry)
      && (!entry.menuItemId || !matchedIds.has(entry.menuItemId)
        || !snapshot.items.some((item) => item.menuItemId === entry.menuItemId && quantityInUnit(entry, item.unit) !== null)));
  return { mealId, rows, unmatched, empty: rows.length === 0, fullyCovered: rows.length > 0 && rows.every((row) => row.zeroNet) };
}

export function updateDietaryRestrictions(session, guestId, restrictions, now = new Date()) {
  const guest = session.guests.find((entry) => entry.id === guestId);
  if (!guest) throw new Error("Choose a demo Guest.");
  guest.dietaryRestrictions = [...new Set(restrictions.map((value) => value.trim()).filter(Boolean))];
  if (session.deadlineObserved && asDate(now) > asDate(session.event.rsvpDeadline)) {
    session.lastDietaryChangeAtByGuest[guestId] = asDate(now).toISOString();
  }
  return guest;
}
