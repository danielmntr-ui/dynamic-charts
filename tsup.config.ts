import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  external: [
    'react',
    'react-dom',
    'ag-grid-react',
    'ag-grid-community',
    'echarts',
    'echarts-for-react',
    '@mui/material',
    '@mui/icons-material',
    '@emotion/react',
    '@emotion/styled'
  ],
  sourcemap: true,
  clean: true,
  treeshake: true,
})
