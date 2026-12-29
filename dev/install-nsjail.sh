#!/usr/bin/env bash
# Install the Linux sandbox used by match and syntax workers.
# Build the pinned release and its pinned Kafel submodule without root privileges.
set -euo pipefail
version=3.6
revision=f78475530b46d0186111a9096b30725f816b55fe
target="$HOME/.local/lib/pyrobots/nsjail-$version"
packages=(autoconf bison ca-certificates flex g++ gcc git libnl-route-3-dev libprotobuf-dev
          libtool make pkg-config protobuf-compiler python3.12)
if (( EUID == 0 )); then
    [[ ${1:-} == --dependencies ]] || { echo "Build nsjail as the app user." >&2; exit 1; }
    apt-get update
    apt-get install -y --no-install-recommends "${packages[@]}"
    exit 0
fi
[[ -x "$target" ]] && exit 0
if ! dpkg-query -W -f='${db:Status-Status}\n' "${packages[@]}" 2>/dev/null |
    awk '$1 != "installed" { exit 1 }'; then
    sudo apt-get update
    sudo apt-get install -y --no-install-recommends "${packages[@]}"
fi
build=$(mktemp -d)
trap 'rm -rf -- "$build"' EXIT
git clone -q --branch "$version" --depth 1 https://github.com/google/nsjail.git "$build"
cd "$build"
[[ $(git rev-parse HEAD) == "$revision" ]] || { echo "Unexpected nsjail revision." >&2; exit 1; }
git submodule update --init --recursive
make -s -j2
install -Dm755 nsjail "$target"
echo "Installed $target"
