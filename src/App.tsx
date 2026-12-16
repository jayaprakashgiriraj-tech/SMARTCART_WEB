import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from './hooks'
import { AppRouter } from './routes'
import { AuthProvider } from './store'

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
