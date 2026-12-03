import { Locator, Page, test } from '@playwright/test';
import { BasePage } from './base.page';

export interface VirtualGiftCardDetails {
  recipientName: string;
  recipientEmail: string;
  senderName?: string;
  senderEmail?: string;
  message?: string;
  quantity?: string;
}

export class GiftCardPage extends BasePage {
  private readonly productTitle: Locator;
  private readonly recipientNameInput: Locator;
  private readonly recipientEmailInput: Locator;
  private readonly senderNameInput: Locator;
  private readonly senderEmailInput: Locator;
  private readonly messageInput: Locator;
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;
  private readonly addToWishlistButton: Locator;
  private readonly notificationBar: Locator;
  private readonly notificationCloseButton: Locator;
  private readonly notificationCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitle = page.getByRole('heading', { level: 1 });
    this.recipientNameInput = page.getByRole('textbox', { name: "Recipient's Name:" });
    this.recipientEmailInput = page.getByRole('textbox', { name: "Recipient's Email:" });
    this.senderNameInput = page.getByRole('textbox', { name: 'Your Name:' });
    this.senderEmailInput = page.getByRole('textbox', { name: 'Your Email:' });
    this.messageInput = page.getByRole('textbox', { name: 'Message:' });
    this.quantityInput = page.getByRole('textbox', { name: 'Qty:' });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' }).first();
    this.addToWishlistButton = page.getByRole('button', { name: 'Add to wishlist' });
    this.notificationBar = page.locator('#bar-notification');
    this.notificationCloseButton = page.locator('#bar-notification span.close');
    this.notificationCartLink = this.notificationBar.getByRole('link', { name: 'shopping cart' });
  }

  // --- Actions ---

  async fillGiftCardDetails(details: VirtualGiftCardDetails): Promise<void> {
    await test.step('Fill Virtual Gift Card recipient and sender details', async () => {
      await this.waitForElementState(this.recipientNameInput, 'visible');
      await this.fill(this.recipientNameInput, details.recipientName, "Recipient's Name");
      await this.fill(this.recipientEmailInput, details.recipientEmail, "Recipient's Email");

      if (details.senderName !== undefined) {
        await this.fill(this.senderNameInput, details.senderName, 'Your Name');
      }
      if (details.senderEmail !== undefined) {
        await this.fill(this.senderEmailInput, details.senderEmail, 'Your Email');
      }
      if (details.message !== undefined) {
        await this.fill(this.messageInput, details.message, 'Gift Card Message');
      }
      if (details.quantity !== undefined) {
        await this.fill(this.quantityInput, details.quantity, 'Quantity');
      }
    });
  }

  async clickAddToCart(): Promise<void> {
    await test.step('Click Add to cart for Virtual Gift Card', async () => {
      await this.waitForApiResponse(
        (response) => response.url().includes('addproducttocart') && response.status() === 200,
        async () => {
          await this.click(this.addToCartButton, 'Add to cart button');
        }
      );
      await this.waitForElementState(this.notificationBar, 'visible');
    });
  }

  async addVirtualGiftCardToCart(
    details: VirtualGiftCardDetails,
    dismissNotification = false
  ): Promise<void> {
    await test.step('Configure and add Virtual Gift Card to cart', async () => {
      await this.fillGiftCardDetails(details);
      await this.clickAddToCart();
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

  async clickNotificationCartLink(): Promise<void> {
    await this.waitForElementState(this.notificationBar, 'visible');
    await this.click(this.notificationCartLink, 'Notification shopping cart link');
  }

  async getNotificationText(): Promise<string> {
    await this.waitForElementState(this.notificationBar, 'visible');
    return await this.getElementText(this.notificationBar);
  }

  async getProductTitleText(): Promise<string> {
    return await this.getElementText(this.productTitle);
  }

  // --- Locator Accessors for Web-First Assertions ---

  getProductTitleLocator(): Locator {
    return this.productTitle;
  }

  getRecipientNameInputLocator(): Locator {
    return this.recipientNameInput;
  }

  getRecipientEmailInputLocator(): Locator {
    return this.recipientEmailInput;
  }

  getSenderNameInputLocator(): Locator {
    return this.senderNameInput;
  }

  getSenderEmailInputLocator(): Locator {
    return this.senderEmailInput;
  }

  getMessageInputLocator(): Locator {
    return this.messageInput;
  }

  getQuantityInputLocator(): Locator {
    return this.quantityInput;
  }

  getAddToCartButtonLocator(): Locator {
    return this.addToCartButton;
  }

  getAddToWishlistButtonLocator(): Locator {
    return this.addToWishlistButton;
  }

  getNotificationBarLocator(): Locator {
    return this.notificationBar;
  }
}
