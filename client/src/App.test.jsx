import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App.jsx';
import { createMockApi } from './services/mockApi.js';

beforeEach(() => localStorage.clear());

const renderApp = () => render(<App api={createMockApi({ latency: 0, storage: null })} />);

describe('App – full conversation flow', () => {
  it('goes from the landing page to the chat', async () => {
    renderApp();
    expect(
      screen.getByRole('heading', { name: /step into leonardo's workshop/i }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /begin the conversation/i }));
    expect(await screen.findByText(/what brings you to my workshop/i)).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /trust in you: neutral, 2 out of 5/i }),
    ).toBeInTheDocument();
  });

  it('a choice changes trust and the reply appears', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: /begin the conversation/i }));
    await userEvent.click(await screen.findByRole('button', { name: /late with the painting/i }));
    expect(await screen.findByText(/he counts days/i)).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /trust in you: wary, 1 out of 5/i }),
    ).toBeInTheDocument();
  });

  it('reaches an ending, then plays again', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: /begin the conversation/i }));
    await userEvent.click(await screen.findByRole('button', { name: /late with the painting/i }));
    await userEvent.click(await screen.findByRole('button', { name: /keep your word/i }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Shown the Door' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Endings found: 1 of 3')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /talk to leonardo again/i }));
    expect(await screen.findByText(/what brings you to my workshop/i)).toBeInTheDocument();
  });

  it('restart asks for confirmation first', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: /begin the conversation/i }));
    await userEvent.click(await screen.findByRole('button', { name: /restart conversation/i }));
    expect(
      screen.getByRole('dialog', { name: /start the conversation again/i }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Keep talking' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows a friendly error if the server cannot be reached', async () => {
    const api = createMockApi({ latency: 0, storage: null });
    api.startConversation = () => Promise.reject(Object.assign(new Error('x'), { status: 0 }));
    render(<App api={api} />);
    await userEvent.click(screen.getByRole('button', { name: /begin the conversation/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/stepped away/i);
  });
});
