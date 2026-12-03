#!/usr/bin/env bash
# Upload the site to Hostinger through the Hostinger API (no SSH needed).
#
#   HOSTINGER_API_TOKEN=... HOSTINGER_USER=u654862842 .github/scripts/hostinger-deploy.sh <domain> <dev|live>
#   FULL=1 ... uploads every site file instead of only the changed ones.
#
# Only the files changed since the last successful deploy are sent. The commit that was last
# deployed is kept on the site itself, in deploy-rev.txt, and written only after every other file
# went up, so a failed deploy is simply covered again by the next one. When that file is missing
# or unknown, every site file is sent.
# Few requests matter: Hostinger's file server blocks addresses that send too many, and a full
# upload is about 260 of them.
#
# Nothing on the server is deleted, so live keeps its dev/ folder and anything else that is not
# in the repo. Then clears the Hostinger cache and purges the CDN so the new files show up at once.
#
# Exit codes: 0 done, 1 failed, 75 the file server could not be reached (worth retrying later).
set -uo pipefail

DOMAIN=$1
TARGET=$2
API=https://developers.hostinger.com/api/hosting/v1
AUTH=(-H "Authorization: Bearer ${HOSTINGER_API_TOKEN}")
: "${HOSTINGER_USER:?HOSTINGER_USER is not set}"
LIST=/tmp/deploy-files.txt

# Only the site's own files are sent. Tooling, tests and notes stay in the repo.
site_files() { grep -vE '^(e2e/|content/|\.github/|\.claude/|\.well-known/|dev/|README\.md$|PRODUCT\.md$|skills-lock\.json$|\.gitignore$|\.gitattributes$|robots\.txt$|deploy-rev\.txt$)'; }

PREV=$(curl -fsS --connect-timeout 10 --max-time 20 -H 'Cache-Control: no-cache' \
        "https://$DOMAIN/deploy-rev.txt?t=$(date +%s)" 2>/dev/null | tr -dc '0-9a-f' | head -c 40)
if [ "${FULL:-0}" != 1 ] && [ ${#PREV} = 40 ] && git cat-file -e "$PREV^{commit}" 2>/dev/null; then
  echo "Last deployed: $PREV. Sending the files changed since then."
  git diff --name-only --diff-filter=ACMRT "$PREV" HEAD | site_files | while read -r f; do [ -f "$f" ] && echo "$f"; done > "$LIST"
else
  echo "No usable deploy-rev.txt on $DOMAIN (got '${PREV}'). Sending every site file."
  git ls-files | site_files > "$LIST"
fi
if [ "$TARGET" = "dev" ]; then
  printf 'User-agent: *\nDisallow: /\n' > robots.txt   # keep search engines off dev
fi
echo robots.txt >> "$LIST"                             # live: the repo's robots.txt (points to the sitemap)
echo "Uploading $(wc -l < "$LIST") files to $DOMAIN"

creds=$(curl -sS --fail-with-body --retry 3 --connect-timeout 15 --max-time 60 -X POST "$API/files/upload-urls" "${AUTH[@]}" \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$HOSTINGER_USER\",\"domain\":\"$DOMAIN\"}") \
  || { echo "::error::Could not get an upload URL from Hostinger: $creds"; exit 1; }
URL=$(jq -r .url <<<"$creds")
AK=$(jq -r .auth_key <<<"$creds")
RK=$(jq -r .rest_auth_key <<<"$creds")
TUS=(-H "X-Auth: $AK" -H "X-Auth-Rest: $RK" -H "Tus-Resumable: 1.0.0")
HOST=$(sed -E 's#https?://([^/]+).*#\1#' <<<"$URL")
# A stalled connection must fail fast and be retried, not hang until the job times out.
LIMIT=(--connect-timeout 10 --max-time 120)

# Check the file server answers at all before sending anything.
if ! curl -sS --connect-timeout 10 --max-time 20 -o /dev/null "https://$HOST/" 2>/tmp/probe.err; then
  echo "::warning::Cannot reach the Hostinger file server $HOST from this runner: $(cat /tmp/probe.err)"
  exit 75
fi

upload() {
  local f=$1 size
  size=$(stat -c%s "$f")
  c1=$(curl -sS "${LIMIT[@]}" -o /dev/null -w '%{http_code}' -X POST "$URL/$f?override=true" "${TUS[@]}" \
       -H "Upload-Length: $size" -H "Upload-Offset: 0")
  [ "$c1" = 201 ] || { echo "$c1 --- $f"; return 1; }
  c2=$(curl -sS "${LIMIT[@]}" -o /dev/null -w '%{http_code}' -X PATCH "$URL/$f?override=true" "${TUS[@]}" \
       -H "Content-Type: application/offset+octet-stream" -H "Upload-Offset: 0" --data-binary "@$f")
  echo "$c1 $c2 $f"
  [ "$c2" = 204 ]
}

failed=0; down=0
while read -r f; do
  if upload "$f" || { sleep 3; upload "$f"; }; then down=0; continue; fi
  echo "::error::Upload failed: $f"; failed=1
  # Three files in a row with no connection at all: the server stopped answering, so stop now.
  if [ "$c1" = 000 ]; then down=$((down + 1)); else down=0; fi
  if [ "$down" -ge 3 ]; then echo "::warning::The Hostinger file server $HOST stopped answering."; exit 75; fi
done < "$LIST"
[ "$failed" = 0 ] || exit 1

# Every file is up: record this commit as deployed.
git rev-parse HEAD > deploy-rev.txt
upload deploy-rev.txt || echo "::warning::Could not write deploy-rev.txt; the next deploy will send more files than it needs to."

curl -sS "${LIMIT[@]}" -X DELETE "$API/accounts/$HOSTINGER_USER/websites/$DOMAIN/cache/clear" "${AUTH[@]}" || true
echo
curl -sS "${LIMIT[@]}" -X DELETE "$API/accounts/$HOSTINGER_USER/websites/$DOMAIN/cdn/purge" "${AUTH[@]}" || true
echo
echo "Uploaded to $DOMAIN"
