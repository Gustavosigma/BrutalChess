set -x
mkdir -p shots; adb root; sleep 3; adb wait-for-device
adb install p.apk; P=app.brutalchess.game; adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb logcat -c
msg(){ adb shell "am broadcast -a com.google.android.c2dm.intent.RECEIVE -n $P/com.google.firebase.iid.FirebaseInstanceIdReceiver --es google.message_id $1 --es from 1 --es rich 1 --es type $2 --es fromUid $3 --es route amigos --es title '$4' --es name '$5' --es body '$6' --es photo '$7'"; sleep 4; }
adb shell am start -n $P/.PreviewActivity; sleep 5; adb shell input keyevent HOME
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
exit 0
