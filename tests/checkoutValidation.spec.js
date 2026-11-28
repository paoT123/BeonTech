import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { InventoryPage } from '../pages/inventoryPage';
import { CheckoutPage } from '../pages/checkoutPage';

test('Checkout: required fields show validation error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const checkoutPage = new CheckoutPage(page);

    await page.goto('https://saucedemo.com');

    await loginPage.userNameField.fill('standard_user');
    await loginPage.passwordField.fill('secret_sauce');
    await loginPage.loginButton.click();
    await expect(loginPage.dashboardTitle).toBeVisible();

    await inventoryPage.addProduct('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/.*cart\.html/);

    await checkoutPage.proceedToCheckout();
    await expect(page).toHaveURL(/.*checkout-step-one\.html/);

    await expect(checkoutPage.firstNameInput).toHaveValue('');
    await expect(checkoutPage.lastNameInput).toHaveValue('');
    await expect(checkoutPage.postalCodeInput).toHaveValue('');

    await checkoutPage.continueButton.click();

    await expect(checkoutPage.validationError).toHaveText('Error: First Name is required');
    await expect(page).toHaveURL(/.*checkout-step-one\.html/);
});
