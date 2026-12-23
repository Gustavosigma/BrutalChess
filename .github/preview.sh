set -x
mkdir -p shots; adb root; sleep 3; adb wait-for-device
adb install p.apk; P=app.brutalchess.game; adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb logcat -c
msg(){ adb shell "am broadcast -a com.google.android.c2dm.intent.RECEIVE -n $P/com.google.firebase.iid.FirebaseInstanceIdReceiver --es google.message_id $1 --es from 1 --es rich 1 --es type $2 --es fromUid $3 --es route amigos --es title '$4' --es name '$5' --es body '$6' --es photo '$7'"; sleep 4; }
adb shell am start -n $P/.PreviewActivity; sleep 5; adb shell input keyevent HOME
sleep 2; adb shell cmd statusbar expand-notifications; sleep 5; adb exec-out screencap -p > shots/an.png
adb shell uiautomator dump /sdcard/a.xml; adb shell cat /sdcard/a.xml > shots/a.xml; adb shell cmd statusbar collapse; sleep 2
A=https://gustavosigma.github.io/BrutalChess/av
msg m1 message u1 Gustavo Gustavo 'Oi! Bora jogar?' $A/lia_n.webp
msg m2 message u1 Gustavo Gustavo 'Te espero na sala' $A/lia_n.webp
msg m3 challenge u2 'Nina desafiou você' Nina 'Toque para ver o convite de partida.' ''
adb shell cmd statusbar expand-notifications; sleep 3; adb exec-out screencap -p > shots/dark0.png
adb shell cmd uimode night yes; sleep 3; adb exec-out screencap -p > shots/dark1.png
adb shell dumpsys notification --noredact | grep -A60 "pkg=$P" > shots/dump.txt
adb shell uiautomator dump /sdcard/u.xml; adb shell cat /sdcard/u.xml > shots/u.xml
adb shell input tap $(python3 .github/preview.py); sleep 9; adb exec-out screencap -p > shots/tap.png
adb logcat -d | grep -iE "AndroidRuntime|$P|FirebaseMessaging|RemoteViews" | tail -150 > shots/log.txt
set +x
bad=0; need(){ if ! grep -qE "$2" "$1"; then echo "::error::faltou $3"; bad=1; fi; }
need shots/u.xml 'text="Gustavo"' 'nick na notificacao'
need shots/u.xml 'Te espero na sala' 'texto da mensagem'
need shots/u.xml 'Nina desafiou' 'desafio'
need shots/a.xml 'text="Raio-X"' 'titulo da analise'
need shots/a.xml 'text="42%"' 'porcentagem da analise'
need shots/dump.txt 'MessagingStyle' 'estilo de conversa'
need shots/dump.txt 'android.largeIcon=Icon|largeIcon=Icon' 'foto grande'
need shots/dump.txt 'DecoratedCustomViewStyle' 'barra propria'
if adb logcat -d | grep -A3 'FATAL EXCEPTION' | grep -q "$P"; then echo '::error::o app fechou com erro'; bad=1; fi
adb shell dumpsys activity activities | grep -E 'ResumedActivity' | grep -q "$P" || { echo '::error::toque nao abriu o app'; bad=1; }
echo "::notice::na tela com a analise: $(grep -oE 'text="[^"]+"' shots/a.xml | tr '\n' ' ' | cut -c1-600)"
echo "::notice::erros: $(adb logcat -d | grep -iE 'inflat|RemoteViews|Bad notification|ForegroundServicePlugin' | cut -c1-220 | tail -4 | tr '\n' ' ')"
exit $bad
