import { Locator, Page, test } from "@playwright/test";
import { BasePage } from "./base.page";
import { PollHelper } from "@utils/poll-helper";

export class CartPage extends BasePage {
  private readonly pageTitle: Locator;
  private readonly cartRows: Locator;
  private readonly termsCheckbox: Locator;
  private readonly checkoutButton: Locator;
  private readonly orderTotal: Locator;
  private readonly removeCheckboxes: Locator;
  private readonly updateCartButton: Locator;
  private readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.getByRole("heading", { level: 1 });
    this.cartRows = page.locator("table.cart tbody tr");
    this.termsCheckbox = page.locator("#termsofservice");
    this.checkoutButton = page.getByRole("button", { name: "Checkout" });
    this.orderTotal = page.locator(".order-total strong");
    this.removeCheckboxes = page.locator(
      'table.cart input[name="removefromcart"]',
    );
    this.updateCartButton = page.getByRole("button", {
      name: "Update shopping cart",
    });
    this.emptyCartMessage = page.getByText("Your Shopping Cart is empty!");
  }

  // --- Actions ---

  async open(): Promise<void> {
    await this.navigateTo("/cart");
  }

  async removeAllItems(): Promise<void> {
    await test.step("Remove all items from shopping cart", async () => {
      const checkboxes = await this.removeCheckboxes.all();
      if (checkboxes.length > 0) {
        for (const [index, checkbox] of checkboxes.entries()) {
          await this.check(checkbox, `Remove from cart checkbox #${index + 1}`);
        }
        await this.click(this.updateCartButton, "Update shopping cart button");

        // Poll until all cart items are removed and table is empty
        await PollHelper.pollCondition(
          async () => (await this.removeCheckboxes.count()) === 0,
          {
            timeoutMs: 10000,
            intervalMs: 500,
            message: "Cart items were not cleared within the timeout period",
          },
        );
      }
    });
  }

  async clearCartIfNotEmpty(): Promise<void> {
    await test.step("Clear shopping cart if not empty", async () => {
      await this.open();
      await this.removeAllItems();
    });
  }

  private async checkRemoveForProduct(productName: string): Promise<void> {
    const row = this.cartRows.filter({ hasText: productName }).first();
    const removeCheckbox = row.locator('input[name="removefromcart"]');
    await this.check(
      removeCheckbox,
      `Remove from cart checkbox for "${productName}"`,
    );
  }

  async removeProductByName(productName: string): Promise<void> {
    await test.step(`Remove "${productName}" from shopping cart`, async () => {
      await this.checkRemoveForProduct(productName);
      await this.click(this.updateCartButton, "Update shopping cart button");
    });
  }

  async removeProductsByNames(productNames: string[]): Promise<void> {
    await test.step(`Remove ${productNames.length} product(s) from shopping cart`, async () => {
      for (const productName of productNames) {
        await this.checkRemoveForProduct(productName);
      }
      await this.click(this.updateCartButton, "Update shopping cart button");
    });
  }

  async getCartProductNames(): Promise<string[]> {
    if (await this.isElementVisible(this.emptyCartMessage)) {
      return [];
    }
    await this.waitForElementState(this.cartRows.first(), "visible");
    const texts = await this.cartRows.locator(".product-name").allInnerTexts();
    return texts.map((t) => t.trim());
  }

  async getEmptyCartMessage(): Promise<string> {
    return await this.getElementText(this.emptyCartMessage);
  }

  async isCartEmpty(): Promise<boolean> {
    return await this.isElementVisible(this.emptyCartMessage);
  }

  async acceptTermsAndCheckout(): Promise<void> {
    await this.check(this.termsCheckbox, "Terms of service checkbox");
    await this.click(this.checkoutButton, "Checkout button");
  }

  async getOrderTotalText(): Promise<string> {
    return await this.getElementText(this.orderTotal);
  }

  async getCartItemText(productName: string): Promise<string> {
    const row = this.cartRows.filter({ hasText: productName }).first();
    await this.waitForElementState(row, "visible");
    return await this.getElementText(row);
  }

  // --- Locator Accessors for Web-First Assertions ---

  getPageTitleLocator(): Locator {
    return this.pageTitle;
  }
  getCartRowsLocator(): Locator {
    return this.cartRows;
  }

  getCartItemRowLocator(productName: string): Locator {
    return this.cartRows.filter({ hasText: productName }).first();
  }

  getEmptyCartMessageLocator(): Locator {
    return this.emptyCartMessage;
  }

  getUpdateCartButtonLocator(): Locator {
    return this.updateCartButton;
  }

  getOrderTotalLocator(): Locator {
    return this.orderTotal;
  }

  getCartRowLocator(productName: string): Locator {
    return this.cartRows.filter({ hasText: productName }).first();
  }
}
