#!/bin/bash
# 배포: 버전 파일 갱신 → 커밋 → 푸시 → 사이트 반영 확인. 사용: ./deploy.sh "설명"
set -e
cd "$(dirname "$0")"
VER=$(date +%Y%m%d.%H%M)
echo "window.NARACAL_VER = \"$VER\";" > version.js
# version.json: 판 번호 + 「무엇이 바뀌었나」 한 줄(이 배포 설명) + 최근 10개 — 공방이 새 버전 공지·설정 › 정보에 보여 줌 (12/14)
NOTE="${1:-업데이트}" VER="$VER" python3 - <<'PY'
import json, os
try: old = json.load(open('version.json', encoding='utf-8'))
except Exception: old = {}
note = os.environ['NOTE'].strip().split('\n')[0][:120]
notes = [{'ver': os.environ['VER'], 'note': note}] + [x for x in old.get('notes', []) if isinstance(x, dict)][:9]
json.dump({'ver': os.environ['VER'], 'note': note, 'notes': notes}, open('version.json', 'w', encoding='utf-8'), ensure_ascii=False)
PY
# 파일마다 내용 지문(md5 앞 10자)을 판 번호로 (12/14 속도): 예전엔 배포마다 57개 파일 번호가 모두 바뀌어 매번 1.85MB를 다시 받았고,
# 깃허브가 새 번호 파일을 늦게 줄 때(파일 하나 8~14초) 첫 화면이 25초까지 걸렸음 → 이제 내용이 바뀐 파일만 새로 받음
for F in $(grep -o -E '(src|href)="[^":?]+\.(js|css)\?v=' index.html | sed -E 's/^(src|href)="//; s/\?v=$//' | sort -u); do
  [ -f "$F" ] || continue
  H=$(md5 -q "$F" | cut -c1-10); FE=$(printf '%s' "$F" | sed 's/[.\/]/\\&/g')
  sed -i '' -E "s/(\"$FE\?v=)[0-9a-z.]+/\1$H/g" index.html
done
# 새 파일 검사 (11/26 보안 조): 허용한 종류가 아닌 새 파일(명단 엑셀·한글·문서·사진 등)이 있으면 멈춤 — 실수로 공개되지 않게
BAD=$(git ls-files --others --exclude-standard -z | tr '\0' '\n' | grep -v -E '^(assets/.+\.(png|jpe?g|webp|svg|gif|pdf|md)|fonts/.+\.(woff2?|ttf|otf|css|js|md)|fonts/preview/[^/]+\.png|[^/]+\.(js|css|html|md|sh)|version\.json|manifest\.json|\.nojekyll)$' || true)
if [ -n "$BAD" ]; then echo "배포 멈춤: 공개하면 안 될 수 있는 새 파일이 있습니다 — 옮기거나 .gitignore에 넣은 뒤 다시:"; echo "$BAD"; exit 1; fi
git add -A
# 커밋 메일 주소는 스크립트에 적지 않고, 이 폴더의 git 설정(git config user.email)에서 씀 — 처음 한 번 팀장님이 직접 등록
if ! git config user.email >/dev/null; then echo "배포 멈춤: 이 폴더에 커밋 메일 주소가 없습니다. 한 번만 실행하세요 → git config user.email \"메일 주소\""; git reset -q; exit 1; fi
git -c user.name=narachadata commit -q -m "${1:-업데이트} ($VER)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || true
git push -q origin main
echo "pushed $VER"
for i in $(seq 1 30); do if curl -s "https://narachadata.github.io/design/version.json?t=$i" | grep -q "$VER"; then echo "live after $((i*10))s"; exit 0; fi; sleep 10; done
echo "아직 반영되지 않음 (잠시 후 다시 확인)"
