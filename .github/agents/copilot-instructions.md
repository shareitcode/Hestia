# Hestia Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-12-22

## Active Technologies

- HTML Living Standard, CSS, and browser JavaScript (ES modules; modern Safari on iPhone X) + None; use browser APIs only (feat-food-meal-planning-iphone-poc)

## Project Structure

```text
poc/food-meal-planning-iphone-poc/
├── index.html
├── styles.css
├── src/
│   ├── app.mjs
│   ├── domain.mjs
│   └── seed.mjs
└── tests/
    └── domain.test.mjs
.github/workflows/food-meal-planning-pages.yml
```

## Commands

node --test poc/food-meal-planning-iphone-poc/tests/*.test.mjs

## Code Style

HTML Living Standard, mobile-first CSS, and browser-native JavaScript ES modules. No framework, package manager, or persistent browser storage.

## Recent Changes

- feat-food-meal-planning-iphone-poc: Added HTML Living Standard, CSS, and browser JavaScript (ES modules; modern Safari on iPhone X) + None; use browser APIs only

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
