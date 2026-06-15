#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
MODELS_DIR="$ROOT_DIR/models/piper"
PIPER_VERSION="2023.11.14-2"
VOICE_BASE="https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/pt/pt_BR/faber/medium"

mkdir -p "$MODELS_DIR"
cd "$MODELS_DIR"

OS="$(uname -s)"
ARCH="$(uname -m)"

if [ ! -x "$MODELS_DIR/piper/piper" ]; then
  case "$OS-$ARCH" in
    Linux-x86_64)
      PIPER_ARCHIVE="piper_amd64.tar.gz"
      ;;
    Linux-aarch64|Linux-arm64)
      PIPER_ARCHIVE="piper_arm64.tar.gz"
      ;;
    Darwin-arm64)
      PIPER_ARCHIVE="piper_macos_aarch64.tar.gz"
      ;;
    Darwin-x86_64)
      PIPER_ARCHIVE="piper_macos_x64.tar.gz"
      ;;
    *)
      echo "Sistema não suportado para binário Piper: $OS $ARCH"
      echo "Será usado fallback Python (piper-tts)."
      PIPER_ARCHIVE=""
      ;;
  esac

  if [ -n "$PIPER_ARCHIVE" ]; then
    echo "Baixando Piper ($PIPER_ARCHIVE)..."
    curl -fsSL "https://github.com/rhasspy/piper/releases/download/$PIPER_VERSION/$PIPER_ARCHIVE" -o piper.tar.gz
    tar -xzf piper.tar.gz
    rm piper.tar.gz
    chmod +x "$MODELS_DIR/piper/piper" || true
  fi
fi

if [ ! -f "$MODELS_DIR/pt_BR-faber-medium.onnx" ]; then
  echo "Baixando voz pt-BR (Faber)..."
  curl -fsSL "$VOICE_BASE/pt_BR-faber-medium.onnx" -o pt_BR-faber-medium.onnx
  curl -fsSL "$VOICE_BASE/pt_BR-faber-medium.onnx.json" -o pt_BR-faber-medium.onnx.json
fi

if [ ! -x "$ROOT_DIR/.venv-piper/bin/python" ]; then
  echo "Criando ambiente Python para Piper (fallback macOS/dev)..."
  python3 -m venv "$ROOT_DIR/.venv-piper"
  "$ROOT_DIR/.venv-piper/bin/pip" install -q --upgrade pip
  "$ROOT_DIR/.venv-piper/bin/pip" install -q piper-tts
fi

chmod +x "$ROOT_DIR/scripts/piper-speak.py"

echo ""
echo "Piper pronto em: $MODELS_DIR"
echo "Engine Linux: $MODELS_DIR/piper/piper"
echo "Engine Python: $ROOT_DIR/.venv-piper/bin/python $ROOT_DIR/scripts/piper-speak.py"
