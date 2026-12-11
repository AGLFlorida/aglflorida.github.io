import { generateMetadata } from '../layout';

describe('layout metadata robots', () => {
  const originalNoindex = process.env.NEXT_PUBLIC_NOINDEX;

  afterEach(() => {
    if (originalNoindex === undefined) {
      delete process.env.NEXT_PUBLIC_NOINDEX;
    } else {
      process.env.NEXT_PUBLIC_NOINDEX = originalNoindex;
    }
  });

  it('marks the page noindex when NEXT_PUBLIC_NOINDEX is true', async () => {
    process.env.NEXT_PUBLIC_NOINDEX = 'true';

    const metadata = await generateMetadata();

    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it('leaves robots unset when NEXT_PUBLIC_NOINDEX is not set', async () => {
    delete process.env.NEXT_PUBLIC_NOINDEX;

    const metadata = await generateMetadata();

    expect(metadata.robots).toBeUndefined();
  });
});
