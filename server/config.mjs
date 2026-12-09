import { existsSync } from 'node:fs';

// Values from .env are optional: the catalogue works without Steam and Ollama
if (existsSync('.env')) process.loadEnvFile('.env');

export const config = {
  port: Number(process.env.API_PORT || 8000),
  steamApiKey: process.env.STEAM_API_KEY || '',
  ollamaUrl: (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, ''),
  ollamaModel: process.env.OLLAMA_MODEL || 'qwen3.5:4b',
  // OLLAMA_DISABLED=1 turns off AI mode, for example in automated tests
  ollamaEnabled: process.env.OLLAMA_DISABLED !== '1',
};
