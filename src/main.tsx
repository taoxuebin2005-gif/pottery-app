import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { PotteryProvider } from './context/PotteryContext'
import { MusicProvider } from './context/MusicContext'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <PotteryProvider>
        <MusicProvider>
          <App />
        </MusicProvider>
      </PotteryProvider>
    </BrowserRouter>
  </StrictMode>,
)