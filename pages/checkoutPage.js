export class CheckoutPage {
  constructor(page) {
    this.page = page;


    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });

    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.postalCodeInput = page.getByPlaceholder('Zip/Postal Code');
    this.continueButton = page.getByRole('button', { name: 'Continue' });

    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.completeHeader = page.getByRole('heading', { name: 'Thank you for your order!' });
  }

  itemByName(productName) {
    return this.cartItems.filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
  }

  async fillCustomerInfo(firstName, lastName, postalCode) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }

  async finishOrder() {
    await this.finishButton.click();
  }
}
