import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    createBrowserRouter: vi.fn(() => 'mock-router'),
    RouterProvider: ({ router }) => <div data-testid="router-provider" data-router={router} />,
  };
});

vi.mock('date-fns/locale/de', () => ({ de: {} }));

import App from 'src/App';
import { createBrowserRouter } from 'react-router-dom';

test('wires router provider with browser router', () => {
  render(<App />);

  expect(createBrowserRouter).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId('router-provider')).toBeInTheDocument();
});
