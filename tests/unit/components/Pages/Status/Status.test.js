import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import store from '@store/index';
import Status from '@components/Pages/Status/Status';

describe('Status Page', () => {
  test('render Status component', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <Status />
        </QueryClientProvider>
      </Provider>,
    );

    const welcomeText = screen.getByText('Welcome to Quantum Pathway Program', { exact: false });
    expect(welcomeText).toBeInTheDocument();
  });
});
