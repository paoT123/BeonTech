import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { InventoryPage } from '../pages/inventoryPage';
import { CheckoutPage } from '../pages/checkoutPage';

test('Buying products', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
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
  await expect(checkoutPage.cartItems).toHaveCount(2);

  const firstItem = checkoutPage.itemByName('Sauce Labs Backpack');
  await expect(firstItem).toBeVisible();
  await expect(firstItem.locator('.cart_quantity')).toHaveText('1');

  const secondItem = checkoutPage.itemByName('Sauce Labs Bike Light');
  await expect(secondItem).toBeVisible();
  await expect(secondItem.locator('.cart_quantity')).toHaveText('1');

  await checkoutPage.proceedToCheckout();
  await expect(page).toHaveURL(/.*checkout-step-one\.html/);

  // Checkout Flow
  await checkoutPage.fillCustomerInfo('Juan', 'Perez', '055460');
  await expect(page).toHaveURL(/.*checkout-step-two\.html/);

  // Final Verification
  await checkoutPage.finishOrder();
  await expect(page).toHaveURL(/.*checkout-complete\.html/);
  await expect(checkoutPage.completeHeader).toBeVisible();
});