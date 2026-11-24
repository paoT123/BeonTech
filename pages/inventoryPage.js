export class InventoryPage {
    constructor(page) {
        this.page = page;
        this.cartLink = page.locator('#shopping_cart_container a');
        this.addToCartButton = (productName) =>
            page
                .locator('.inventory_item')
                .filter({ hasText: productName })
                .getByRole('button', { name: 'Add to cart' });
    }

    async addProduct(productName) {
        await this.addToCartButton(productName).click();
    }

    async goToCart() {
        await this.cartLink.click();
    }
}
