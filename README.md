# QA Automation & Manual Testing Challenge – SauceDemo & Restful-Booker

This repository contains automated end-to-end (UI) and API tests built with **Playwright (JavaScript)**, alongside an exploratory manual QA bug report.

---

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Test Execution Commands](#test-execution-commands)
4. [Framework Architecture](#framework-architecture)
5. [Manual QA Bug Report (Simulated Jira Ticket)](#manual-qa-bug-report-simulated-jira-ticket)

---

## Prerequisites

Before running the test suite, ensure you have the following installed on your machine:
* **Node.js** (v18 or higher recommended)
* **npm** (comes bundled with Node.js)
* **Git**

---

## Installation

1. Clone the repository to your local machine:
   ```bash
   git clone <your-repository-url>
   cd <your-project-folder>
   ```

2. Install the project dependencies:
   ```bash
   npm install
   ```

3. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

---

## Test Execution Commands

### UI vs. API Tests
* **Run all tests (UI + API):**
  ```bash
  npx playwright test
  ```
* **Run only UI E2E tests (SauceDemo):**
  ```bash
  npx playwright test -g "Buying products"
  ```
* **Run only API tests (Restful-Booker):**
  ```bash
  npx playwright test -g "testing api"
  ```

### Headless vs. UI (Headed) Mode
* **Run in Headless mode (default):**
  ```bash
  npx playwright test
  ```
* **Run in Headed mode (visible browser):**
  ```bash
  npx playwright test --headed
  ```
* **Run with Playwright UI Mode (interactive time-travel debugging):**
  ```bash
  npx playwright test --ui
  ```
* **View the HTML Test Report:**
  ```bash
  npx playwright show-report
  ```

---

## Framework Architecture

This project follows a modular architecture designed for maintainability, readability, and clear separation of concerns:

* **`pages/` (Page Object Model - POM):** Encapsulates page-specific locators and user interactions for the UI tests (`LoginPage.js`, `InventoryPage.js`, `CheckoutPage.js`). By keeping selectors inside Page Objects, any future DOM changes only require updates in a single place rather than across test files.
* **User-Facing Locator Strategy:** Prioritizes resilient Playwright locators (`getByRole`, `getByPlaceholder`, `getByText`) combined with dynamic filtering (`.filter({ hasText })`) to interact with elements the same way an end user does.
* **`tests/`:** Houses all test specifications (`*.spec.js`) in a unified directory:
  * **UI E2E Spec:** Orchestrates the Page Objects and executes explicit assertions (`expect`) to validate URL transitions, cart states, and order completion without relying on hardcoded waits.
  * **API Spec:** Uses Playwright's built-in `request` fixture to validate full CRUD operations (`POST`, `GET`, `PUT`, `DELETE`) and token-based authentication against Restful-Booker.
* **`playwright.config.js`:** Centralizes test runner settings, timeouts, browser projects, and reporting options.

---

## 🐛 Manual QA Bug Report (Simulated Jira Ticket)

### **Ticket ID:** `BUG-101`
### **Title:** `[Checkout] Last Name input field overwrites First Name input and prevents checkout completion for problem_user`

* **Status:** Open
* **Environment:** Production (`https://saucedemo.com`)
* **Browser / OS:** Chromium / Windows 11
* **Test User:** `problem_user`
* **Severity:** **High / Critical** (Blocks core checkout flow; user cannot complete a purchase)

### **Description**
When logged in as `problem_user`, attempting to fill out the customer information form during Step One of the checkout process fails. Typing into the **Last Name** input field does not populate the Last Name field; instead, it overwrites the value inside the **First Name** field. Because the Last Name field remains empty, clicking **Continue** triggers a validation error (`Error: Last Name is required`), completely blocking the user from finishing an order.

### **Steps to Reproduce**
1. Navigate to `https://saucedemo.com`.
2. Log in using valid credentials for `problem_user` (Password: `secret_sauce`).
3. Click **Add to cart** on any product (e.g., *Sauce Labs Backpack*).
4. Click the shopping cart icon in the top-right corner to navigate to `/cart.html`.
5. Click the **Checkout** button to navigate to `/checkout-step-one.html`.
6. Enter `"Juan"` into the **First Name** field.
7. Click on the **Last Name** field and type `"Perez"`.
8. Enter `"055460"` into the **Zip/Postal Code** field.
9. Click the **Continue** button.

### **Expected Result**
* Each input field retains its respective value (`First Name: Juan`, `Last Name: Perez`, `Zip/Postal Code: 055460`).
* Clicking **Continue** advances the user to **Checkout: Overview** (`/checkout-step-two.html`).

### **Actual Result**
* Typing `"Perez"` into the **Last Name** field replaces `"Juan"` inside the **First Name** field, leaving **Last Name** blank.
* Clicking **Continue** blocks navigation and displays the error banner: `Error: Last Name is required`.

here I will add some evidence of not working like a screenshot or a video