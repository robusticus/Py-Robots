#!/usr/bin/env bash
# Prepare a separate Linux workspace so development uses the same sandbox as the server.
# In a cloud-init installation the package step can run separately as root.
set -euo pipefail
[[ ${WSL_DISTRO_NAME:-} == PyRobots && $(uname -r) == *WSL2* ]] || {
    echo "Expected the PyRobots WSL2 distribution." >&2
    exit 1
}
developer=$(id -un)
if (( EUID == 0 )); then
    [[ ${1:-} == --provision && ${2:-} == pyrobots && $(id -u pyrobots) == 1000 ]] || {
        echo "Run the workspace setup as the Ubuntu developer account." >&2
        exit 1
    }
    developer=pyrobots
    export DEBIAN_FRONTEND=noninteractive
fi
source /etc/os-release
[[ $ID == ubuntu && $VERSION_ID == 24.04 ]] || { echo "Expected Ubuntu 24.04." >&2; exit 1; }
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin
if ! command -v rsync >/dev/null || ! command -v curl >/dev/null || ! command -v python3 >/dev/null || ! command -v xz >/dev/null; then
    sudo apt-get update
    sudo apt-get install -y ca-certificates curl git python3 rsync xz-utils
fi
if ! command -v docker >/dev/null; then
    sudo install -m 0755 -d /etc/apt/keyrings
    sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    sudo chmod a+r /etc/apt/keyrings/docker.asc
    sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $VERSION_CODENAME
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
if ! systemctl is-active --quiet docker && systemctl is-enabled --quiet docker; then
    # WSL can start the shell before the Docker service finishes booting.
    for _ in {1..30}; do
        systemctl is-active --quiet docker && break
        sleep 1
    done
fi
if ! systemctl is-active --quiet docker; then
    sudo systemctl enable --now docker
fi
if ! id -nG "$developer" | tr ' ' '\n' | grep -qx docker; then
    echo "Enabling Docker access for the Linux developer account (root-equivalent inside this distro)."
    sudo usermod -aG docker "$developer"
fi
if ! command -v node >/dev/null || [[ $(node -p 'process.versions.node.split(".")[0]') != 24 ]]; then
    case $(uname -m) in
        x86_64) arch=x64 ;;
        aarch64) arch=arm64 ;;
        *) echo "Unsupported architecture." >&2; exit 1 ;;
    esac
    (
        cd "$(mktemp -d)"
        url=https://nodejs.org/dist/latest-v24.x
        curl -fsSLO "$url/SHASUMS256.txt"
        grep -E "  node-v24[.][0-9]+[.][0-9]+-linux-$arch[.]tar[.]xz$" SHASUMS256.txt > node.sha256
        archive=$(awk '{print $2}' node.sha256)
        curl -fsSLO "$url/$archive"
        sha256sum -c node.sha256
        sudo tar -xJf "$archive" --no-same-owner --strip-components=1 -C /usr/local
        unlink "$archive"
    )
fi
if (( EUID == 0 )); then
    bash dev/install-nsjail.sh --dependencies
    exit 0
fi
target="$HOME/py-robots"
if [[ ! -e "$target" ]]; then
    # One-time copy only. No Windows dependencies, user data, .env or CLI state.
    staging=$(mktemp -d "$HOME/.py-robots.XXXXXXXX")
    rsync -r --include='.env.*.example' --include='.env.example' --exclude='.env*' --exclude='.temp' --exclude='.branches' --exclude='__pycache__' \
        --exclude='/offline/Battle.html' --exclude='/offline/viewer.bundle.js' \
        bots db dev offline preview sdk supabase tests tools LICENSE *.cjs *.js *.json *.mjs *.py *.md *.html \
        .env.example .env.staging.example .env.local.example .env.migrate.example .gitignore .gitattributes .prettierrc.json .prettierignore "$staging/"
    mv -T "$staging" "$target"
fi
[[ -f "$target/dev/linux.sh" ]] || { echo "Existing $target isn't a Py-Robots workspace. Left untouched." >&2; exit 1; }
cd "$target"
[[ -f dev/install-nsjail.sh && -f sandbox-linux.cjs ]] || {
    echo "Update the existing Linux project in $target with the Linux sandbox files. Setup leaves existing projects untouched." >&2
    exit 1
}
bash dev/install-nsjail.sh
if [[ ! -x node_modules/.bin/supabase || package-lock.json -nt node_modules/.package-lock.json ]]; then
    npm ci --include=dev --no-audit --no-fund
fi
echo "Linux workspace: $target"
node -v
python3 --version
