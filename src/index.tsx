import React from 'react';
import ReactDOM from 'react-dom';
import { UseWalletProvider } from 'use-wallet'

import StyledThemeProvider from './theme'
import reportWebVitals from './reportWebVitals'

import App from './App';
import Provider from './providers'
import { config } from './config/config'

ReactDOM.render(
  <UseWalletProvider
    autoConnect={true}
    connectors={{
      injected: { chainId: [config.CHAINID] }
    }}
  >
    <Provider>
      <React.StrictMode>
        <StyledThemeProvider>
          <App />
        </StyledThemeProvider>
      </React.StrictMode>
    </Provider>,
  </UseWalletProvider>,
  document.getElementById('root')
);

reportWebVitals();
