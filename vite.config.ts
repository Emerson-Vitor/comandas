import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Use 'true' to allow any host provided by ngrok
    // OR use the specific hostname from the error message if you prefer tighter security:
    // allowedHosts: ['f2c4075c4c54.ngrok-free.app'],
    allowedHosts: true, 
  },
})

