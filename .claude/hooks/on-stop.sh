#!/usr/bin/env bash
# Stop hook (2026-12-21): when Claude says it's done, build the site if site files changed since the last good build.
# Exit 2 = "not done": Claude reads the build errors below and keeps working. Exit 0 = let it stop.
# Wired up in site/.claude/settings.json and (for sessions started in the workspace root) ../.claude/settings.json.

MAX_TRIES=3   # after this many failed builds in a row, let the turn end anyway (so it can't loop forever)

SITE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$SITE" || exit 0
cat > /dev/null # the hook's JSON input; not needed

STATE=".claude/hooks/.state"
mkdir -p "$STATE"
WATCH=(src public astro.config.mjs package.json package-lock.json tsconfig.json)

changed="$(git status --porcelain -- "${WATCH[@]}" 2>/dev/null)"
if [ -z "$changed" ]; then
	rm -f "$STATE/tries"
	exit 0 # nothing in the site changed since the last snapshot
fi

# fingerprint of the changed files (names, sizes, times) so the same state is built only once
fp="$( { printf '%s\n' "$changed"; git ls-files -mo --exclude-standard -- "${WATCH[@]}" | while IFS= read -r f; do stat -c '%n %s %Y' "$f" 2>/dev/null; done; } | sha1sum | cut -d' ' -f1 )"
[ "$fp" = "$(cat "$STATE/ok" 2>/dev/null)" ] && exit 0

if out="$(npm run build 2>&1)"; then
	echo "$fp" > "$STATE/ok"
	rm -f "$STATE/tries"
	exit 0
fi

tries=$(( $(cat "$STATE/tries" 2>/dev/null || echo 0) + 1 ))
echo "$tries" > "$STATE/tries"
if [ "$tries" -gt "$MAX_TRIES" ]; then
	rm -f "$STATE/tries"
	echo "Stop hook: the site build still fails after $MAX_TRIES tries; letting the turn end. Tell Piyush the build is broken." >&2
	exit 0
fi

{
	echo "The site build fails (npm run build, try $tries of $MAX_TRIES). Fix it before you finish. Last lines:"
	printf '%s\n' "$out" | sed 's/\x1b\[[0-9;]*m//g' | grep -v '^[[:space:]]*$' | tail -25
} >&2
exit 2
