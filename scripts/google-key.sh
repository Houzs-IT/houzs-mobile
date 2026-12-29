#!/usr/bin/env bash
# Play Console「use an existing app signing key」:用 Google 的 pepk 工具把我们的签名钥匙加密打包。
#   bash scripts/google-key.sh <app>        例如:bash scripts/google-key.sh hookka-worker
# 之前要做的:在 Play Console 那个 app 的页面下载 pepk.jar 和加密公钥(.pem),放在下载资料夹。
# 密码从 signing/keystore.properties 读,不显示,也不放进指令里(进程列表看不到);
# 由 expect 在 pepk 问密码时打进去。用真的 pepk 还没有试过。
set -euo pipefail

die() { echo "停下来:$*" >&2; exit 1; }
here=$(cd "$(dirname "$0")/.." && pwd -P)
app=${1:-}
[ -n "$app" ] && awk -F'\t' -v a="$app" '$1 == a { found = 1 } END { exit !found }' "$here/apps.tsv" ||
  die "请写是哪一个 app:$(cut -f1 "$here/apps.tsv" | tr '\n' ' ')"

props="$HOME/Desktop/houzs-mobile/signing/keystore.properties"
[ -f "$props" ] || die "找不到 $props"

newest() { ls -t "$@" 2>/dev/null | head -n 1 || true; }
jar=$(newest "$HOME"/Downloads/pepk*.jar)
[ -n "$jar" ] || die "下载资料夹里没有 pepk.jar。到 Play Console 那个 app 的 App signing 页面下载。"
pub=$(newest "$HOME"/Downloads/*encryption*key*.pem)
[ -n "$pub" ] || die "下载资料夹里没有加密公钥(encryption_public_key.pem)。同一个页面下载。"

command -v expect >/dev/null || die "这台电脑没有 expect。"
java=""
for c in "${JAVA_HOME:+$JAVA_HOME/bin/java}" /opt/homebrew/opt/openjdk@21/bin/java /opt/homebrew/opt/openjdk/bin/java "$(command -v java || true)"; do
  [ -n "$c" ] && "$c" -version >/dev/null 2>&1 && { java=$c; break; }
done
[ -n "$java" ] || die "找不到 Java。"

out_dir=${GOOGLE_KEY_OUT:-$HOME/Desktop/上架资料/google-key}
mkdir -p "$out_dir"
out_dir=$(cd "$out_dir" && pwd -P)
case "$out_dir/" in "$here"/*) die "输出的资料夹不可以在代码库里面。" ;; esac
out="$out_dir/$app-pepk.zip"
rm -f "$out"

echo "app:$app"
echo "pepk:$jar"
echo "公钥:$pub"

PROPS="$props" JAVA_BIN="$java" JAR="$jar" PUB="$pub" OUT="$out" expect -f - <<'TCL' || die "pepk 没有成功(上面是它说的话)。"
log_user 0
set timeout 120
fconfigure stdout -encoding utf-8
# keystore.properties: key=value, with Java's backslash escapes for \ : = and space.
set f [open $env(PROPS) r]
fconfigure $f -encoding utf-8
foreach line [split [read $f] "\n"] {
  set line [string trimright $line "\r"]
  if {[regexp {^\s*([^#!=:\s]+)\s*[=:]\s*(.*)$} $line -> k v]} {
    set p($k) [regsub -all {\\(.)} $v {\1}]
  }
}
close $f
foreach k {storeFile storePassword keyAlias keyPassword} {
  if {![info exists p($k)] || $p($k) eq ""} { puts "keystore.properties 少了 $k"; exit 1 }
}
set store $p(storeFile)
if {[file pathtype $store] ne "absolute"} { set store [file join [file dirname $env(PROPS)] $store] }
if {![file exists $store]} { puts "找不到 keystore 文件:$store"; exit 1 }

spawn -noecho $env(JAVA_BIN) -jar $env(JAR) --keystore=$store --alias=$p(keyAlias) --output=$env(OUT) --include-cert --rsa-aes-encryption --encryption-key-path=$env(PUB)
set said ""
set asked 0
expect {
  -nocase -re {[^\r\n]*password[^\r\n]*:[ \t]*} {
    set prompt [string tolower $expect_out(0,string)]
    append said $expect_out(buffer)
    incr asked
    if {$asked > 2} { set failed "pepk 问了第三次密码,大概是密码不对。" } else {
      # "store" first: a prompt for the store may also say "keystore".
      if {[string match *store* $prompt]} { set secret $p(storePassword) } elseif {[string match *key* $prompt] || $asked == 2} { set secret $p(keyPassword) } else { set secret $p(storePassword) }
      send -- "$secret\r"
      exp_continue
    }
  }
  timeout { set failed "等了两分钟 pepk 没有反应。" }
  eof { append said $expect_out(buffer) }
}
# Whatever it printed, with the passwords blanked in case it echoed them.
set said [string map [list $p(storePassword) **** $p(keyPassword) **** "\r" ""] $said]
puts [string trim $said]
if {[info exists failed]} { puts $failed; exit 1 }
set status [wait]
exit [lindex $status 3]
TCL

[ -s "$out" ] || die "没有生出 zip 文件。"
chmod 600 "$out"
echo "做好了:$out"
echo "在 Play Console 同一个页面上传这个 zip。上传完就可以删掉。"
