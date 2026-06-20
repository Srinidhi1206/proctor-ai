import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/auth':        'http://localhost:5000',
      '/assessments': 'http://localhost:5000',
      '/submissions': 'http://localhost:5000',
      '/practice':    'http://localhost:5000',
      '/leaderboard': 'http://localhost:5000',
      '/reports':     'http://localhost:5000',
      '/chatbot':     'http://localhost:5000',
      '/ai':          'http://localhost:5000',
    }
  }
})
