import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: './specs/addons-v2.openapi.yaml',
  output: { path: './src/generated', format: 'prettier' },
  plugins: ['@hey-api/client-fetch', '@hey-api/sdk', '@hey-api/typescript'],
});
