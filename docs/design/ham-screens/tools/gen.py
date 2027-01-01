import base64, pathlib
# Fonts come from this repository. Run from this folder: python3 gen5.py, then node render.cjs
F = pathlib.Path(__file__).resolve().parents[4]/'src/assets/fonts'
OUT = pathlib.Path(__file__).resolve().parent/'out'
OUT.mkdir(exist_ok=True)
def face(fam, w, f): return "@font-face{font-family:'%s';font-weight:%d;src:url(data:font/woff2;base64,%s)}" % (fam, w, base64.b64encode((F/f).read_bytes()).decode())
CSS = face('Plex',400,'IBMPlexSans-Regular.woff2')+face('Plex',600,'IBMPlexSans-SemiBold.woff2')+face('Mono',400,'IBMPlexMono-Regular.woff2')+face('Mono',600,'IBMPlexMono-Bold.woff2')+face('Barlow',700,'Barlow-Bold.woff2')+'''
*{box-sizing:border-box}body{margin:0;background:#fff;width:1280px;font-family:Plex,sans-serif}
.cap{font:700 28px Arial,sans-serif;color:#111;padding:18px 20px 14px}
.cap small{font:400 18px Arial,sans-serif;color:#444;display:block;margin-top:4px}
img{display:block;width:1280px}
.scr{background:#101719;color:#f6f5ed;font-size:17px;display:flex;flex-direction:column}
header{display:flex;align-items:center;gap:20px;padding:0 24px;height:60px;border-bottom:1px solid #364044;background:#0c1214}
.brand{font:700 24px Barlow}.ttl{font-size:20px;font-weight:600}.sp{flex:1}
.g{color:#77e797}.d{color:#a3b1b5}.a{color:#ffc252}.r{color:#ff8a75}.m{font-family:Mono,monospace}.b{font-weight:600}
main{display:grid;gap:20px;padding:20px 24px}
.p{background:#172124;border:1px solid #364044;border-radius:10px;padding:16px 18px;display:flex;flex-direction:column;gap:10px}
h1{margin:0;font-size:22px;font-weight:600}h2{margin:0;font-size:18px;font-weight:600}p{margin:0}
.s{font-size:14.5px}.btn{display:inline-flex;align-items:center;height:46px;padding:0 20px;border-radius:8px;font-weight:600;font-size:17px;border:1px solid #a3b1b5}
.pri{background:#ffc252;color:#152026;border:0}.off{border-color:#364044;color:#6f7f84}
.row{display:grid;align-items:center;padding:0 12px;height:50px;border-radius:8px}
.sel{background:#24333a;outline:2px solid #ffc252}
.pill{display:inline-block;border-radius:20px;padding:2px 10px;font-size:13px;font-weight:600;border:1px solid currentColor}
.tag{display:inline-block;border-radius:4px;padding:1px 7px;font:600 12px Mono,monospace;background:#364044;color:#f6f5ed;letter-spacing:.03em}
.in{background:#0c1214;border:1px solid #364044;border-radius:8px;padding:11px 14px;font-size:18px}
footer{display:flex;gap:24px;align-items:center;padding:0 24px;height:46px;border-top:1px solid #364044;color:#a3b1b5;font-size:14.5px}
kbd{font:600 13px Mono,monospace;background:#ffc252;color:#152026;border-radius:4px;padding:1px 6px}
.bars{display:inline-flex;align-items:flex-end;gap:3px;height:18px}.bars i{width:5px;border-radius:1px;background:#364044}.bars i.on{background:#77e797}
table{border-collapse:collapse;width:100%}td{padding:5px 10px 5px 0;vertical-align:top;font-size:15px}td:first-child{color:#a3b1b5;white-space:nowrap;width:150px}
.step{display:flex;gap:10px;align-items:baseline;font-size:15.5px}.dot{width:10px;height:10px;border-radius:50%;background:#77e797;display:inline-block;flex:none}.dot.no{background:transparent;border:2px solid #a3b1b5}
.thin{display:grid;grid-template-columns:64px 150px 1fr;gap:10px;font-size:15px;align-items:baseline;padding:5px 0;border-top:1px solid #2a3539}
'''
def bars(n): return '<span class="bars">'+''.join('<i class="%s" style="height:%dpx"></i>'%('on' if i<n else '',6+i*4) for i in range(4))+'</span>'
def head(t, link='<span class="g">Listening on 11 channels</span>'): return '<header><span class="brand">mARScom</span><span class="ttl">%s</span><span class="sp"></span>%s<span class="m b a">QQ9AAA1</span><span class="m d">08:55 UTC</span></header>'%(t,link)
def foot(items): return '<footer>'+''.join('<span><kbd>%s</kbd> %s</span>'%i for i in items)+'</footer>'
def page(name, today, todaycap, title, sub, body):
    # today and todaycap named a capture of the screen as it is now, shown above the drawing.
    # The captures are not in the repository, so a page is the drawing alone.
    (OUT/(name+'.html')).write_text('<!doctype html><meta charset="utf-8"><style>%s</style><div class="cap">%s<small>%s</small></div><div class="scr">%s</div>'%(CSS,title,sub,body))

# ---------- 1 START
H = [('QQ9BBB2','Tom',4,'24','14BALE','28 s ago','41',True,'Linked 3 min'),('QQ9CCC3','',3,'19','14BALE','15 min ago','12',False,''),('QQ9DDD4','Net control',2,'14','07DALE','50 min ago','6',False,''),('QQ9EEE5','',1,'9','03DALE','3 h ago','2',False,''),('QQ9FFF6','Saved, not heard yet',0,'','','never','0',False,'')]
rows=''
for c,n,b,sc,ch,ago,cnt,sel,ln in H:
    rows+='<div class="row %s" style="grid-template-columns:230px 110px 100px 120px 1fr"><span><span class="m b" style="font-size:19px">%s</span> <span class="d s">%s</span></span><span style="display:flex;gap:8px;align-items:center">%s<span class="d s">%s</span></span><span class="m s">%s</span><span class="d s">%s</span><span class="s %s">%s</span></div>'%('sel' if sel else '',c,n,bars(b),(sc+'/30') if sc else '',ch,ago,'g b' if ln else 'd',ln or (cnt+' times today' if cnt!='0' else ''))
start = head('Start','<span class="pill g">Linked with QQ9BBB2 on 14ALE-DATA</span>')+'''<main style="grid-template-columns:730px 1fr">
<div class="p"><h1>Stations you can hear</h1><p class="d s">Kept by the station while it scans, whether you are here or not.</p>
<div class="row d" style="grid-template-columns:230px 110px 100px 120px 1fr;height:26px;font-size:13.5px"><span>Call sign</span><span>Signal</span><span>Channel</span><span>Last heard</span><span></span></div>%s
<div class="sp"></div>
<h2 style="margin-top:6px">Came in</h2>
<div class="thin"><span class="d">08:41</span><span><span class="tag">WITH A CALL</span></span><span><span class="m b">QQ9BBB2</span> ARE YOU ON FOR THE NET TONIGHT</span></div>
<div class="thin"><span class="d">03:51</span><span><span class="tag" style="background:#ffc252;color:#152026">MESSAGE</span></span><span><span class="m b">QQ9CCC3</span> Antenna notes, with a file <span class="d">(signature good)</span></span></div>
<div class="thin"><span class="d">02:10</span><span><span class="tag">HEARD ON AIR</span></span><span class="d"><span class="m">QQ9DDD4</span> to everyone: NET MOVES TO 07DALE AT 0300</span></div>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p"><div style="display:flex;gap:12px;align-items:baseline"><span class="m b" style="font-size:28px">QQ9BBB2</span><span class="g s">Linked for 3 min on 14ALE-DATA. You called.</span></div>
<div style="display:grid;grid-template-columns:150px 1fr;gap:10px 14px;align-items:center">
<span class="btn pri" style="justify-content:center">Message</span><span class="s d">Kept on both ends. While linked, you are told when it arrives.</span>
<span class="btn" style="justify-content:center">Quick line</span><span class="s d">One line, sent now. Not kept, no confirmation.</span>
<span class="btn" style="justify-content:center">Voice clip</span><span class="s d">A short recording, sent as data.</span>
<span class="btn" style="justify-content:center">End link</span><span class="s d">Signs off and goes back to scanning.</span>
</div></div>
<div class="p"><h2>When you are not linked</h2>
<div style="display:grid;grid-template-columns:150px 1fr;gap:10px 14px;align-items:center">
<span class="btn" style="justify-content:center">Call</span><span class="s d">Links on the best channel for that station. You can add a short text of 90 characters that rides in the call itself.</span>
</div>
<p class="s d">A message sent with no link still goes, once, and you are not told whether it arrived.</p></div>
<div class="p"><h2>This station right now</h2>
<p class="s"><span class="g b">Calls and short texts</span> ready</p>
<p class="s"><span class="g b">Messages, quick lines, voice clips</span> ready: data modem running</p>
<p class="s d">On a station with no data modem, such as the Pi alone, the second line reads "not on this station" and those buttons are greyed.</p></div>
</div></main>'''%rows+foot([('Up/Down','Pick a station'),('m','Message'),('l','Quick line'),('c','Call'),('Enter','Mailbox'),('F8','Station setup')])
page('4-start-v2','','Start: today, run as an amateur station (test data)','Start: second drawing (nothing built)','What you can do with a station depends on whether you are linked and whether the data modem is running.',start)

# ---------- 2 COMPOSE
comp = head('To QQ9BBB2','<span class="pill g">Linked with QQ9BBB2 on 14ALE-DATA</span>')+'''<main style="grid-template-columns:1fr 400px">
<div style="display:flex;flex-direction:column;gap:14px">
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
<div class="p" style="gap:4px;padding:12px 14px"><span class="b">Short text with a call</span><span class="s d">90 characters, capitals and digits. Rides in the call. Works with no data modem.</span></div>
<div class="p" style="gap:4px;padding:12px 14px"><span class="b">Quick line</span><span class="s d">One line, up to 512 characters. To one station or everyone. Not kept.</span></div>
<div class="p" style="gap:4px;padding:12px 14px;border-color:#ffc252;outline:1px solid #ffc252"><span class="b a">Message</span><span class="s">Any length, can carry a file. Kept, signed, and tracked until it arrives.</span></div>
</div>
<div style="display:grid;grid-template-columns:60px 1fr;gap:12px;align-items:start">
<span class="d" style="padding-top:12px">To</span><div class="in m b">QQ9BBB2 <span class="g s" style="font-family:Plex;font-weight:400">Tom. Linked now.</span></div>
<span class="d" style="padding-top:12px">Text</span><div class="in" style="height:150px">Yes, I will be on at 0100. Bringing the Pi station this time. Antenna notes attached.</div>
<span class="d" style="padding-top:8px">File</span><div class="in s" style="padding:8px 14px">antenna-notes.txt <span class="d">1.2 kB</span></div>
</div>
<div style="display:flex;gap:16px;align-items:center;padding-left:72px"><span class="btn pri" style="min-width:150px;justify-content:center">Send</span><span class="btn">Hold for later</span></div>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p" style="border-color:#77e797"><h2>How this one will go</h2>
<p class="s">You are linked with QQ9BBB2, so it goes now and the link confirms delivery to their station.</p>
</div>
<div class="p"><h2>The same message with no link</h2>
<p class="s d">It goes once on the station's send channel. You see "Sent", and nothing more unless QQ9BBB2 sends a receipt. The screen offers "Call first" beside Send.</p></div>
<div class="p"><h2>The same words as a short text</h2>
<p class="s d">It fits: 85 of 90 characters. Lower case becomes capitals, and the file cannot go.</p></div>
</div></main>'''+foot([('Ctrl+Enter','Send'),('Alt+1 2 3','Kind'),('Alt+F','Attach a file'),('Esc','Back')])
page('5-send-v2','','New message: today, run as an amateur station (test data)','Send something: second drawing (nothing built)','Three kinds, each with its real limits. The side panel says what will happen before you press Send.',comp)

# ---------- 3 MAILBOX
def item(call, subj, when, state, cls, sel=False, arrow='from'):
    return '<div class="row %s" style="grid-template-columns:1fr;height:auto;padding:9px 12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span><span class="d s">%s</span> <span class="m b">%s</span></span><span class="d" style="font-size:13px">%s</span></div><div class="s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">%s</div><div><span class="pill %s">%s</span></div></div>'%('sel' if sel else '',arrow,call,when,subj,cls,state)
box = head('Mailbox')+'''<main style="grid-template-columns:330px 1fr 330px">
<div class="p" style="padding:12px;gap:6px"><h1 style="margin:4px 6px">Mailbox</h1><p class="d s" style="margin:0 6px 4px">Stored messages only.</p>%s</div>
<div class="p"><div style="display:flex;align-items:baseline;gap:12px"><span class="d">to</span><span class="m b" style="font-size:24px">QQ9BBB2</span><span class="d s">Tue 22:14 UTC</span><span class="sp"></span><span class="pill g">Delivered</span></div>
<div class="in" style="font-size:17px;line-height:1.45">Thanks. Running the Pi station unattended this week. Antenna notes attached.<br><span class="a s">antenna-notes.txt, 1.2 kB</span></div>
<h2 style="margin-top:4px">What happened to it</h2>
<div class="step"><span class="dot"></span><span>You pressed yes to transmit <span class="d">22:14:02</span></span></div>
<div class="step"><span class="dot"></span><span>Sent on 14ALE-DATA <span class="d">22:14:09</span></span></div>
<div class="step"><span class="dot"></span><span>Delivered to QQ9BBB2's station, confirmed by the link <span class="d">22:14:51</span></span></div>
<div class="step"><span class="dot no"></span><span class="d">Receipt from the operator: none yet. They send one by pressing "Got it".</span></div>
<div class="sp"></div>
<div style="display:flex;gap:12px"><span class="btn">Send again</span><span class="btn">Export</span></div></div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p"><h2>On a message you receive</h2><table>
<tr><td>Signature</td><td class="g">good: signed by QQ9BBB2</td></tr>
<tr><td>Heard on</td><td class="m">14ALE-DATA</td></tr>
<tr><td>Speed</td><td>600 bps, short interleave</td></tr>
<tr><td>Quality</td><td>12 dB</td></tr>
<tr><td>On air</td><td>22:10:04 to 22:10:41</td></tr>
<tr><td>Copy</td><td>every byte checked</td></tr></table>
<div style="display:flex;gap:10px"><span class="btn pri">Reply</span><span class="btn">Got it</span></div></div>
<div class="p"><h2>Not in the mailbox</h2>
<p class="s d">Short texts with a call and quick lines are not stored messages. They show on Start under "Came in", and in the station log, with the time, channel and signal only.</p></div>
</div></main>'''%(item('QQ9BBB2','Are you on for the net tonight?','08:44','New','a')+item('QQ9BBB2','Thanks. Running the Pi station…','Tue','Delivered','g',True,'to')+item('QQ9CCC3','Antenna notes, with a file','03:51','Read','d')+item('QQ9EEE5','Try 07DALE after dark.','Mon','Sent, not confirmed','d',False,'to')+item('QQ9DDD4','Net roster','Mon','Waiting for your yes','a',False,'to')+item('QQ9EEE5','Test 3','Sun','Failed: no link after 120 s','r',False,'to'))+foot([('Up/Down','Pick'),('r','Reply'),('k','Got it'),('n','New'),('Esc','Back')])
page('6-mailbox-v2','','Received: today, run as an amateur station (test data)','Mailbox: second drawing (nothing built)','Only stored messages live here, each with its real delivery state and how it was heard.',box)
