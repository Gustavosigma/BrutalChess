#!/bin/bash
# Instala o servidor de análise numa VM Oracle Cloud Always Free (Ubuntu 22/24, ARM Ampere ou x86).
# Uso recomendado: revise este arquivo, clone o repositório e execute `sudo bash server/deploy/oracle.sh`.
# A execução direta por pipe não permite conferir o conteúdo antes da instalação.
set -euo pipefail
ORIGIN=${ORIGIN:-https://gustavosigma.github.io}
IP=$(curl -fsS https://api.ipify.org); HOSTN=${HOSTN:-$(echo "$IP" | tr . -).sslip.io}
apt-get update -qq && apt-get install -y -qq git build-essential curl debian-keyring debian-archive-keyring apt-transport-https iptables-persistent gnupg
install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
printf 'deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main\n' > /etc/apt/sources.list.d/nodesource.list
apt-get update -qq && apt-get install -y -qq nodejs
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
apt-get update -qq && apt-get install -y -qq caddy
id bc >/dev/null 2>&1 || useradd -r -m -d /opt/bc bc
[ -d /opt/bc/app ] || sudo -u bc git clone -q --depth 1 https://github.com/Gustavosigma/BrutalChess.git /opt/bc/app
cd /opt/bc/app && sudo -u bc git pull -q
# Stockfish 18 compilado do código oficial (NNUE embutida); ARM usa armv8-dotprod, x86 usa a melhor build
if [ ! -x server/bin/stockfish ]; then
  T=$(mktemp -d); git clone -q --depth 1 --branch sf_18 https://github.com/official-stockfish/Stockfish.git "$T/sf"
  A=$( [ "$(uname -m)" = aarch64 ] && echo armv8-dotprod || echo native )
  make -C "$T/sf/src" -j"$(nproc)" profile-build ARCH=$A >/dev/null
  mkdir -p server/bin && cp "$T/sf/src/stockfish" server/bin/ && chown -R bc server/bin && rm -rf "$T"
fi
cat > /etc/systemd/system/bc-analysis.service <<U
[Unit]
After=network.target
[Service]
User=bc
WorkingDirectory=/opt/bc/app/server
Environment=HOST=127.0.0.1 ALLOWED_ORIGINS=$ORIGIN TRUST_PROXY=1 THREADS=1 HASH_MB=64
StateDirectory=brutalchess
StateDirectoryMode=0750
Environment=DB_PATH=/var/lib/brutalchess/brutal.db
ExecStart=/usr/bin/node --disable-warning=ExperimentalWarning index.js
Restart=always
KillSignal=SIGTERM
MemoryMax=80%
NoNewPrivileges=true
CapabilityBoundingSet=
AmbientCapabilities=
PrivateDevices=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictSUIDSGID=true
LockPersonality=true
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
ReadWritePaths=/var/lib/brutalchess
[Install]
WantedBy=multi-user.target
U
printf '%s {\n  header {\n    Strict-Transport-Security "max-age=31536000"\n    X-Content-Type-Options "nosniff"\n    Referrer-Policy "strict-origin-when-cross-origin"\n    X-Frame-Options "DENY"\n  }\n  reverse_proxy 127.0.0.1:8787 {\n    flush_interval -1\n  }\n}\n' "$HOSTN" > /etc/caddy/Caddyfile
iptables -I INPUT 6 -p tcp --dport 80 -j ACCEPT; iptables -I INPUT 6 -p tcp --dport 443 -j ACCEPT; netfilter-persistent save
systemctl daemon-reload && systemctl enable --now bc-analysis && systemctl restart caddy
sleep 3; curl -fsS http://127.0.0.1:8787/health && echo && echo "PRONTO: https://$HOSTN"
