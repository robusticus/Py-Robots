#!/usr/bin/env bash
# Installed by an operator outside the checkout. Only deploy successful main pushes.
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin GIT_TERMINAL_PROMPT=0
cd /opt/pyrobots
exec 9>/run/lock/pyrobots-release.lock
flock -n 9 || exit 0
repo=https://github.com/robusticus/Py-Robots.git
old=$(readlink -e current)
base=$(basename "$old")
if [[ $old == /opt/pyrobots/app ]]; then base=$(git -C app rev-parse HEAD); fi
[[ $base =~ ^[0-9a-f]{40}$ ]]
head_sha() { git ls-remote --exit-code "$repo" refs/heads/main | cut -f1; }
sha=$(head_sha)
[[ $sha =~ ^[0-9a-f]{40}$ ]]
[[ $sha != "$base" ]] || exit 0
if [[ -e blocked-$sha ]]; then echo "Release $sha blocked after rollback"; exit 1; fi
api=https://api.github.com/repos/robusticus/Py-Robots/actions/workflows/production.yml/runs
run=$(curl -fsS --max-time 20 "$api?branch=main&event=push&head_sha=$sha&per_page=1" |
    python3 -c 'import sys,json
runs=json.load(sys.stdin)["workflow_runs"]
if runs:
    r=runs[0]
    if r["head_sha"]==sys.argv[1] and r["head_branch"]=="main" and r["event"]=="push" and r["conclusion"]=="success" and r["head_repository"]["full_name"]=="robusticus/Py-Robots":
        print(r["id"])' "$sha")
if [[ -z $run ]]; then echo "Waiting for production checks on $sha"; exit 0; fi
git -C app fetch -q --no-tags "$repo" refs/heads/main
[[ $(git -C app rev-parse FETCH_HEAD) == "$sha" ]]
git -C app merge-base --is-ancestor "$base" "$sha"
git -C app diff --quiet "$base" "$sha" -- db/migrations dev/install-nsjail.sh || {
    echo "Schema or sandbox installer changed. Operator rollout required."; exit 1;
}
git -C app ls-tree -r "$sha" | awk '$1!="100644" && $1!="100755" {exit 1}'
idle() { [[ -z $(ss -Htn state established 'sport = :8794') ]]; }
idle || exit 0
stage=$(mktemp -d /opt/pyrobots/releases/.build.XXXXXXXX)
trap 'if [[ $stage == /opt/pyrobots/releases/.build.* ]]; then rm -rf -- "$stage"; fi' EXIT
chown pybuild:pybuild "$stage"
build() { /usr/sbin/runuser -u pybuild -- env -i HOME=/var/cache/pybuild PATH="$PATH" "$@"; }
git -C app archive "$sha" | build tar -xf - -C "$stage"
(cd "$stage"; build npm ci --omit=dev --ignore-scripts --no-audit --no-fund)
chown -hR root:root "$stage"
chmod 755 "$stage"
idle || exit 0
[[ $(head_sha) == "$sha" ]]
target=/opt/pyrobots/releases/$sha
mv -T "$stage" "$target"
stage=
switch_to() {
    ln -sfnT "$1" current.next
    mv -Tf current.next current
}
ready() {
    for _ in {1..35}; do
        if curl --max-time 2 -fs http://127.0.0.1:8794/healthz -H 'Host: py-robots.com' -H 'X-Real-IP: 127.0.0.1' | grep -q '"ok":true'; then return 0; fi
        sleep 1
    done
    return 1
}
ln -sfnT "$old" previous
switch_to "$target"
if systemctl restart pyrobots && ready; then
    echo "Deployed $sha from Actions run $run"
    for dir in /opt/pyrobots/releases/*; do
        if [[ $dir =~ ^/opt/pyrobots/releases/[0-9a-f]{40}$ && $dir != "$target" && $dir != "$old" ]]; then
            rm -rf -- "$dir"
        fi
    done
else
    touch "blocked-$sha"
    switch_to "$old"
    echo "Failed health check for $sha, restoring $old"
    systemctl restart pyrobots
    ready
    exit 1
fi
