import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { store } from './store/store'
import { getCurrentUser } from './store/authSlice'
import App from './App.jsx'
import './index.css'

// Initialize auth state on app load
const initializeAuth = async () => {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      await store.dispatch(getCurrentUser()).unwrap();
    } catch (error) {
      console.log('Token invalid, clearing...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
};

initializeAuth();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
)