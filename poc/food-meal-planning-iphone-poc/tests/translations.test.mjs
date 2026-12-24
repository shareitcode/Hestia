import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { translateError } from "../src/error-translations.mjs";

test("domain errors are translated in French and remain unchanged in English", () => {
  const message = "Enter an event name. Enter an event location.";
  assert.equal(translateError(message, "fr"), "Saisissez un nom d'événement. Saisissez un lieu pour l'événement.");
  assert.equal(translateError(message, "en"), message);
});

test("dynamic validation messages retain meal names and dates", () => {
  const message = "Changing the event dates would exclude Déjeuner Martin. Meal date must be between 2026-03-01 and 2026-03-02, inclusive.";
  const translated = translateError(message, "fr");
  assert.match(translated, /Déjeuner Martin/);
  assert.match(translated, /2026-03-01.*2026-03-02/);
  assert.match(translated, /La modification des dates exclurait/);
});

test("all static domain validation errors have a French translation", () => {
  const source = readFileSync(new URL("../src/domain.mjs", import.meta.url), "utf8");
  const errors = [...source.matchAll(/(?:throw new Error|errors\.push)\("([^"]+)"\)/g)].map((match) => match[1]);
  assert.ok(errors.length > 0);
  for (const error of errors) assert.notEqual(translateError(error, "fr"), error, error);
});
