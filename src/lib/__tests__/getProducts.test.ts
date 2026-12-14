// Mock remark before importing getProducts
jest.mock('remark', () => ({
  remark: jest.fn(() => ({
    use: jest.fn().mockReturnThis(),
    process: jest.fn().mockResolvedValue({ toString: () => '<p>test content</p>' }),
  })),
}));

jest.mock('remark-html', () => jest.fn());

import { getProductById, getSortedProducts, isFreeMobileApp, type Product } from '../getProducts';

describe('getProducts', () => {
  describe('getSortedProducts', () => {
    it('should return products with required fields', async () => {
      const products = await getSortedProducts();
      products.forEach((product: Product) => {
        expect(typeof product.id).toBe('string');
        expect(typeof product.title).toBe('string');
        expect(typeof product.date).toBe('string');
        expect(typeof product.description).toBe('string');
        expect(['mobile-app', 'consulting']).toContain(product.type);
        // Optional fields
        if (product.price) {
          expect(typeof product.price).toBe('string');
        }
        if (product.features) {
          expect(Array.isArray(product.features)).toBe(true);
        }
        if (product.technologies) {
          expect(Array.isArray(product.technologies)).toBe(true);
        }
        if (product.links) {
          expect(Array.isArray(product.links)).toBe(true);
        }
        if (product.deliverables) {
          expect(Array.isArray(product.deliverables)).toBe(true);
        }
        if (product.duration) {
          expect(typeof product.duration).toBe('string');
        }
      });
    });

    it('should sort products by date in descending order (newest first)', async () => {
      const products = await getSortedProducts();
      if (products.length < 2) return;

      // Check that all products except "everything-else" are sorted by date (newest first)
      // "everything-else" is always placed last regardless of date
      for (let i = 0; i < products.length - 1; i++) {
        const current = products[i];
        const next = products[i + 1];

        // Skip comparison if next is "everything-else" (it's always last)
        if (next.id === 'everything-else') {
          continue;
        }

        // Skip comparison if current is "everything-else" (shouldn't happen, but be safe)
        if (current.id === 'everything-else') {
          continue;
        }

        const currentDate = new Date(current.date);
        const nextDate = new Date(next.date);
        expect(currentDate.getTime()).toBeGreaterThanOrEqual(nextDate.getTime());
      }

      // Verify "everything-else" is always last if it exists
      const everythingElseIndex = products.findIndex((p) => p.id === 'everything-else');
      if (everythingElseIndex !== -1) {
        expect(everythingElseIndex).toBe(products.length - 1);
      }
    });

    it('should have valid id format (no .md extension)', async () => {
      const products = await getSortedProducts();
      products.forEach((product: Product) => {
        expect(product.id).not.toContain('.md');
        expect(product.id.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getProductById', () => {
    it('should return the correct product for a given id', async () => {
      const products = await getSortedProducts();
      if (products.length === 0) return;

      const testProduct = products[0];
      const product = await getProductById(testProduct.id);

      expect(product).not.toBeNull();
      if (product) {
        expect(product.id).toBe(testProduct.id);
        expect(product.title).toBe(testProduct.title);
      }
    });

    it('should return null for non-existent id', async () => {
      const product = await getProductById('non-existent-id-12345');
      expect(product).toBeNull();
    });
  });

  describe('isFreeMobileApp', () => {
    const base: Product = {
      id: 'x',
      title: 'X',
      date: '2026-01-01',
      description: 'desc',
      contentHtml: '',
      type: 'mobile-app',
    };

    it('returns true for a free mobile app', () => {
      expect(isFreeMobileApp({ ...base, price: 'Free' })).toBe(true);
    });

    it('returns true for a free-with-IAP mobile app', () => {
      expect(isFreeMobileApp({ ...base, price: 'Free with in-app purchases, ad supported' })).toBe(
        true,
      );
    });

    it('returns false for a priced mobile app', () => {
      expect(isFreeMobileApp({ ...base, price: 'Contact for Pricing' })).toBe(false);
    });

    it('returns false for a consulting product', () => {
      expect(isFreeMobileApp({ ...base, type: 'consulting', price: 'Free' })).toBe(false);
    });

    it('returns false when price is missing', () => {
      expect(isFreeMobileApp({ ...base, price: undefined })).toBe(false);
    });
  });
});
