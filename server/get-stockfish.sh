#!/bin/sh
# Downloads a native Stockfish (NNUE nets embedded in the binary) to server/bin/stockfish.
#   SF_VERSION=latest | sf_17.1 | sf_18 ...   (GitHub release tag, default latest)
#   SF_SOURCE=auto | github | debian           (auto: GitHub official release, Debian package if GitHub is unreachable)
#   SF_VARIANT=x86-64-avx2                     (pin the build, e.g. in Docker images built on a different CPU)
#   DEB_VERSION=17-1                           (Debian build of the same official source, x86-64 and arm64)
set -eu
HERE=$(cd "$(dirname "$0")" && pwd); BIN="$HERE/bin"; mkdir -p "$BIN"
SF_VERSION=${SF_VERSION:-latest}; SF_SOURCE=${SF_SOURCE:-auto}; DEB_VERSION=${DEB_VERSION:-17-1}
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
ok() { printf 'uci\nquit\n' | "$1" 2>/dev/null | grep -q '^uciok'; }

variants() {  # best first; each one is tried until one runs on this CPU
  [ -n "${SF_VARIANT:-}" ] && echo "$SF_VARIANT"
  f=$(grep -m1 '^flags' /proc/cpuinfo 2>/dev/null || true)
  case "$f" in *avx512vnni*) echo x86-64-vnni512;; esac
  case "$f" in *avx512bw*) echo x86-64-avx512;; esac
  case "$f" in *bmi2*) echo x86-64-bmi2;; esac
  case "$f" in *avx2*) echo x86-64-avx2;; esac
  case "$f" in *sse4_1*) echo x86-64-sse41-popcnt;; esac
  echo x86-64
}

github() {
  [ "$(uname -m)" = x86_64 ] || { echo "no official Linux build for $(uname -m)"; return 1; }
  for v in $(variants); do
    a="stockfish-ubuntu-$v.tar"
    if [ "$SF_VERSION" = latest ]; then u="https://github.com/official-stockfish/Stockfish/releases/latest/download/$a"
    else u="https://github.com/official-stockfish/Stockfish/releases/download/$SF_VERSION/$a"; fi
    echo "trying $u"
    curl -fsSL --retry 2 -o "$TMP/$a" "$u" || continue
    mkdir -p "$TMP/$v" && tar -xf "$TMP/$a" -C "$TMP/$v"
    f=$(find "$TMP/$v" -type f -name "stockfish-ubuntu-$v*" ! -name '*.tar' | head -1)
    [ -n "$f" ] && chmod +x "$f" && ok "$f" && { cp "$f" "$BIN/stockfish"; echo "installed official $v"; return 0; }
    echo "$v does not run on this CPU, trying next"
  done
  return 1
}

debian() {
  case "$(uname -m)" in x86_64) da=amd64;; aarch64) da=arm64;; *) echo "unsupported arch"; return 1;; esac
  u="https://deb.debian.org/debian/pool/main/s/stockfish/stockfish_${DEB_VERSION}_$da.deb"
  echo "trying $u"
  curl -fsSL --retry 2 -o "$TMP/sf.deb" "$u" || return 1
  if command -v dpkg-deb >/dev/null; then dpkg-deb -x "$TMP/sf.deb" "$TMP"; else (cd "$TMP" && ar x sf.deb && tar -xf data.tar.* ./usr/games/stockfish); fi
  ok "$TMP/usr/games/stockfish" && cp "$TMP/usr/games/stockfish" "$BIN/stockfish" && echo "installed Debian stockfish $DEB_VERSION"
}

case "$SF_SOURCE" in
  github) github;;
  debian) debian;;
  *) github || { echo "GitHub release unavailable, falling back to the Debian package"; debian; };;
esac
printf 'uci\nquit\n' | "$BIN/stockfish" | grep '^id name'
