#!/usr/bin/env bash
# 把 Apple 的 API key 存进 GitHub(环境 app-store,只准 main),然后把钥匙文件收好。
#   bash scripts/apple-key.sh            只看计划,什么都不改
#   bash scripts/apple-key.sh --apply    真的做
# 钥匙内容从头到尾不会显示出来。
set -euo pipefail

repo=Houzs-IT/houzs-mobile
env_name=app-store
keys="$HOME/.appstoreconnect/private_keys"
die() { echo "停下来:$*" >&2; exit 1; }

apply=0
case "${1:-}" in
  "") ;;
  --apply) apply=1 ;;
  *) die "只认识 --apply" ;;
esac

command -v gh >/dev/null || die "这台电脑没有 gh(GitHub 工具)。"
gh auth status >/dev/null 2>&1 || die "gh 还没有登录,先跑:gh auth login"

newest() { ls -t "$1"/AuthKey_*.p8 2>/dev/null | head -n 1 || true; }
file=$(newest "$HOME/Downloads")
[ -n "$file" ] || file=$(newest "$keys")
[ -n "$file" ] || die "下载资料夹里没有 AuthKey_*.p8。先在 App Store Connect > Users and Access > Integrations 下载(只能下载一次)。"
grep -q "BEGIN PRIVATE KEY" "$file" || die "这个文件不像是 Apple 的钥匙:$file"

name=$(basename "$file")
key_id=${name#AuthKey_}
key_id=${key_id%.p8}
key_id=${key_id%% *}
[[ $key_id =~ ^[A-Z0-9]{10}$ ]] || die "文件名里的 Key ID 不对:$name"
echo "找到钥匙:$file(Key ID $key_id)"

printf 'Issuer ID(钥匙列表上面那一长串,不是秘密):'
read -r issuer || die "没有读到 Issuer ID。"
printf 'Team ID(developer.apple.com > Membership,10 个字,不是秘密):'
read -r team || die "没有读到 Team ID。"
echo
[[ $issuer =~ ^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$ ]] || die "Issuer ID 的样子不对(应该是 8-4-4-4-12)。"
[[ $team =~ ^[A-Z0-9]{10}$ ]] || die "Team ID 的样子不对(10 个大写字母或数字)。"

if [ "$apply" = 0 ]; then
  cat <<PLAN

这只是计划,还没有改任何东西。加 --apply 才会做:
 1. 在 GitHub 的 $repo 建环境 $env_name,只准 main 分支用
 2. 存 4 个秘密:APPLE_TEAM_ID、ASC_KEY_ID、ASC_ISSUER_ID、ASC_KEY_P8
 3. 把钥匙搬到 $keys/AuthKey_$key_id.p8,只有你能读
PLAN
  exit 0
fi

api="repos/$repo/environments/$env_name"
echo "1. 建环境 $env_name(只准 main)"
printf '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' |
  gh api --method PUT "$api" --input - >/dev/null || die "建环境失败。"
branches=$(gh api "$api/deployment-branch-policies" --jq '.branch_policies[].name') || die "读不到分支限制。"
if ! grep -qx main <<<"$branches"; then
  gh api --method POST "$api/deployment-branch-policies" -f name=main -f type=branch >/dev/null || die "加 main 限制失败。"
fi
others=$(gh api "$api/deployment-branch-policies" --jq '.branch_policies[].name' | grep -vx main || true)
[ -z "$others" ] || die "环境 $env_name 还准许别的分支:$others。到 GitHub > Settings > Environments 删掉,再跑一次。秘密还没有存。"

echo "2. 存 4 个秘密"
put() { gh secret set "$1" --repo "$repo" --env "$env_name" >/dev/null || die "存 $1 失败。钥匙还在原来的地方,修好后再跑一次。"; }
printf '%s' "$team" | put APPLE_TEAM_ID
printf '%s' "$key_id" | put ASC_KEY_ID
printf '%s' "$issuer" | put ASC_ISSUER_ID
put ASC_KEY_P8 <"$file"

stored=$(gh secret list --repo "$repo" --env "$env_name" | awk '{print $1}')
for n in APPLE_TEAM_ID ASC_KEY_ID ASC_ISSUER_ID ASC_KEY_P8; do
  grep -qx "$n" <<<"$stored" || die "GitHub 上看不到 $n。钥匙没有搬走,再跑一次。"
done

echo "3. 收好钥匙"
mkdir -p "$keys"
chmod 700 "$HOME/.appstoreconnect" "$keys"
target="$keys/AuthKey_$key_id.p8"
[ "$file" = "$target" ] || mv -f "$file" "$target"
chmod 600 "$target"
echo "做好了。钥匙现在在 $target"
echo "这个文件 Apple 不给下载第二次,请另外备份一份到离线的地方。"
