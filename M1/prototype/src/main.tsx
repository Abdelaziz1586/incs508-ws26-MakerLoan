import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/ui.css';
import App from './App';
import { MakerLoanProvider } from './context/MakerLoanContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MakerLoanProvider>
        <App />
      </MakerLoanProvider>
    </BrowserRouter>
  </StrictMode>,
);
