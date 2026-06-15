#!/usr/bin/env bash
set -euo pipefail

MODEL="${1:-llama3.2:1b}"

if ! command -v ollama >/dev/null 2>&1; then
  echo "Ollama não encontrado."
  echo ""
  echo "Instale em: https://ollama.com"
  echo "  macOS:  brew install ollama"
  echo "  Linux:  curl -fsSL https://ollama.com/install.sh | sh"
  exit 1
fi

echo "Baixando modelo $MODEL (otimizado para 8GB RAM)..."
ollama pull "$MODEL"

echo ""
echo "Modelo pronto. Teste:"
echo "  ollama run $MODEL \"Responda em JSON: qual a capital do Brasil?\""
