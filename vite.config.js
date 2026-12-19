import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// PREVIA=1: gera um pacote só (sem pedaços carregados depois), para a prévia que roda em iframe isolado
const previa = process.env.PREVIA === '1'

export default defineConfig({
  plugins: [react()],
  build: previa ? { rolldownOptions: { output: { codeSplitting: false } }, assetsInlineLimit: 0 } : {},
})
