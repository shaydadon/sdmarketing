#!/usr/bin/env bash
# Upload specific files to a Hostinger website through the Hostinger API.
#
#   cd <dir-that-mirrors-the-site-root>
#   HOSTINGER_API_TOKEN=... HOSTINGER_USER=u654862842 hostinger-upload.sh <domain> <path> [<path> ...]
#
# Each <path> is relative to the current directory and lands at the same path under the domain's
# root (folders are created). Existing files are overwritten; nothing is deleted.
set -uo pipefail
DOMAIN=$1; shift
API=https://developers.hostinger.com/api/hosting/v1
: "${HOSTINGER_API_TOKEN:?HOSTINGER_API_TOKEN is not set}"
: "${HOSTINGER_USER:?HOSTINGER_USER is not set}"

creds=$(curl -sS --fail-with-body --retry 3 --connect-timeout 15 --max-time 60 -X POST "$API/files/upload-urls" \
  -H "Authorization: Bearer ${HOSTINGER_API_TOKEN}" -H 'Content-Type: application/json' \
  -d "{\"username\":\"$HOSTINGER_USER\",\"domain\":\"$DOMAIN\"}") \
  || { echo "::error::Could not get an upload URL from Hostinger: $creds"; exit 1; }
URL=$(jq -r .url <<<"$creds")
TUS=(-H "X-Auth: $(jq -r .auth_key <<<"$creds")" -H "X-Auth-Rest: $(jq -r .rest_auth_key <<<"$creds")" -H "Tus-Resumable: 1.0.0")

upload() {
  local f=$1 size c1 c2
  size=$(stat -c%s "$f")
  c1=$(curl -sS --connect-timeout 15 --max-time 120 -o /dev/null -w '%{http_code}' -X POST "$URL/$f?override=true" "${TUS[@]}" \
       -H "Upload-Length: $size" -H "Upload-Offset: 0")
  c2=$(curl -sS --connect-timeout 15 --max-time 120 -o /dev/null -w '%{http_code}' -X PATCH "$URL/$f?override=true" "${TUS[@]}" \
       -H "Content-Type: application/offset+octet-stream" -H "Upload-Offset: 0" --data-binary "@$f")
  echo "$c1 $c2 $f"
  [ "$c1" = 201 ] && [ "$c2" = 204 ]
}

failed=0
for f in "$@"; do
  upload "$f" || { sleep 3; upload "$f"; } || { echo "::error::Upload failed: $f"; failed=1; }
done
exit $failed
