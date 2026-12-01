import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import Shop from './pages/Shop';
import Orders from './pages/Orders';
import Admin from './pages/Admin';

/** Toast container styled to match the active theme. */
function AppToaster() {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: 'var(--panel-bg)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          fontSize: '14px',
        },
        success: {
          iconTheme: {
            primary: dark ? '#34d399' : '#13795b',
            secondary: dark ? '#141414' : '#fffefa',
          },
        },
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ProductProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Shop />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
            <AppToaster />
          </BrowserRouter>
        </CartProvider>
      </ProductProvider>
    </ThemeProvider>
  );
}
