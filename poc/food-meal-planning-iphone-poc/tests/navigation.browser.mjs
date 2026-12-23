const frame = document.querySelector("#app-frame");
const result = document.querySelector("#result");
const ready = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

try {
  await ready;
  const win = frame.contentWindow;
  const doc = frame.contentDocument;
  const page = () => doc.querySelector("#page-title").textContent;
  const navigate = (name) => doc.querySelector(`[data-page="${name}"]`).click();
  const change = (selector, value) => {
    const element = doc.querySelector(selector);
    element.value = value;
    element.dispatchEvent(new win.Event("change", { bubbles: true }));
  };
  assert(page() === "Event setup", "Organizer should start at event setup");
  doc.querySelector("#event-name").value = "Saved test event";
  doc.querySelector("#event-form").requestSubmit();
  navigate("meals");
  assert(doc.querySelectorAll(".meal-link").length === 3, "Organizer should see a meal list");
  doc.querySelector(".meal-link").click();
  assert(doc.querySelectorAll(".meal-card").length === 1, "Only one meal detail should be shown");
  doc.querySelector(".item-form [name=name]").value = "Unsaved menu item";
  doc.querySelector(".quantity-form [name=plannedPerAdult]").value = "2";
  doc.querySelector(".quantity-form").requestSubmit();
  assert(doc.querySelector(".item-form [name=name]").value === "Unsaved menu item", "Saving one form should preserve another form's draft");
  win.confirm = () => true;
  navigate("attendance");
  assert(doc.querySelector(".scenario-grid")?.children.length === 2, "Both planning scenarios should be shown");
  navigate("event");
  assert(doc.querySelector("#event-name").value === "Saved test event", "Saved session data should persist");
  doc.querySelector("#event-name").value = "Unsaved event";
  let confirmations = 0;
  win.confirm = () => { confirmations += 1; return false; };
  navigate("meals");
  assert(page() === "Event setup" && doc.querySelector("#event-name").value === "Unsaved event", "Cancelling should preserve the draft and page");
  win.confirm = () => { confirmations += 1; return true; };
  change("#role-select", "Guest");
  assert(confirmations === 2 && page() === "RSVP", "Confirming should discard the draft and switch roles");
  doc.querySelector("#rsvp-form").requestSubmit();
  navigate("dietary");
  assert(doc.querySelector("#dietary-edit").value === "vegetarian", "Saving RSVP should preserve dietary details");
  navigate("menus");
  assert(doc.querySelectorAll(".meal-link").length === 3, "Guest should see published meal list");
  doc.querySelector(".meal-link").click();
  assert(doc.querySelectorAll(".meal-card").length === 1, "Guest should see one meal menu at a time");
  navigate("dietary");
  doc.querySelector("#dietary-edit").value = "Unsaved dietary detail";
  win.confirm = () => false;
  change("#active-guest", "guest-noah");
  assert(doc.querySelector("#active-guest").value === "guest-ava", "Cancelling Guest switch should restore selection");
  assert(doc.querySelector("#dietary-edit").value === "Unsaved dietary detail", "Cancelling Guest switch should keep draft");
  win.history.back();
  await new Promise((resolve) => setTimeout(resolve, 300));
  assert(page() === "Dietary" && doc.querySelector("#dietary-edit").value === "Unsaved dietary detail", "Cancelling browser Back should preserve the page and draft");
  const RealDate = win.Date;
  win.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [RealDate.now() + 86400000])); }
    static now() { return RealDate.now() + 86400000; }
  };
  win.dispatchEvent(new win.Event("focus"));
  assert(doc.querySelector("#dietary-edit").value === "Unsaved dietary detail", "Automatic lock should preserve unrelated drafts");
  assert(doc.querySelector("#status").textContent.includes("snapshots were created"), "Automatic lock should not wait for confirmation");
  win.confirm = () => true;
  change("#role-select", "Organizer");
  navigate("shopping");
  assert(doc.querySelectorAll(".meal-link").length === 3, "Locked shopping lists should be accessible");
  doc.querySelector(".meal-link").click();
  assert(doc.querySelector("#shopping-title"), "Shopping list detail should open");
  let copied = "";
  let printed = false;
  Object.defineProperty(win.navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { copied = text; } } });
  win.print = () => { printed = true; };
  doc.querySelector('[data-action="copy"]').click();
  await Promise.resolve();
  doc.querySelector('[data-action="print"]').click();
  assert(copied.includes("Confirmed") && printed, "Shopping list copy and print should work");
  assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, "Pages should fit the viewport");
  result.textContent = "PASS";
  result.dataset.status = "passed";
} catch (error) {
  result.textContent = `FAIL: ${error.message}`;
  result.dataset.status = "failed";
  throw error;
}
