#!/bin/bash
cd "$(dirname "$0")"
# klik dua kali tidak memuat profil shell, jadi cari Node dari nvm/Homebrew juga
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
command -v node >/dev/null || { [ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"; }
command -v node >/dev/null || { echo "Node.js belum terpasang. Unduh dari https://nodejs.org"; read -r; exit 1; }
exec node server.js --buka
