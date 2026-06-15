#!/usr/bin/env python3
import sys
import wave
from pathlib import Path

from piper import PiperVoice


def main() -> None:
    if len(sys.argv) < 3:
        print("Uso: piper-speak.py <model.onnx> <output.wav>", file=sys.stderr)
        sys.exit(1)

    model_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    text = sys.stdin.read().strip()

    if not text:
        print("Texto vazio.", file=sys.stderr)
        sys.exit(1)

    voice = PiperVoice.load(str(model_path))

    with wave.open(str(output_path), "wb") as wav_file:
        voice.synthesize_wav(text, wav_file)


if __name__ == "__main__":
    main()
