import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import './App.css'
import { SWRConfig } from 'swr'
import { swrFetcher } from './api/client'

function App() {
  return (
    <SWRConfig value={{ fetcher: swrFetcher, shouldRetryOnError: false, revalidateOnFocus: false }}>
      <Layout title="" subtitle="">
        <Home />
      </Layout>
    </SWRConfig>
  )
}

export default App
