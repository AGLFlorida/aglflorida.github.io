jest.mock('@/lib/getPolicies');
jest.mock('remark-html', () => jest.fn());
jest.mock('remark', () => ({ remark: jest.fn() }));

import { render, screen, within } from '@testing-library/react';
import { getPolicies } from '@/lib/getPolicies';
import PoliciesPage from '../page';

const mockGetPolicies = getPolicies as jest.MockedFunction<typeof getPolicies>;

describe('PoliciesPage', () => {
  it('should list each policy under its own app', async () => {
    mockGetPolicies.mockResolvedValue([
      { id: 'one-policy', app: 'App One', title: 'First', content: '' },
      { id: 'two-policy', app: 'App Two', title: 'Second', content: '' },
      { id: 'one-terms', app: 'App One', title: 'Third', content: '' },
    ]);

    render(await PoliciesPage());

    const hrefsByApp = screen.getAllByRole('heading', { level: 2 }).map((heading) => [
      heading.textContent,
      within(heading.closest('section') as HTMLElement)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ]);
    expect(hrefsByApp).toEqual([
      ['App One', ['/policies/one-policy', '/policies/one-terms']],
      ['App Two', ['/policies/two-policy']],
    ]);
  });
});
