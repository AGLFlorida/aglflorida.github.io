import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from '../ContactForm';

interface RenderOptions {
  sitekey: string;
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

interface ReplyBody {
  ok: boolean;
  error?: string;
}

// jsdom has no Response, so stub the part of it the form reads
function reply(ok: boolean, body: ReplyBody) {
  return { ok, json: async () => body };
}

describe('ContactForm', () => {
  let widgetOptions: RenderOptions;
  const turnstile = {
    render: jest.fn((_container: HTMLElement, options: RenderOptions) => {
      widgetOptions = options;
      return 'widget-1';
    }),
    reset: jest.fn(),
    remove: jest.fn(),
  };
  const realFetch = global.fetch;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
    window.turnstile = turnstile;
    fetchMock = jest.fn().mockResolvedValue(reply(true, { ok: true }));
    global.fetch = fetchMock;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    for (const script of document.querySelectorAll('script[src*="turnstile"]')) {
      script.remove();
    }
    delete window.turnstile;
    global.fetch = realFetch;
  });

  async function fillForm(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText(/^name/i), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/^email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/^message/i), 'Hello there');
  }

  async function submit(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: /send message/i }));
  }

  async function renderReadyForm() {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillForm(user);
    act(() => widgetOptions.callback('token-1'));
    return user;
  }

  describe('widget', () => {
    it('loads only after the visitor interacts with the form', async () => {
      render(<ContactForm />);
      expect(turnstile.render).not.toHaveBeenCalled();

      await userEvent.setup().click(screen.getByLabelText(/^name/i));

      expect(turnstile.render).toHaveBeenCalledWith(
        expect.any(HTMLElement),
        expect.objectContaining({ sitekey: expect.any(String) }),
      );
    });

    it('is removed when the form unmounts', async () => {
      const { unmount } = render(<ContactForm />);
      await userEvent.setup().click(screen.getByLabelText(/^name/i));

      unmount();

      expect(turnstile.remove).toHaveBeenCalledWith('widget-1');
      expect(turnstile.reset).not.toHaveBeenCalled();
    });

    it('shows a notice instead of a widget when a production build has no site key', async () => {
      jest.replaceProperty(process.env, 'NODE_ENV', 'production');
      render(<ContactForm />);

      await userEvent.setup().click(screen.getByLabelText(/^name/i));

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /send message/i })).toBeDisabled();
      expect(turnstile.render).not.toHaveBeenCalled();
      expect(document.querySelector('script[src*="turnstile"]')).toBeNull();
    });

    it('shows a notice when the Turnstile script fails to load', async () => {
      delete window.turnstile;
      render(<ContactForm />);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();

      await userEvent.setup().click(screen.getByLabelText(/^name/i));
      const script = document.querySelector('script[src*="turnstile"]');
      act(() => {
        script?.dispatchEvent(new Event('error'));
      });

      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it.each(['expired-callback', 'error-callback'] as const)(
      'blocks submitting again after %s clears the token',
      async (callback) => {
        const user = await renderReadyForm();
        act(() => widgetOptions[callback]());

        await submit(user);

        expect(await screen.findByRole('alert')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
      },
    );
  });

  describe('submitting', () => {
    it('posts the fields and token as JSON to /api/contact', async () => {
      const user = await renderReadyForm();

      await submit(user);

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe('/api/contact');
      expect(init.method).toBe('POST');
      expect(JSON.parse(init.body)).toEqual(
        expect.objectContaining({
          name: 'Ada Lovelace',
          email: 'ada@example.com',
          message: 'Hello there',
          token: 'token-1',
        }),
      );
    });

    it('replaces the form with the confirmation after success', async () => {
      const user = await renderReadyForm();

      await submit(user);

      expect(await screen.findByRole('status')).toBeInTheDocument();
      expect(document.querySelector('form')).toBeNull();
      expect(screen.getByRole('status')).toHaveFocus();
    });

    it('removes the widget after success', async () => {
      const user = await renderReadyForm();

      await submit(user);

      await screen.findByRole('status');
      expect(turnstile.remove).toHaveBeenCalledWith('widget-1');
    });

    it('disables the button while sending', async () => {
      let finish: (value: ReturnType<typeof reply>) => void = () => {};
      fetchMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));
      const user = await renderReadyForm();

      await submit(user);

      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('aria-busy', 'true');
      await act(async () => finish(reply(true, { ok: true })));
    });
  });

  describe('failures', () => {
    it('shows the error the server returned', async () => {
      fetchMock.mockResolvedValue(reply(false, { ok: false, error: 'Verification failed.' }));
      const user = await renderReadyForm();

      await submit(user);

      expect(await screen.findByRole('alert')).toHaveTextContent('Verification failed.');
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('keeps the form and what was typed after a failed send', async () => {
      fetchMock.mockResolvedValue(reply(false, { ok: false, error: 'Nope.' }));
      const user = await renderReadyForm();

      await submit(user);

      await screen.findByRole('alert');
      expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/^message/i)).toHaveValue('Hello there');
    });

    it('needs a fresh token to retry after a failed send', async () => {
      fetchMock.mockResolvedValue(reply(false, { ok: false }));
      const user = await renderReadyForm();
      await submit(user);
      await screen.findByRole('alert');

      await submit(user);

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('shows an error when the response is not JSON', async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        json: async () => {
          throw new Error('not json');
        },
      });
      const user = await renderReadyForm();

      await submit(user);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
    });

    it('shows an error when the network fails', async () => {
      fetchMock.mockRejectedValue(new Error('offline'));
      const user = await renderReadyForm();

      await submit(user);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it.each([
      ['a server error', () => fetchMock.mockResolvedValue(reply(false, { ok: false }))],
      ['a network error', () => fetchMock.mockRejectedValue(new Error('offline'))],
    ])('resets the widget after %s', async (_label, arrange) => {
      arrange();
      const user = await renderReadyForm();

      await submit(user);

      await screen.findByRole('alert');
      expect(turnstile.reset).toHaveBeenCalledWith('widget-1');
    });
  });

  describe('validation', () => {
    it('does not submit without a token', async () => {
      const user = userEvent.setup();
      render(<ContactForm />);
      await fillForm(user);

      await submit(user);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      ['name', /^name/i],
      ['email', /^email/i],
      ['message', /^message/i],
    ])('does not submit with an empty %s', async (_field, label) => {
      const user = await renderReadyForm();
      await user.clear(screen.getByLabelText(label));

      await submit(user);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('does not submit an invalid email address', async () => {
      const user = await renderReadyForm();
      await user.clear(screen.getByLabelText(/^email/i));
      await user.type(screen.getByLabelText(/^email/i), 'not-an-email');

      await submit(user);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('does not submit when the honeypot is filled', async () => {
      const user = await renderReadyForm();
      const honeypot = document.querySelector<HTMLInputElement>('input[name="website"]');
      if (!honeypot) {
        throw new Error('honeypot input missing');
      }
      await user.type(honeypot, 'http://spam.example');

      await submit(user);

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
