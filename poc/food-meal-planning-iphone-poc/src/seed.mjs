import { AGE_TIERS, rsvpDeadlineForDate } from "./domain.mjs";

const localIso = (date) => {
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const dayString = (date) => localIso(date).slice(0, 10);

export function createSeed(now = new Date()) {
  const today = new Date(now);
  today.setSeconds(0, 0);
  const deadline = rsvpDeadlineForDate(dayString(today));
  const start = new Date(today);
  start.setDate(start.getDate() + 10);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  const dateAt = (dayOffset, hour) => {
    const date = new Date(start);
    date.setDate(date.getDate() + dayOffset);
    date.setHours(hour, 0, 0, 0);
    return localIso(date);
  };
  const meals = [
    { id: "meal-breakfast", name: "Garden breakfast", type: "BREAKFAST", scheduledAt: dateAt(0, 8), location: "Main house", cancelled: false, menuPublished: true, menuLocked: false },
    { id: "meal-lunch", name: "Welcome lunch", type: "LUNCH", scheduledAt: dateAt(0, 12), location: "Garden", cancelled: false, menuPublished: true, menuLocked: false },
    { id: "meal-dinner", name: "Cousinade dinner", type: "DINNER", scheduledAt: dateAt(1, 19), location: "Barn", cancelled: false, menuPublished: true, menuLocked: false },
  ];
  const guests = [
    { id: "guest-ava", displayName: "Ava Martin", ageYears: 38, status: "ACCEPTED", submittedAt: new Date(now.getTime() - 3600000).toISOString(), lateResponseEligible: false, mealAttendance: Object.fromEntries(meals.map((m) => [m.id, "ATTENDING"])), dietaryRestrictions: ["vegetarian"] },
    { id: "guest-noah", displayName: "Noah Martin", ageYears: 9, status: "ACCEPTED", submittedAt: new Date(now.getTime() - 2400000).toISOString(), lateResponseEligible: false, mealAttendance: Object.fromEntries(meals.map((m) => [m.id, "ATTENDING"])), dietaryRestrictions: ["gluten-free"] },
    { id: "guest-mia", displayName: "Mia Martin", ageYears: 4, status: "ACCEPTED", submittedAt: new Date(now.getTime() - 1800000).toISOString(), lateResponseEligible: false, mealAttendance: { [meals[0].id]: "ATTENDING", [meals[1].id]: "NOT_ATTENDING", [meals[2].id]: "ATTENDING" }, dietaryRestrictions: [] },
    { id: "guest-leo", displayName: "Leo Martin", ageYears: 31, status: "ACCEPTED", submittedAt: new Date(now.getTime() - 1200000).toISOString(), lateResponseEligible: false, mealAttendance: Object.fromEntries(meals.map((m) => [m.id, "ATTENDING"])), dietaryRestrictions: ["nut-free"] },
    { id: "guest-sam", displayName: "Sam Martin", ageYears: null, status: "PENDING", submittedAt: null, lateResponseEligible: false, mealAttendance: {}, dietaryRestrictions: [] },
    { id: "guest-jules", displayName: "Jules Martin", ageYears: null, status: "PENDING", submittedAt: null, lateResponseEligible: false, mealAttendance: {}, dietaryRestrictions: [] },
    { id: "guest-rene", displayName: "René Martin", ageYears: null, status: "DECLINED", submittedAt: new Date(now.getTime() - 900000).toISOString(), lateResponseEligible: false, mealAttendance: {}, dietaryRestrictions: [] },
  ];
  const menuItems = [
    { id: "item-oats", mealId: meals[0].id, name: "Fruit & oat bowls", category: "Mains", description: "Seasonal fruit with oats", plannedPerAdult: 1, unit: "portions", dietaryTags: ["vegetarian"], allergens: ["oats"] },
    { id: "item-coffee", mealId: meals[0].id, name: "Coffee", category: "Drinks", description: "Freshly brewed", plannedPerAdult: 1, unit: "litres", dietaryTags: [], allergens: [] },
    { id: "item-salad", mealId: meals[1].id, name: "Garden salad", category: "Sides", description: "Herbs and greens", plannedPerAdult: 1, unit: "portions", dietaryTags: ["vegetarian", "gluten-free"], allergens: [] },
    { id: "item-roast", mealId: meals[2].id, name: "Roast vegetables", category: "Mains", description: "Root vegetables and herbs", plannedPerAdult: 1.5, unit: "kg", dietaryTags: ["vegetarian", "gluten-free", "nut-free"], allergens: [] },
    { id: "item-tart", mealId: meals[2].id, name: "Apple tart", category: "Desserts", description: "Baked on site", plannedPerAdult: 1, unit: "portions", dietaryTags: ["vegetarian"], allergens: ["wheat", "dairy"] },
  ];
  return {
    event: {
      id: "demo-event", name: "Martin family Cousinade", startDate: dayString(start), endDate: dayString(end),
      location: "Maple Grove", rsvpDeadline: deadline.toISOString(), lateRsvpWindowDays: 7,
      ageTiers: AGE_TIERS.map(({ name, min, max, weight }) => ({ name, min, max, weight })),
    },
    guests, meals, menuItems, votes: [
      { guestId: "guest-ava", menuItemId: "item-oats", choice: "LIKE", suggestion: "", updatedAt: new Date(now).toISOString() },
      { guestId: "guest-noah", menuItemId: "item-oats", choice: "LIKE", suggestion: "", updatedAt: new Date(now).toISOString() },
      { guestId: "guest-rene", menuItemId: "item-oats", choice: "LIKE", suggestion: "Pancakes", updatedAt: new Date(now).toISOString() },
      { guestId: "guest-ava", menuItemId: "item-roast", choice: "NONE_OF_THESE", suggestion: "Add lentils", updatedAt: new Date(now).toISOString() },
    ],
    contributions: [
      { id: "contribution-ava", guestId: "guest-ava", mealId: meals[2].id, menuItemId: "item-roast", itemName: "Roast vegetables", quantity: 1, unit: "kg", status: "TENTATIVE" },
      { id: "contribution-leo", guestId: "guest-leo", mealId: meals[2].id, menuItemId: "item-tart", itemName: "Apple tart", quantity: 1, unit: "pieces", portionsPerPiece: 8, status: "CONFIRMED" },
      { id: "contribution-noah", guestId: "guest-noah", mealId: meals[1].id, menuItemId: "item-salad", itemName: "Garden salad", quantity: 2, unit: "portions", status: "CANCELLED" },
    ],
    snapshots: [], deadlineObserved: false, activeRole: "Organizer", activeGuestId: "guest-ava", lastDietaryChangeAtByGuest: {},
  };
}
