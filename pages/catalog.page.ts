import { Locator, Page, test } from '@playwright/test';
import { BasePage } from './base.page';

export class CatalogPage extends BasePage {
  private readonly pageTitle: Locator;
  private readonly productItems: Locator;
  private readonly notificationBar: Locator;
  private readonly notificationCloseButton: Locator;
  private readonly notificationWishlistLink: Locator;
  private readonly addToWishlistButton: Locator;
  private readonly productQuantityInput: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.getByRole('heading', { level: 1 });
    this.productItems = page.locator('.product-item');
    this.notificationBar = page.locator('#bar-notification');
    this.notificationCloseButton = page.locator('#bar-notification span.close');
    this.notificationWishlistLink = this.notificationBar.getByRole('link', { name: 'wishlist' });
    this.addToWishlistButton = page.getByRole('button', { name: 'Add to wishlist' });
    this.productQuantityInput = page.getByLabel('Qty:');
  }

  // --- Actions ---

  async getPageTitleText(): Promise<string> {
    return await this.getElementText(this.pageTitle);
  }

  async getProductTitles(): Promise<string[]> {
    await this.waitForElementState(this.productItems.first(), 'visible');
    return await this.productItems.locator('.product-title a').allInnerTexts();
  }

  async addProductToCartByName(productName: string): Promise<void> {
    await test.step(`Add product "${productName}" to cart from catalog`, async () => {
      const productCard = this.productItems.filter({ hasText: productName }).first();
      await this.waitForElementState(productCard, 'visible');
      const addToCartBtn = productCard.getByRole('button', { name: 'Add to cart' });

      // Wait for backend cart API response when adding product
      await this.waitForApiResponse(
        (response) => response.url().includes('addproducttocart') && response.status() === 200,
        async () => {
          await addToCartBtn.click();
        }
      );

      await this.waitForElementState(this.notificationBar, 'visible');
      if (await this.isElementVisible(this.notificationCloseButton)) {
        await this.notificationCloseButton.click();
      }
      await this.waitForElementState(this.notificationBar, 'hidden', 5000).catch(() => {});
    });
  }

  async openProductByName(productName: string): Promise<void> {
    await test.step(`Open product details for "${productName}"`, async () => {
      const productCard = this.productItems.filter({ hasText: productName }).first();
      const productLink = productCard.getByRole('link', { name: productName }).first();
      await this.click(productLink, `Product link "${productName}"`);
    });
  }

  async addToWishlist(quantity?: string): Promise<void> {
    await test.step('Add current product to wishlist', async () => {
      if (quantity !== undefined) {
        await this.fill(this.productQuantityInput, quantity, 'Product Quantity');
      }
      await this.click(this.addToWishlistButton, 'Add to wishlist button');
      await this.waitForElementState(this.notificationBar, 'visible');
    });
  }

  async addProductToWishlistByName(
    productName: string,
    dismissNotification = false,
    quantity?: string
  ): Promise<void> {
    await test.step(`Add product "${productName}" to wishlist`, async () => {
      await this.openProductByName(productName);
      await this.addToWishlist(quantity);
      if (dismissNotification) {
        await this.dismissNotification();
      }
    });
  }

  async dismissNotification(): Promise<void> {
    if (await this.isElementVisible(this.notificationCloseButton)) {
      await this.click(this.notificationCloseButton, 'Close notification bar');
    }
    await this.waitForElementState(this.notificationBar, 'hidden', 5000).catch(() => {});
  }

  async clickNotificationWishlistLink(): Promise<void> {
    await this.waitForElementState(this.notificationBar, 'visible');
    await this.click(this.notificationWishlistLink, 'Notification wishlist link');
  }

  async getNotificationText(): Promise<string> {
    await this.waitForElementState(this.notificationBar, 'visible');
    return await this.getElementText(this.notificationBar);
  }

  // --- Locator Accessors for Web-First Assertions ---

  getPageTitleLocator(): Locator {
    return this.pageTitle;
  }

  getAddToWishlistButtonLocator(): Locator {
    return this.addToWishlistButton;
  }

  getNotificationBarLocator(): Locator {
    return this.notificationBar;
  }

  getNotificationWishlistLinkLocator(): Locator {
    return this.notificationWishlistLink;
  }
}
