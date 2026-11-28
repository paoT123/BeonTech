import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { InventoryPage } from '../pages/inventoryPage';
import { CartPage } from '../pages/cartPage';
import { CheckoutPage } from '../pages/checkoutPage';

test('Login: locked-out user cannot access Products', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await page.goto('https://saucedemo.com');

  await loginPage.userNameField.fill('locked_out_user');
  await loginPage.passwordField.fill('secret_sauce');
  await loginPage.loginButton.click();

  await expect(page).toHaveURL(/saucedemo\.com\/?$/);
  await expect(loginPage.errorMessage).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  await expect(loginPage.dashboardTitle).not.toBeVisible();
});

test('Buying products', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  await page.goto('https://saucedemo.com');

  // Login
  await loginPage.userNameField.fill('standard_user');
  await loginPage.passwordField.fill('secret_sauce');
  await loginPage.loginButton.click();
  await expect(loginPage.dashboardTitle).toBeVisible();

  // Add products
  await inventoryPage.addProduct('Sauce Labs Backpack');
  await inventoryPage.addProduct('Sauce Labs Bike Light');
  await expect(inventoryPage.cartLink).toHaveText('2');
  await inventoryPage.goToCart();
  await expect(page).toHaveURL(/.*cart\.html/);

  // Cart Verification
  await expect(cartPage.cartItems).toHaveCount(2);

  const firstItem = cartPage.itemByName('Sauce Labs Backpack');
  await expect(firstItem).toBeVisible();
  await expect(firstItem.locator('.cart_quantity')).toHaveText('1');

  const secondItem = cartPage.itemByName('Sauce Labs Bike Light');
  await expect(secondItem).toBeVisible();
  await expect(secondItem.locator('.cart_quantity')).toHaveText('1');

  await checkoutPage.proceedToCheckout();
  await expect(page).toHaveURL(/.*checkout-step-one\.html/);

  // Checkout Flow
  await checkoutPage.fillCustomerInfo('Juan', 'Perez', '055460');
  await expect(page).toHaveURL(/.*checkout-step-two\.html/);

  // Checkout Overview Verification
  const expectedProducts = [
    { name: 'Sauce Labs Backpack', quantity: '1', price: '$29.99' },
    { name: 'Sauce Labs Bike Light', quantity: '1', price: '$9.99' },
  ];

  await expect(checkoutPage.overviewItems).toHaveCount(expectedProducts.length);

  for (const expectedProduct of expectedProducts) {
    const overviewItem = checkoutPage.overviewItemByName(expectedProduct.name);
    await expect(overviewItem).toBeVisible();
    await expect(overviewItem.locator('.cart_quantity')).toHaveText(expectedProduct.quantity);
    await expect(overviewItem.locator('.inventory_item_price')).toHaveText(expectedProduct.price);
  }

  await expect(checkoutPage.subtotalLabel).toHaveText('Item total: $39.98');
  await expect(checkoutPage.taxLabel).toHaveText('Tax: $3.20');
  await expect(checkoutPage.totalLabel).toHaveText('Total: $43.18');

  const subtotalText = await checkoutPage.subtotalLabel.textContent();
  const taxText = await checkoutPage.taxLabel.textContent();
  const totalText = await checkoutPage.totalLabel.textContent();
  const toCents = (text) => Number(text.match(/\d+\.\d{2}/)?.[0].replace('.', ''));

  const subtotalCents = toCents(subtotalText);
  const taxCents = toCents(taxText);
  const totalCents = toCents(totalText);
  expect(subtotalCents + taxCents).toBe(totalCents);

  // Final Verification
  await checkoutPage.finishOrder();
  await expect(page).toHaveURL(/.*checkout-complete\.html/);
  await expect(checkoutPage.completeHeader).toBeVisible();
});

test('Checkout: problem_user retains customer details and reaches the overview', async ({ page }) => {
  test.fail(true, 'BUG-101: problem_user Last Name entry overwrites First Name');

  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  await page.goto('https://saucedemo.com');

  await loginPage.userNameField.fill('problem_user');
  await loginPage.passwordField.fill('secret_sauce');
  await loginPage.loginButton.click();
  await expect(loginPage.dashboardTitle).toBeVisible();

  await inventoryPage.addProduct('Sauce Labs Backpack');
  await inventoryPage.goToCart();
  await expect(page).toHaveURL(/.*cart\.html/);
  await expect(cartPage.cartItems).toHaveCount(1);

  await checkoutPage.proceedToCheckout();
  await expect(page).toHaveURL(/.*checkout-step-one\.html/);

  await checkoutPage.firstNameInput.fill('Juan');
  await checkoutPage.lastNameInput.fill('Perez');
  await checkoutPage.postalCodeInput.fill('055460');

  await expect(checkoutPage.firstNameInput).toHaveValue('Juan');
  await expect(checkoutPage.lastNameInput).toHaveValue('Perez');
  await expect(checkoutPage.postalCodeInput).toHaveValue('055460');

  await checkoutPage.continueButton.click();
  await expect(page).toHaveURL(/.*checkout-step-two\.html/);
  await expect(checkoutPage.overviewItems).toHaveCount(1);
  await expect(checkoutPage.overviewItemByName('Sauce Labs Backpack')).toBeVisible();
});

test('Cart: removing a product updates cart contents and badge', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await page.goto('https://saucedemo.com');

  await loginPage.userNameField.fill('standard_user');
  await loginPage.passwordField.fill('secret_sauce');
  await loginPage.loginButton.click();
  await expect(loginPage.dashboardTitle).toBeVisible();

  await inventoryPage.addProduct('Sauce Labs Backpack');
  await inventoryPage.addProduct('Sauce Labs Bike Light');
  await expect(inventoryPage.cartLink).toHaveText('2');
  await inventoryPage.goToCart();
  await expect(page).toHaveURL(/.*cart\.html/);
  await expect(cartPage.cartItems).toHaveCount(2);

  await cartPage.removeProduct('Sauce Labs Backpack');

  await expect(cartPage.itemByName('Sauce Labs Backpack')).toHaveCount(0);
  await expect(cartPage.itemByName('Sauce Labs Bike Light')).toBeVisible();
  await expect(cartPage.cartItems).toHaveCount(1);
  await expect(inventoryPage.cartLink).toHaveText('1');
});