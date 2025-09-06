
import './index.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import WalletContextProvider from './components/WalletProvider';
import { ThemeProvider } from './components/theme-provider';
import AddCampaign from './pages/AddCampaign';
import BrowseCampaign from './pages/BrowseCampaign';
import MyCampaigns from './pages/MyCampaigns';
import { Toaster } from 'sonner'
const queryClient = new QueryClient();
function App() {


  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <Toaster />
      <QueryClientProvider client={queryClient}>
        <WalletContextProvider>
          <BrowserRouter>
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/add-campaigns' element={<AddCampaign />} />
              <Route path='/browse-campaigns' element={<BrowseCampaign />} />
              <Route path='/my-campaigns' element={<MyCampaigns />} />
            </Routes>
          </BrowserRouter>
        </WalletContextProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
