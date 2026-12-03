import { test, expect, allureDetails } from '@fixtures/test.fixture';
import virtualGiftCardData from '@test-data/virtual-gift-card.json';
import usersData from '@test-data/users.json';

test.describe('Sales & Checkout', () => {
  test.describe('Virtual Gift Card Order', () => {
    test.describe.configure({ mode: 'serial' });

    test.afterEach(async ({ cartPage }) => {
      await cartPage.clearCartIfNotEmpty();
    });

    for (const [index, scenario] of virtualGiftCardData.scenarios.entries()) {
      test(
        `[Virtual Gift Card ${index + 1}] ${scenario.description}`,
        { tag: scenario.tags.map((t) => `@${t}`) },
        async ({
          homePage,
          catalogPage,
          giftCardPage,
          cartPage,
          checkoutPage,
        }) => {
          test.slow();
          await allureDetails({ tags: scenario.tags });

          await test.step('Step 1: Open store and verify user is logged in', async () => {
            await homePage.open();
            await expect(homePage.getAccountLink()).toBeVisible();
            await expect(homePage.getAccountLink()).toContainText(usersData.validUser.email);
          });

          await test.step('Step 2: Clear shopping cart to ensure clean state', async () => {
            await cartPage.clearCartIfNotEmpty();
          });

          await test.step(`Step 3: Navigate to ${virtualGiftCardData.category} and open ${scenario.product.name}`, async () => {
            await homePage.goToCategory(virtualGiftCardData.category);
            await catalogPage.openProductByName(scenario.product.name);
            await expect(giftCardPage.getProductTitleLocator()).toBeVisible();
            await expect(giftCardPage.getProductTitleLocator()).toHaveText(scenario.product.name);
          });

          await test.step('Step 4: Fill gift card details, add to cart, and verify notification', async () => {
            await giftCardPage.addVirtualGiftCardToCart(scenario.giftCardDetails);
            await expect(giftCardPage.getNotificationBarLocator()).toBeVisible();
            await expect(giftCardPage.getNotificationBarLocator()).toContainText(
              virtualGiftCardData.addedToCartNotification
            );
            await homePage.waitForCartQuantity(1);
          });

          await test.step('Step 5: Open shopping cart and verify gift card item and total', async () => {
            await giftCardPage.clickNotificationCartLink();
            const cartRow = cartPage.getCartRowLocator(scenario.product.name);
            await expect(cartRow).toBeVisible();
            await expect(cartRow).toContainText(scenario.giftCardDetails.recipientName);
            await expect(cartRow).toContainText(scenario.product.unitPrice);
            await expect(cartPage.getOrderTotalLocator()).toHaveText(scenario.expectedCartTotal);
          });

          await test.step('Step 6: Proceed to checkout and verify shipping steps are omitted', async () => {
            await cartPage.acceptTermsAndCheckout();
            await expect(checkoutPage.getCheckoutStepHeadingsLocator()).toContainText(
              virtualGiftCardData.expectedCheckoutSteps
            );
            await expect(checkoutPage.getShippingAddressHeadingLocator()).toBeHidden();
            await expect(checkoutPage.getShippingMethodHeadingLocator()).toBeHidden();
          });

          await test.step('Step 7: Complete 4-step virtual checkout and verify order confirmation', async () => {
            await checkoutPage.completeVirtualProductCheckout(
              scenario.billingAddress,
              scenario.paymentMethod
            );
            await expect(checkoutPage.getOrderSuccessTitleLocator()).toBeVisible();
            await expect(checkoutPage.getOrderSuccessTitleLocator()).toHaveText(
              virtualGiftCardData.orderConfirmationMessage
            );
            await expect(checkoutPage.getOrderDetailsLocator()).toBeVisible();
            await expect(checkoutPage.getOrderDetailsLocator()).toContainText(
              virtualGiftCardData.orderNumberPrefix
            );
          });
        }
      );
    }
  });
});
