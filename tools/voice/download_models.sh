#!/usr/bin/env bash
# Downloads (once) the French speech recognition used by tools/parcours/voice_check.py to check Guillaume's clips:
# Whisper small for sherpa-onnx, about 600 MB, into tools/voice/models/ (ignored by git; delete it to save space and
# run this script again when you need it).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p models && cd models
REL=https://github.com/k2-fsa/sherpa-onnx/releases/download
if [ ! -d sherpa-onnx-whisper-small ]; then
  echo "Téléchargement de la reconnaissance vocale (Whisper small)…"
  curl -L "$REL/asr-models/sherpa-onnx-whisper-small.tar.bz2" | tar xj
fi
echo "Prêt : tools/voice/models/sherpa-onnx-whisper-small"
