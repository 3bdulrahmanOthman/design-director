#!/bin/sh
# Pre-push assertion: every commit not on main is authored and committed only as the
# repository owner, with no trailer or text naming any other identity.
# Usage: sh experimental/outcome-strategy/check-authorship.sh [base-ref]   (default origin/main)
BASE="${1:-origin/main}"
NAME="Abdulrahman Othman"
EMAIL="86932829+3bdulrahmanOthman@users.noreply.github.com"
bad=0
for c in $(git rev-list "$BASE"..HEAD); do
  a=$(git show -s --format='%an <%ae>' "$c"); m=$(git show -s --format='%cn <%ce>' "$c")
  [ "$a" = "$NAME <$EMAIL>" ] && [ "$m" = "$NAME <$EMAIL>" ] || { echo "WRONG IDENTITY $c author=[$a] committer=[$m]"; bad=1; }
  git show -s --format=%B "$c" | grep -qiE '^(co-authored-by|signed-off-by):' && { echo "TRAILER in $c"; bad=1; }
done
[ "$bad" = 0 ] && echo "AUTHORSHIP_OK $(git rev-list --count "$BASE"..HEAD) commits" || exit 1
