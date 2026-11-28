export class CartPage {
  constructor(page) {
    this.page = page;
    this.cartItems = page.locator('.cart_item');
  }

  itemByName(productName) {
    return this.cartItems.filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  async removeProduct(productName) {
    await this.itemByName(productName).getByRole('button', { name: 'Remove' }).click();
  }
}
