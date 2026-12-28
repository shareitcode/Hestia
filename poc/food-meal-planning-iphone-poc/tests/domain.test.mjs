import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  AGE_TIERS, MEAL_TYPES, ageTier, cancelContribution, castVote, createMenuItem, deleteMeal, deleteMenuItem,
  dietarySummary, endDateForStartDate, evaluateDeadline, lateRsvpClosesAt, mealAttendance, overlappingMeals,
  portionQuantities, publishMenu, rsvpDeadlineForDate, saveContribution, shoppingList, sortedMeals,
  submitRsvp, updateEvent, updateMeal, updateMenuItem, validateEvent, validateMeal, validatePlannedQuantity, voteSummary,
} from "../src/domain.mjs";
import { createSeed } from "../src/seed.mjs";

const BASE = new Date("2026-03-01T10:00:00.000Z");
const seed = () => createSeed(new Date(BASE));
const meal = (session, id = session.meals[0].id) => session.meals.find((entry) => entry.id === id);
const deadline = (session) => new Date(session.event.rsvpDeadline);
const acceptedInput = (mealId, overrides = {}) => ({
  status: "ACCEPTED", ageYears: 34, mealAttendance: { [mealId]: "ATTENDING" },
  dietaryRestrictions: [], ...overrides,
});
const lock = (session, at = new Date(deadline(session).getTime() + 1)) => evaluateDeadline(session, at);

test("event end date moves by the inclusive existing period when selecting a new start", () => {
  assert.equal(endDateForStartDate({ startDate: "2027-01-01", endDate: "2027-01-03" }, "2027-02-15"), "2027-02-17");
  assert.equal(endDateForStartDate({ startDate: "2027-02-27", endDate: "2027-03-01" }, "2028-02-27"), "2028-02-29");
  assert.equal(endDateForStartDate({ startDate: "2027-12-31", endDate: "2027-12-31" }, "2028-01-01"), "2028-01-01");
  assert.throws(() => endDateForStartDate({ startDate: "bad", endDate: "bad" }, "2027-02-15"), /valid event dates/);
  assert.throws(() => endDateForStartDate({ startDate: "2027-02-30", endDate: "2027-03-03" }, "2027-04-01"), /valid event dates/);
  assert.throws(() => endDateForStartDate({ startDate: "2027-01-03", endDate: "2027-01-01" }, "2027-04-01"), /valid event dates/);
});

test("event date changes shift meal dates by calendar days without changing times or linked data", () => {
  const session = createSeed(new Date(2026, 2, 1, 10));
  const dates = session.meals.map((entry) => entry.scheduledAt);
  const votes = structuredClone(session.votes);
  const contributions = structuredClone(session.contributions);
  const attendance = structuredClone(session.guests.map((guest) => guest.mealAttendance));
  const newStart = "2026-04-20";
  const candidate = { ...session.event, startDate: newStart, endDate: "2026-04-22" };
  updateEvent(session, candidate);
  assert.deepEqual(session.meals.map((entry) => entry.scheduledAt.slice(0, 10)), ["2026-04-20", "2026-04-20", "2026-04-21"]);
  assert.deepEqual(session.meals.map((entry) => entry.scheduledAt.slice(10)), dates.map((date) => date.slice(10)));
  assert.deepEqual(session.votes, votes);
  assert.deepEqual(session.contributions, contributions);
  assert.deepEqual(session.guests.map((guest) => guest.mealAttendance), attendance);
  updateEvent(session, { ...session.event, startDate: "2026-03-11", endDate: "2026-03-13" });
  assert.deepEqual(session.meals.map((entry) => entry.scheduledAt), dates);
});

test("event date updates reject excluded meals atomically and cannot change after lock", () => {
  const session = createSeed(new Date(2026, 2, 1, 10));
  const before = structuredClone(session);
  assert.throws(() => updateEvent(session, { ...session.event, startDate: "2026-04-20", endDate: "2026-04-20" }), /exclude Cousinade dinner/);
  assert.deepEqual(session, before);
  lock(session);
  const locked = structuredClone(session);
  assert.throws(() => updateEvent(session, { ...session.event, startDate: "2026-04-20", endDate: "2026-04-22" }), /read-only/);
  assert.deepEqual(session, locked);
});

test("meal and menu edits preserve linked data and validate event dates", () => {
  const session = seed();
  const breakfast = meal(session);
  const original = { ...breakfast };
  assert.throws(() => updateMeal(session, breakfast.id, { ...breakfast, scheduledAt: "2030-01-01T10:00" }), /Meal date must/);
  assert.deepEqual(breakfast, original);
  updateMeal(session, breakfast.id, { ...breakfast, name: "Brunch together", type: "BRUNCH" });
  assert.equal(breakfast.name, "Brunch together");
  assert.ok(session.guests[0].mealAttendance[breakfast.id]);
  const item = session.menuItems.find((entry) => entry.id === "item-oats");
  const votes = session.votes.filter((vote) => vote.menuItemId === item.id).length;
  updateMenuItem(session, item.id, { ...item, name: "New oats", dietaryTags: "vegan, gluten-free", allergens: "oats" });
  assert.equal(item.name, "New oats");
  assert.deepEqual(item.dietaryTags, ["vegan", "gluten-free"]);
  assert.equal(session.votes.filter((vote) => vote.menuItemId === item.id).length, votes);
});

test("deletion removes linked votes and preserves or removes contributions appropriately", () => {
  const session = seed();
  deleteMenuItem(session, "item-roast");
  assert.ok(!session.votes.some((vote) => vote.menuItemId === "item-roast"));
  assert.equal(session.contributions.find((entry) => entry.id === "contribution-ava").menuItemId, "");
  deleteMeal(session, "meal-dinner");
  assert.ok(!session.meals.some((entry) => entry.id === "meal-dinner"));
  assert.ok(!session.menuItems.some((entry) => entry.mealId === "meal-dinner"));
  assert.ok(!session.contributions.some((entry) => entry.mealId === "meal-dinner"));
  assert.ok(session.guests.every((guest) => !("meal-dinner" in guest.mealAttendance)));
});

test("meal and item edits and deletes are blocked after lock", () => {
  const session = seed();
  const breakfast = meal(session);
  const item = session.menuItems[0];
  lock(session);
  for (const action of [
    () => updateMeal(session, breakfast.id, breakfast),
    () => deleteMeal(session, breakfast.id),
    () => updateMenuItem(session, item.id, item),
    () => deleteMenuItem(session, item.id),
  ]) assert.throws(action, /locked/);
  assert.ok(session.meals.includes(breakfast));
  assert.ok(session.menuItems.includes(item));
});

test("date-only RSVP deadline includes the whole local calendar day", () => {
  const end = rsvpDeadlineForDate("2026-03-08");
  assert.equal(end.getFullYear(), 2026);
  assert.equal(end.getMonth(), 2);
  assert.equal(end.getDate(), 8);
  assert.deepEqual([end.getHours(), end.getMinutes(), end.getSeconds(), end.getMilliseconds()], [23, 59, 59, 999]);
  assert.throws(() => rsvpDeadlineForDate("2026-02-30"), /valid RSVP deadline date/);
  assert.throws(() => rsvpDeadlineForDate(""), /valid RSVP deadline date/);
  const session = seed();
  const seeded = deadline(session);
  assert.equal(seeded.getFullYear(), BASE.getFullYear());
  assert.equal(seeded.getMonth(), BASE.getMonth());
  assert.equal(seeded.getDate(), BASE.getDate());
  assert.deepEqual([seeded.getHours(), seeded.getMinutes(), seeded.getSeconds(), seeded.getMilliseconds()], [23, 59, 59, 999]);
});

test("event validation rejects reversed dates, late deadline, and cutoff at or before RSVP deadline", () => {
  const session = seed();
  assert.equal(validateEvent(session.event).valid, true);
  assert.match(validateEvent({ ...session.event, endDate: "2020-01-01" }).errors.join(" "), /end date/);
  assert.match(validateEvent({ ...session.event, rsvpDeadline: `${session.event.startDate}T00:00:00` }).errors.join(" "), /before the event start/);
  assert.match(validateEvent({ ...session.event, lateRsvpWindowDays: 0 }).errors.join(" "), /1 to 30/);
  assert.match(validateEvent({ ...session.event, lateRsvpWindowDays: 31 }).errors.join(" "), /1 to 30/);
  const cutoff = lateRsvpClosesAt(session.event);
  assert.ok(cutoff > deadline(session));
  assert.match(validateEvent({ ...session.event, rsvpDeadline: cutoff.toISOString() }).errors.join(" "), /cutoff must be after/);
});

test("late RSVP cutoff is the inclusive end of the local start-date minus window", () => {
  const session = seed();
  const cutoff = lateRsvpClosesAt(session.event);
  const cutoffDate = new Date(`${session.event.startDate}T00:00:00`);
  cutoffDate.setDate(cutoffDate.getDate() - session.event.lateRsvpWindowDays);
  assert.equal(cutoff.getFullYear(), cutoffDate.getFullYear());
  assert.equal(cutoff.getMonth(), cutoffDate.getMonth());
  assert.equal(cutoff.getDate(), cutoffDate.getDate());
  assert.equal(cutoff.getHours(), 23);
  assert.equal(cutoff.getMinutes(), 59);
  assert.equal(cutoff.getMilliseconds(), 999);
});

test("response at exact RSVP deadline is on time and attending response requires known age", () => {
  const session = seed();
  const guest = session.guests.find((entry) => entry.status === "PENDING");
  assert.throws(() => submitRsvp(session, guest.id, acceptedInput(session.meals[0].id, { ageYears: null }), deadline(session)), /known age/);
  const accepted = submitRsvp(session, guest.id, acceptedInput(session.meals[0].id), deadline(session));
  assert.equal(accepted.status, "ACCEPTED");
  assert.equal(accepted.submittedAt, deadline(session).toISOString());
});

test("declining does not require age and existing submitted RSVP is frozen after deadline", () => {
  const session = seed();
  const guest = session.guests.find((entry) => entry.status === "PENDING");
  const declined = submitRsvp(session, guest.id, { status: "DECLINED", ageYears: "", mealAttendance: {} }, deadline(session));
  assert.equal(declined.status, "DECLINED");
  const original = { ...declined };
  assert.throws(() => submitRsvp(session, guest.id, acceptedInput(session.meals[0].id), new Date(deadline(session).getTime() + 1)), /read-only/);
  assert.equal(guest.status, original.status);
  assert.equal(guest.ageYears, original.ageYears);
});

test("only a first-time NO_RESPONSE can make an eligible LATE_RESPONSE through inclusive cutoff", () => {
  const session = seed();
  const guest = session.guests.find((entry) => entry.id === "guest-sam");
  const atCutoff = lateRsvpClosesAt(session.event);
  submitRsvp(session, guest.id, acceptedInput(session.meals[0].id), atCutoff);
  assert.equal(guest.status, "LATE_RESPONSE");
  assert.throws(() => submitRsvp(session, guest.id, acceptedInput(session.meals[0].id), atCutoff), /read-only|first-time/);

  const after = seed();
  const lateGuest = after.guests.find((entry) => entry.id === "guest-sam");
  assert.throws(() => submitRsvp(after, lateGuest.id, acceptedInput(after.meals[0].id),
    new Date(lateRsvpClosesAt(after.event).getTime() + 1)), /period has closed/);
});

test("a late answer may accept or decline; either is LATE_RESPONSE and declines do not attend meals", () => {
  const session = seed();
  const guest = session.guests.find((entry) => entry.id === "guest-sam");
  const afterDeadline = new Date(deadline(session).getTime() + 1);
  assert.throws(() => submitRsvp(session, guest.id, acceptedInput(session.meals[0].id, { ageYears: null }), afterDeadline), /known age/);
  submitRsvp(session, guest.id, { status: "DECLINED", ageYears: null, mealAttendance: {} }, afterDeadline);
  assert.equal(guest.status, "LATE_RESPONSE");
  assert.ok(session.guests.filter((entry) => ["ACCEPTED", "LATE_RESPONSE"].includes(entry.status)).includes(guest));
  assert.ok(session.meals.every((entry) => guest.mealAttendance[entry.id] === "NOT_ATTENDING"));
});

test("seed uses only pre-deadline statuses and deadline evaluation enables late responses", () => {
  const session = seed();
  assert.equal(session.guests.some((guest) => ["NO_RESPONSE", "LATE_RESPONSE"].includes(guest.status)), false);
  assert.equal(session.guests.filter((guest) => guest.status === "PENDING").length, 2);
  evaluateDeadline(session, new Date(deadline(session).getTime() + 1));
  assert.equal(session.guests.filter((guest) => guest.status === "NO_RESPONSE").length, 2);
});

test("meal dates are inclusive, MealType values are canonical, and overlaps remain allowed", () => {
  const session = seed();
  assert.deepEqual(MEAL_TYPES, ["BREAKFAST", "BRUNCH", "LUNCH", "SNACK", "DINNER", "LATE_NIGHT"]);
  const first = meal(session);
  assert.equal(validateMeal({ name: "Boundary", type: "SNACK", scheduledAt: `${session.event.startDate}T00:00` }, session.event).valid, true);
  assert.equal(validateMeal({ name: "Boundary", type: "LATE_NIGHT", scheduledAt: `${session.event.endDate}T23:59` }, session.event).valid, true);
  assert.equal(validateMeal({ name: "Outside", type: "LUNCH", scheduledAt: `${session.event.startDate.slice(0, 4)}-01-01T12:00` }, session.event).valid, false);
  assert.match(validateMeal({ name: "Invalid", type: "SUPPER", scheduledAt: first.scheduledAt }, session.event).errors.join(" "), /BREAKFAST.*LATE_NIGHT/);
  const sameTime = { ...first, id: "another-meal" };
  assert.equal(overlappingMeals(session.meals, sameTime), true);
  assert.deepEqual(sortedMeals([...session.meals].reverse()).map((entry) => entry.id), sortedMeals(session.meals).map((entry) => entry.id));
});

test("menu item stores category, quantity, dietary/allergen details and empty publish is rejected", () => {
  const session = seed();
  const target = meal(session);
  const item = createMenuItem(target, {
    name: "Herb salad", category: "Sides", plannedPerAdult: "1.5", unit: "kg",
    dietaryTags: "vegetarian, gluten-free", allergens: "sesame", description: "Fresh",
  }, "test-menu-item");
  assert.deepEqual(item.dietaryTags, ["vegetarian", "gluten-free"]);
  assert.deepEqual(item.allergens, ["sesame"]);
  assert.equal(item.plannedPerAdult, 1.5);
  assert.throws(() => publishMenu({ ...target, menuPublished: false }, []), /at least one menu item/);
  assert.equal(publishMenu({ ...target, menuPublished: false }, [item]).menuPublished, true);
  assert.throws(() => createMenuItem({ ...target, snapshot: {} }, { name: "X", category: "Mains", plannedPerAdult: 1 }), /locked/);
});

test("unit selections and whole pieces and portions are validated for menu items and contributions", () => {
  const session = seed();
  const item = { name: "Cake", category: "Desserts", plannedPerAdult: 1, unit: "" };
  assert.throws(() => createMenuItem(meal(session), item), /valid food unit/);
  assert.throws(() => createMenuItem(meal(session), { ...item, unit: "pieces", plannedPerAdult: 0.5 }), /whole numbers/);
  assert.throws(() => validatePlannedQuantity(0.5, "portions"), /whole numbers/);
  assert.equal(validatePlannedQuantity(0, "portions"), 0);
  assert.equal(validatePlannedQuantity(0.25, "kg"), 0.25);
  const input = { mealId: meal(session).id, itemName: "Cake", quantity: 2, unit: "pieces" };
  assert.throws(() => saveContribution(session, "guest-ava", { ...input, unit: "" }, BASE), /valid food unit/);
  assert.throws(() => saveContribution(session, "guest-ava", input, BASE), /portions per piece/);
  assert.throws(() => saveContribution(session, "guest-ava", { ...input, portionsPerPiece: 1.5 }, BASE), /portions per piece/);
  assert.throws(() => saveContribution(session, "guest-ava", { ...input, quantity: 1.5, portionsPerPiece: 8 }, BASE), /whole numbers/);
  assert.throws(() => saveContribution(session, "guest-ava", { ...input, unit: "portions", quantity: 1.5 }, BASE), /whole numbers/);
  const saved = saveContribution(session, "guest-ava", { ...input, portionsPerPiece: 8 }, BASE);
  assert.equal(saved.quantity * saved.portionsPerPiece, 16);
  const edited = saveContribution(session, "guest-ava", { ...input, id: saved.id, portionsPerPiece: 6 }, BASE);
  assert.equal(edited.quantity * edited.portionsPerPiece, 12);
  assert.equal(saveContribution(session, "guest-ava", { ...input, id: saved.id, unit: "kg", quantity: 0.25 }, BASE).portionsPerPiece, null);
});

test("shopping list converts linked weights and pieces to portions without changing snapshots", () => {
  const session = seed();
  const target = session.meals[2];
  const salad = session.menuItems.find((item) => item.id === "item-salad");
  salad.mealId = target.id;
  salad.unit = "g";
  session.contributions = [];
  const add = (input) => saveContribution(session, "guest-ava", { mealId: target.id, itemName: "Food", status: "CONFIRMED", ...input }, BASE);
  add({ menuItemId: "item-roast", quantity: 1, unit: "g" });
  add({ menuItemId: salad.id, quantity: 0.5, unit: "kg" });
  const cake = add({ menuItemId: "item-tart", quantity: 2, unit: "pieces", portionsPerPiece: 8 });
  add({ menuItemId: "item-tart", quantity: 1, unit: "kg" });
  add({ menuItemId: "item-roast", quantity: 1, unit: "litres" });
  lock(session);
  const snapshot = structuredClone(session.snapshots);
  const result = shoppingList(session, target.id);
  assert.equal(result.rows.find((row) => row.menuItemId === "item-roast").contributed, 0.001);
  assert.equal(result.rows.find((row) => row.menuItemId === "item-roast").netConfirmed, 3.749);
  assert.equal(result.rows.find((row) => row.menuItemId === salad.id).contributed, 500);
  assert.equal(result.rows.find((row) => row.menuItemId === "item-tart").contributed, 16);
  assert.ok(result.unmatched.some((entry) => entry.menuItemId === "item-tart" && entry.unit === "kg"));
  assert.ok(result.unmatched.some((entry) => entry.unit === "litres"));
  cancelContribution(session, "guest-ava", cake.id);
  assert.equal(shoppingList(session, target.id).rows.find((row) => row.menuItemId === "item-tart").contributed, 0);
  assert.deepEqual(session.snapshots, snapshot);
});

test("pieces use piece counts and portions cannot be converted back to pieces", () => {
  const session = seed();
  const item = session.menuItems[0];
  item.unit = "pieces";
  session.contributions = [];
  const base = { mealId: item.mealId, menuItemId: item.id, itemName: item.name };
  saveContribution(session, "guest-ava", { ...base, quantity: 2, unit: "pieces", portionsPerPiece: 8 }, BASE);
  saveContribution(session, "guest-ava", { ...base, quantity: 3, unit: "portions" }, BASE);
  lock(session);
  const result = shoppingList(session, item.mealId);
  assert.equal(result.rows.find((row) => row.menuItemId === item.id).contributed, 2);
  assert.ok(result.unmatched.some((entry) => entry.unit === "portions"));
});

test("only ACCEPTED Guests vote, can revise; late responses cannot vote; declined votes are excluded", () => {
  const session = seed();
  const accepted = session.guests.find((entry) => entry.id === "guest-ava");
  const item = session.menuItems[0];
  const choice = castVote(session, accepted.id, item.id, "DISLIKE", "More fruit", BASE);
  assert.equal(choice.choice, "DISLIKE");
  assert.equal(voteSummary(session, item.id).total, 2);
  castVote(session, accepted.id, item.id, "LIKE", "", BASE);
  assert.equal(session.votes.filter((vote) => vote.guestId === accepted.id && vote.menuItemId === item.id).length, 1);
  session.guests.find((entry) => entry.id === "guest-leo").status = "LATE_RESPONSE";
  assert.throws(() => castVote(session, "guest-leo", item.id, "LIKE", "", BASE), /Only ACCEPTED/);
  session.guests.find((entry) => entry.id === "guest-ava").status = "DECLINED";
  assert.equal(voteSummary(session, item.id).total, 1);
});

test("votes close after deadline even for accepted Guests", () => {
  const session = seed();
  const after = new Date(deadline(session).getTime() + 1);
  assert.throws(() => castVote(session, "guest-ava", session.menuItems[0].id, "LIKE", "", after), /closed/);
});

test("contribution permission is limited to accepted and late responses; own edits and cancellations work", () => {
  const session = seed();
  const input = { mealId: session.meals[0].id, menuItemId: session.menuItems[0].id, itemName: "Fruit bowls", quantity: 2, unit: "portions" };
  assert.throws(() => saveContribution(session, "guest-sam", input, BASE), /Only ACCEPTED or LATE_RESPONSE/);
  assert.throws(() => saveContribution(session, "guest-rene", input, BASE), /Only ACCEPTED or LATE_RESPONSE/);
  assert.throws(() => saveContribution(session, "guest-jules", input, BASE), /Only ACCEPTED or LATE_RESPONSE/);
  const created = saveContribution(session, "guest-ava", input, BASE);
  const edited = saveContribution(session, "guest-ava", { ...input, id: created.id, quantity: 3 }, BASE);
  assert.equal(edited.quantity, 3);
  assert.throws(() => saveContribution(session, "guest-noah", { ...input, id: created.id }, BASE), /only edit your own/);
  assert.equal(cancelContribution(session, "guest-ava", created.id).status, "CANCELLED");
  assert.throws(() => cancelContribution(session, "guest-noah", created.id), /only cancel your own/);
});

test("fixed age tiers are FREE 0%, CHILD 50%, ADULT 100%", () => {
  assert.deepEqual(AGE_TIERS.map(({ name, min, max, weight }) => [name, min, max, weight]), [
    ["FREE", 0, 5, 0], ["CHILD", 6, 11, 0.5], ["ADULT", 12, Infinity, 1],
  ]);
  assert.equal(ageTier(5).weight, 0);
  assert.equal(ageTier(6).weight, 0.5);
  assert.equal(ageTier(11).weight, 0.5);
  assert.equal(ageTier(12).weight, 1);
  assert.equal(ageTier(null), null);
});

test("meal-specific Confirmed and With-Buffer membership includes each NO_RESPONSE once", () => {
  const session = seed();
  lock(session);
  const breakfast = mealAttendance(session, session.meals[0].id);
  const lunch = mealAttendance(session, session.meals[1].id);
  assert.equal(breakfast.confirmed, 4);
  assert.equal(breakfast.withBuffer, 6);
  assert.equal(breakfast.noResponseBuffer, 2);
  assert.equal(lunch.confirmed, 3);
  assert.equal(lunch.withBuffer, 5);
  assert.equal(breakfast.confirmedGuests.some((guest) => guest.status === "DECLINED"), false);
});

test("portion quantities apply age weights and NO_RESPONSE adult buffer; unknown attendee age fails", () => {
  const session = seed();
  lock(session);
  const item = session.menuItems[0];
  const quantities = portionQuantities(session, item.mealId, item);
  assert.equal(quantities.confirmed, 2.5);
  assert.equal(quantities.withBuffer, 4.5);
  const attendee = session.guests.find((entry) => entry.id === "guest-ava");
  attendee.ageYears = null;
  assert.throws(() => portionQuantities(session, item.mealId, item), /Age is required/);
});

test("dietary summaries show both scenarios and menu coverage gaps", () => {
  const session = seed();
  const breakfast = session.meals[0];
  const summary = dietarySummary(session, breakfast.id, session.menuItems);
  assert.equal(summary.confirmed.vegetarian, 1);
  assert.equal(summary.withBuffer.vegetarian, 1);
  assert.ok(summary.gaps.includes("gluten-free"));
  const noGaps = dietarySummary(session, session.meals[1].id, session.menuItems);
  assert.deepEqual(noGaps.gaps, ["nut-free"]);
});

test("popularity is strictly greater than 60%, includes cast choices and handles zero votes", () => {
  const session = seed();
  const itemId = session.menuItems[0].id;
  session.guests.find((entry) => entry.id === "guest-leo").status = "ACCEPTED";
  session.guests.find((entry) => entry.id === "guest-sam").status = "ACCEPTED";
  session.votes = [
    { guestId: "guest-ava", menuItemId: itemId, choice: "LIKE" },
    { guestId: "guest-noah", menuItemId: itemId, choice: "LIKE" },
    { guestId: "guest-mia", menuItemId: itemId, choice: "LIKE" },
    { guestId: "guest-leo", menuItemId: itemId, choice: "DISLIKE" },
    { guestId: "guest-sam", menuItemId: itemId, choice: "DISLIKE" },
  ];
  assert.equal(voteSummary(session, itemId).popular, false);
  session.guests.find((entry) => entry.id === "guest-jules").status = "ACCEPTED";
  session.votes.push({ guestId: "guest-jules", menuItemId: itemId, choice: "LIKE" });
  assert.equal(voteSummary(session, itemId).popular, true); // 4/6 is greater than 60%.
  session.votes = [];
  assert.equal(voteSummary(session, itemId).popular, false);
  assert.equal(voteSummary(session, itemId).proportion, 0);
});

test("deadline does not lock at exact instant; after it PENDING becomes NO_RESPONSE before snapshot", () => {
  const session = seed();
  const exact = deadline(session);
  assert.equal(evaluateDeadline(session, exact), false);
  assert.equal(session.snapshots.length, 0);
  assert.equal(session.guests.find((entry) => entry.status === "PENDING").status, "PENDING");
  const after = new Date(exact.getTime() + 1);
  assert.equal(evaluateDeadline(session, after), true);
  assert.equal(session.guests.find((entry) => entry.id === "guest-jules").status, "NO_RESPONSE");
  assert.equal(session.snapshots.length, session.meals.filter((entry) => !entry.cancelled).length);
});

test("one snapshot per non-cancelled meal records logical deadline and actual observation time", () => {
  const session = seed();
  session.meals[1].cancelled = true;
  const observedAt = new Date(deadline(session).getTime() + 5000);
  lock(session, observedAt);
  assert.equal(session.snapshots.length, 2);
  const snapshot = session.snapshots[0];
  assert.equal(snapshot.lockedAt, deadline(session).toISOString());
  assert.equal(snapshot.observedAt, observedAt.toISOString());
  assert.equal(new Set(session.snapshots.map((entry) => entry.mealId)).size, 2);
});

test("snapshot remains immutable after later response, quantity, vote, contribution, dietary change, and clock rollback", () => {
  const session = seed();
  lock(session);
  const saved = structuredClone(session.snapshots);
  const item = session.menuItems[0];
  item.plannedPerAdult = 999;
  session.votes.push({ guestId: "guest-ava", menuItemId: item.id, choice: "LIKE" });
  saveContribution(session, "guest-ava", { mealId: item.mealId, menuItemId: item.id, itemName: item.name, quantity: 4, unit: item.unit }, new Date());
  const noResponse = session.guests.find((entry) => entry.status === "NO_RESPONSE");
  submitRsvp(session, noResponse.id, acceptedInput(session.meals[0].id), new Date(deadline(session).getTime() + 1));
  session.guests.find((entry) => entry.id === "guest-ava").dietaryRestrictions = ["dairy-free"];
  assert.equal(evaluateDeadline(session, new Date(deadline(session).getTime() - 1000)), false);
  assert.deepEqual(session.snapshots, saved);
});

test("shopping list is unavailable before lock and nets compatible tentative/confirmed contributions from snapshots", () => {
  const session = seed();
  const target = session.meals[2];
  assert.throws(() => shoppingList(session, target.id), /after the RSVP deadline lock/);
  lock(session);
  const list = shoppingList(session, target.id);
  const roast = list.rows.find((row) => row.menuItemId === "item-roast");
  assert.equal(roast.confirmed, 3.75);
  assert.equal(roast.withBuffer, 6.75);
  assert.equal(roast.contributed, 1);
  assert.equal(roast.netConfirmed, 2.75);
  assert.equal(roast.netWithBuffer, 5.75);
  saveContribution(session, "guest-leo", {
    mealId: target.id, menuItemId: "item-roast", itemName: "Roast vegetables", quantity: 2, unit: "kg", status: "CONFIRMED",
  }, BASE);
  assert.equal(shoppingList(session, target.id).rows.find((row) => row.menuItemId === "item-roast").contributed, 3);
  assert.equal(session.snapshots.find((snapshot) => snapshot.mealId === target.id).items.find((row) => row.menuItemId === "item-roast").confirmed, 3.75);
  assert.equal(lock(session), false);
});

test("cancelled, ineligible, unmatched, and incompatible contributions do not silently reduce list", () => {
  const session = seed();
  const target = session.meals[2];
  lock(session);
  session.contributions.push(
    { id: "incompatible", guestId: "guest-ava", mealId: target.id, menuItemId: "item-roast", itemName: "Roast vegetables", quantity: 2, unit: "portions", status: "CONFIRMED" },
    { id: "unmatched", guestId: "guest-leo", mealId: target.id, menuItemId: null, itemName: "Bread", quantity: 2, unit: "pieces", portionsPerPiece: 8, status: "TENTATIVE" },
    { id: "cancelled", guestId: "guest-ava", mealId: target.id, menuItemId: "item-roast", itemName: "Roast vegetables", quantity: 50, unit: "kg", status: "CANCELLED" },
  );
  const result = shoppingList(session, target.id);
  const roast = result.rows.find((row) => row.menuItemId === "item-roast");
  assert.equal(roast.contributed, 1);
  assert.equal(roast.unmatched.length, 1);
  assert.ok(result.unmatched.some((entry) => entry.id === "unmatched"));
  session.guests.find((entry) => entry.id === "guest-ava").status = "DECLINED";
  assert.equal(shoppingList(session, target.id).rows.find((row) => row.menuItemId === "item-roast").contributed, 0);
});

test("zero-net items and empty meal lists stay visible in derived output", () => {
  const session = seed();
  const target = session.meals[2];
  const emptyMeal = { id: "empty-meal", name: "Open tea", type: "SNACK", scheduledAt: target.scheduledAt, cancelled: false, menuPublished: false };
  session.meals.push(emptyMeal);
  lock(session);
  const item = session.menuItems.find((entry) => entry.id === "item-roast");
  const frozen = session.snapshots.find((entry) => entry.mealId === target.id).items.find((entry) => entry.menuItemId === item.id);
  session.contributions.push({
    id: "cover", guestId: "guest-ava", mealId: target.id, menuItemId: item.id,
    itemName: item.name, quantity: frozen.withBuffer + 2, unit: item.unit, status: "CONFIRMED",
  });
  const list = shoppingList(session, target.id);
  const row = list.rows.find((entry) => entry.menuItemId === item.id);
  assert.equal(row.netConfirmed, 0);
  assert.equal(row.netWithBuffer, 0);
  assert.equal(row.zeroNet, true);
  assert.equal(shoppingList(session, emptyMeal.id).empty, true);
});

test("fixed seed, static app, and UI controls have no browser persistence or manual lock action", () => {
  const appDir = fileURLToPath(new URL("..", import.meta.url));
  const files = ["index.html", "styles.css", "src/app.mjs", "src/domain.mjs", "src/seed.mjs"]
    .map((path) => readFileSync(`${appDir}/${path}`, "utf8"));
  const source = files.join("\n");
  assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage|indexedDB|document\.cookie)\b/);
  assert.doesNotMatch(source, /workflow_dispatch|Lock now|Unlock/);
  assert.deepEqual(AGE_TIERS.map(({ name, min, max, weight }) => [name, min, max, weight]), [
    ["FREE", 0, 5, 0], ["CHILD", 6, 11, 0.5], ["ADULT", 12, Infinity, 1],
  ]);
  assert.match(source, /Works \/ Not yet supported/);
  assert.match(source, /aria-live/);
});

