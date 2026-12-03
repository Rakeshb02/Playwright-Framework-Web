import { test, expect, allureDetails } from '@fixtures/test.fixture';
import wishlistToCartData from '@test-data/wishlist-to-cart.json';
import usersData from '@test-data/users.json';

test.describe('Wishlist to Cart E2E', () => {
  test.describe('Move Wishlist Items to Cart & Delete', () => {
    // Execute serially because wishlist and cart mutate shared server-side account state
    test.describe.configure({ mode: 'serial' });

    test.afterEach(async ({ wishlistPage, cartPage }) => {
      await wishlistPage.clearWishlistIfNotEmpty();
      await cartPage.clearCartIfNotEmpty();
    });

    for (const [index, scenario] of wishlistToCartData.scenarios.entries()) {
      test(
        `[Wishlist-to-Cart ${index + 1}] ${scenario.description}`,
        { tag: scenario.tags.map((t) => `@${t}`) },
        async ({ page, homePage, catalogPage, wishlistPage, cartPage }) => {
          await allureDetails({ tags: scenario.tags });

          await test.step('Step 1: Open store and verify user is logged in', async () => {
            await homePage.open();
            await expect(homePage.getAccountLink()).toBeVisible();
            await expect(homePage.getAccountLink()).toContainText(usersData.validUser.email);
          });

          await test.step('Step 2: Clear wishlist and shopping cart to ensure a clean starting state', async () => {
            await wishlistPage.clearWishlistIfNotEmpty();
            await expect(wishlistPage.getEmptyWishlistMessageLocator()).toBeVisible();
            await expect(wishlistPage.getEmptyWishlistMessageLocator()).toContainText(
              wishlistToCartData.expectedEmptyWishlistMessage
            );
            await expect(homePage.getWishlistQtyLocator()).toHaveText(
              wishlistToCartData.expectedEmptyCountText
            );

            await cartPage.clearCartIfNotEmpty();
            await expect(cartPage.getEmptyCartMessageLocator()).toBeVisible();
            await expect(cartPage.getEmptyCartMessageLocator()).toContainText(
              wishlistToCartData.expectedEmptyCartMessage
            );
            await expect(homePage.getCartQtyLocator()).toHaveText(
              wishlistToCartData.expectedEmptyCountText
            );
          });

          await test.step(`Step 3: Add ${scenario.products.length} product(s) to the wishlist`, async () => {
            for (const product of scenario.products) {
              await homePage.goToCategory(product.category);
              await catalogPage.addProductToWishlistByName(product.name);

              await expect(catalogPage.getNotificationBarLocator()).toBeVisible();
              await expect(catalogPage.getNotificationBarLocator()).toContainText(
                wishlistToCartData.expectedNotificationText
              );
              await expect(homePage.getWishlistQtyLocator()).toHaveText(
                product.expectedWishlistCountAfterAdd
              );

              await catalogPage.dismissNotification();
            }
          });

          await test.step('Step 4: Open wishlist and verify all added products are displayed', async () => {
            await homePage.clickWishlist();
            await expect(wishlistPage.getPageTitleLocator()).toHaveText(
              wishlistToCartData.expectedWishlistPageTitle
            );
            await expect(wishlistPage.getWishlistRowsLocator()).toHaveCount(
              scenario.products.length
            );

            for (const product of scenario.products) {
              await expect(wishlistPage.getWishlistItemRowLocator(product.name)).toBeVisible();
            }
          });

          await test.step('Step 5: Move wishlist product(s) to the shopping cart and verify cart state', async () => {
            await wishlistPage.moveProductsToCartByNames(scenario.moveToCartProducts);

            await expect(page).toHaveURL(new RegExp(wishlistToCartData.expectedCartUrlPart));
            await expect(cartPage.getPageTitleLocator()).toHaveText(
              wishlistToCartData.expectedCartPageTitle
            );
            await expect(homePage.getWishlistQtyLocator()).toHaveText(
              scenario.expectedWishlistCountAfterMove
            );
            await expect(homePage.getCartQtyLocator()).toHaveText(
              scenario.expectedCartCountAfterMove
            );
            await expect(cartPage.getCartRowsLocator()).toHaveCount(
              scenario.moveToCartProducts.length
            );

            for (const productName of scenario.moveToCartProducts) {
              await expect(cartPage.getCartItemRowLocator(productName)).toBeVisible();
            }
          });

          let nextStep = 6;

          if (scenario.partialCartRemoval) {
            const { removeProduct, remainingProducts, expectedCartCountAfterRemoval } =
              scenario.partialCartRemoval;

            await test.step(
              `Step ${nextStep++}: Delete "${removeProduct}" from cart and verify remaining item(s) and count`,
              async () => {
                await cartPage.removeProductByName(removeProduct);

                await expect(cartPage.getCartItemRowLocator(removeProduct)).toBeHidden();
                await expect(cartPage.getCartRowsLocator()).toHaveCount(remainingProducts.length);
                for (const remainingProduct of remainingProducts) {
                  await expect(cartPage.getCartItemRowLocator(remainingProduct)).toBeVisible();
                }
                await expect(homePage.getCartQtyLocator()).toHaveText(
                  expectedCartCountAfterRemoval
                );
              }
            );
          }

          await test.step(
            `Step ${nextStep}: Delete remaining product(s) from cart and verify empty cart and wishlist states`,
            async () => {
              await cartPage.removeProductsByNames(scenario.finalCartRemovalProducts);

              await expect(cartPage.getEmptyCartMessageLocator()).toBeVisible();
              await expect(cartPage.getEmptyCartMessageLocator()).toContainText(
                wishlistToCartData.expectedEmptyCartMessage
              );
              await expect(cartPage.getCartRowsLocator()).toHaveCount(0);
              await expect(homePage.getCartQtyLocator()).toHaveText(
                wishlistToCartData.expectedEmptyCountText
              );

              await wishlistPage.open();
              await expect(wishlistPage.getEmptyWishlistMessageLocator()).toBeVisible();
              await expect(wishlistPage.getEmptyWishlistMessageLocator()).toContainText(
                wishlistToCartData.expectedEmptyWishlistMessage
              );
              await expect(homePage.getWishlistQtyLocator()).toHaveText(
                wishlistToCartData.expectedEmptyCountText
              );
            }
          );
        }
      );
    }
  });
});
