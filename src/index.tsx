import React from 'react';
import ReactDOM from 'react-dom';
import { UseWalletProvider } from 'use-wallet'

import StyledThemeProvider from './theme'
import reportWebVitals from './reportWebVitals'

import config from './config.json'
import Provider from './providers'
import App from './App';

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
