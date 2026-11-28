
export class LoginPage {
    constructor(page) {
        this.page = page;
        this.userNameField = page.getByLabel('Username');
        this.passwordField = page.getByLabel('Password');
        this.loginButton = page.locator('.submit-button');
        this.errorMessage = page.locator('[data-test="error"]');
        this.dashboardTitle = page.getByText('Products');
        this.addToCartButton = (productName) => page.locator('.inventory_item').filter({ hasText: productName })
            .getByRole('button', { name: 'Add to cart' });
    }

}
