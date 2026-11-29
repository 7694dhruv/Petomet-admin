import './utils/apiInterceptor';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ErrorProvider } from './context/ErrorContext';
import { ValidationProvider } from './components/common/ValidationProvider';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorProvider>
      <ValidationProvider>
        <App />
      </ValidationProvider>
    </ErrorProvider>
  </StrictMode>,
)
