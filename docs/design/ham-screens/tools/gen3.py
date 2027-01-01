from gen import *
LINK='<span class="pill g">Linked with QQ9BBB2 on 14ALE-DATA</span>'
def act(b, cls, txt): return '<span class="btn %s" style="justify-content:center">%s</span><span class="s d">%s</span>'%(cls,b,txt)
rows=''
for c,n,b,sc,ch,ago,cnt,sel,ln in [('QQ9BBB2','Tom',4,'24','14BALE','28 s ago','41',True,'Linked 3 min'),('QQ9CCC3','',3,'19','14BALE','15 min ago','12',False,''),('QQ9DDD4','Net control',2,'14','07DALE','50 min ago','6',False,''),('QQ9EEE5','',1,'9','03DALE','3 h ago','2',False,'')]:
    rows+='<div class="row %s" style="grid-template-columns:230px 110px 100px 120px 1fr"><span><span class="m b" style="font-size:19px">%s</span> <span class="d s">%s</span></span><span style="display:flex;gap:8px;align-items:center">%s<span class="d s">%s/30</span></span><span class="m s">%s</span><span class="d s">%s</span><span class="s %s">%s</span></div>'%('sel' if sel else '',c,n,bars(b),sc,ch,ago,'g b' if ln else 'd',ln or cnt+' times today')
T=lambda t,hot=False:'<span class="tag" %s>%s</span>'%('style="background:#ffc252;color:#152026"' if hot else '',t)
start=head('Start',LINK)+'''<main style="grid-template-columns:730px 1fr">
<div class="p"><h1>Stations you can hear</h1><p class="d s">Kept by the station while it scans, whether you are here or not.</p>
<div class="row d" style="grid-template-columns:230px 110px 100px 120px 1fr;height:26px;font-size:13.5px"><span>Call sign</span><span>Signal</span><span>Channel</span><span>Last heard</span><span></span></div>%s
<div class="sp"></div><h2 style="margin-top:6px">Came in</h2>
<div class="thin"><span class="d">08:44</span><span>%s</span><span><span class="m b">QQ9BBB2</span> QRU? <span class="d">acknowledged by your station</span></span></div>
<div class="thin"><span class="d">08:41</span><span>%s</span><span><span class="m b">QQ9BBB2</span> ARE YOU ON FOR THE NET TONIGHT</span></div>
<div class="thin"><span class="d">03:51</span><span>%s</span><span><span class="m b">QQ9CCC3</span> Antenna notes, with a file <span class="d">signature good</span></span></div>
<p class="s d">An orderwire line from another station is not stored. It can only be read in the raw receive log.</p>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p"><div style="display:flex;gap:12px;align-items:baseline"><span class="m b" style="font-size:28px">QQ9BBB2</span><span class="g s">Linked for 3 min on 14ALE-DATA. You called.</span></div>
<div style="display:grid;grid-template-columns:150px 1fr;gap:10px 14px;align-items:center">%s%s%s%s</div></div>
<div class="p"><h2>Automatic answers <span class="g">ON</span></h2>
<p class="s d">While this is on, your station acknowledges what it receives, and your orderwire lines can go. While it is off, both wait, and the other station sees no acknowledgement.</p></div>
<div class="p"><h2>Not linked</h2><div style="display:grid;grid-template-columns:150px 1fr;gap:10px 14px;align-items:center">%s</div>
<p class="s d">Chat and messages still go without a link. Their station acknowledges them; the link adds its own confirmation.</p></div>
</div></main>'''%(rows,T('CHAT'),T('TEXT IN A CALL'),T('MESSAGE',True),
 act('Chat','pri','One line. Stored and tracked like a short message.'),act('Message','','Full text, can carry a file. Signed, stored and tracked.'),act('Orderwire','','One line to the operator, ahead of other traffic. Not stored, no result shown.'),act('End link','','Signs off and goes back to scanning.'),
 act('Call','','Links on a channel for that station. A text of 90 characters can ride in the call: the station accepts it, the screen does not offer it yet.'))+foot([('Up/Down','Pick a station'),('t','Chat'),('m','Message'),('w','Orderwire'),('c','Call'),('Enter','Traffic'),('F8','Station setup')])
page('7-start-v3','','Start: today, run as an amateur station (test data)','Start: third drawing (nothing built)','Chat, Message and Orderwire are three buttons because the station treats them three ways.',start)

def kind(name,txt,sel=False): return '<div class="p" style="gap:4px;padding:12px 14px;%s"><span class="b %s">%s</span><span class="s %s">%s</span></div>'%('border-color:#ffc252;outline:1px solid #ffc252' if sel else '','a' if sel else '',name,'' if sel else 'd',txt)
send=head('To QQ9BBB2',LINK)+'''<main style="grid-template-columns:1fr 400px">
<div style="display:flex;flex-direction:column;gap:14px">
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">%s%s%s%s</div>
<div style="display:grid;grid-template-columns:60px 1fr;gap:12px;align-items:start">
<span class="d" style="padding-top:12px">To</span><div class="in m b">QQ9BBB2 <span class="g s" style="font-family:Plex;font-weight:400">Tom. Linked now.</span></div>
<span class="d" style="padding-top:12px">Line</span><div class="in">Yes, on at 0100. Bringing the Pi station.</div></div>
<div style="display:flex;gap:16px;align-items:center;padding-left:72px"><span class="btn pri" style="min-width:150px;justify-content:center">Send</span><span class="s d">Your call sign and the time are added for you.</span></div>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p" style="border-color:#77e797"><h2>How this chat line will go</h2>
<div class="step"><span class="dot no"></span><span>You answer yes to transmit.</span></div>
<div class="step"><span class="dot no"></span><span>Their station acknowledges it by itself.</span></div>
<div class="step"><span class="dot no"></span><span>You are linked, so the link also confirms delivery.</span></div>
<div class="step"><span class="dot no"></span><span class="d">The operator may send a receipt.</span></div></div>
<div class="p"><h2>If nothing comes back</h2><p class="s d">It shows "No acknowledgement". It is not sent again by itself, because every transmission needs your yes. "Send again" is one key.</p></div>
<div class="p"><h2>The same line as orderwire</h2><p class="s d">It goes when automatic answers are on. Nothing is stored and no result comes back to this screen.</p></div>
</div></main>'''%(kind('Chat','One line. Stored at both ends, acknowledged, tracked.',True),kind('Message','Any length, can carry a file. Signed, stored, acknowledged, tracked.'),kind('Orderwire','One line, up to 512 characters, to one station or everyone. Goes ahead of traffic. Not stored.'),kind('Text in a call','90 characters, capitals and digits. Rides in the call itself. Not offered by the screen yet.'))+foot([('Ctrl+Enter','Send'),('Alt+1 2 3','Kind'),('Esc','Back')])
page('8-send-v3','','New message: today, run as an amateur station (test data)','Send something: third drawing (nothing built)','Chat is a short message in the same store. Orderwire is the one that is not stored.',send)

def item(tag,hot,call,subj,when,state,cls,sel=False,arrow='from'):
    return '<div class="row %s" style="grid-template-columns:1fr;height:auto;padding:9px 12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span>%s <span class="d s">%s</span> <span class="m b">%s</span></span><span class="d" style="font-size:13px">%s</span></div><div class="s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">%s</div><div><span class="pill %s">%s</span></div></div>'%('sel' if sel else '',T(tag,hot),arrow,call,when,subj,cls,state)
box=head('Traffic')+'''<main style="grid-template-columns:350px 1fr 320px">
<div class="p" style="padding:12px;gap:6px"><h1 style="margin:4px 6px">Traffic</h1><p class="d s" style="margin:0 6px 4px">Chat lines and messages, one list.</p>%s</div>
<div class="p"><div style="display:flex;align-items:baseline;gap:12px">%s<span class="d">to</span><span class="m b" style="font-size:24px">QQ9BBB2</span><span class="d s">Tue 22:14 UTC</span><span class="sp"></span><span class="pill g">Delivered</span></div>
<div class="in" style="font-size:17px;line-height:1.45">Thanks. Running the Pi station unattended this week. Antenna notes attached.<br><span class="a s">antenna-notes.txt, 1.2 kB</span></div>
<h2 style="margin-top:4px">What happened to it</h2>
<div class="step"><span class="dot"></span><span>You answered yes to transmit <span class="d">22:14:02</span></span></div>
<div class="step"><span class="dot"></span><span>Sent on 14ALE-DATA <span class="d">22:14:09</span></span></div>
<div class="step"><span class="dot"></span><span>Acknowledged by QQ9BBB2's station <span class="d">22:14:40</span></span></div>
<div class="step"><span class="dot"></span><span>Delivery confirmed by the link <span class="d">22:14:51</span></span></div>
<div class="step"><span class="dot no"></span><span class="d">Receipt from the operator: none yet.</span></div>
<div class="sp"></div><div style="display:flex;gap:12px"><span class="btn">Send again</span><span class="btn">Export</span></div></div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p"><h2>On one you receive</h2><table>
<tr><td style="width:100px">Signature</td><td class="g">good <span class="d">(messages only)</span></td></tr>
<tr><td>Heard on</td><td class="m">14ALE-DATA</td></tr><tr><td>Speed</td><td>600 bps, short</td></tr><tr><td>Quality</td><td>12 dB</td></tr><tr><td>On air</td><td>22:10:04 to 22:10:41</td></tr>
<tr><td>Your answer</td><td>acknowledged automatically</td></tr></table>
<div style="display:flex;gap:10px"><span class="btn pri">Reply</span><span class="btn">Send receipt</span></div></div>
<div class="p"><h2>Not in this list</h2><p class="s d">Orderwire lines: the ones you send are in the station log, the ones you receive only in the raw receive log. Texts in a call are in the call log.</p></div>
</div></main>'''%(item('CHAT',False,'QQ9BBB2','QRU?','08:44','New','a')+item('MESSAGE',True,'QQ9BBB2','Thanks. Running the Pi station…','Tue','Delivered','g',True,'to')+item('CHAT',False,'QQ9BBB2','Yes, on at 0100.','Tue','Acknowledged','g',False,'to')+item('MESSAGE',True,'QQ9CCC3','Antenna notes, with a file','03:51','Read','d')+item('CHAT',False,'QQ9EEE5','Try 07DALE after dark.','Mon','No acknowledgement','r',False,'to')+item('MESSAGE',True,'QQ9DDD4','Net roster','Mon','Waiting for your yes','a',False,'to'),T('MESSAGE',True))+foot([('Up/Down','Pick'),('r','Reply'),('k','Send receipt'),('n','New'),('Esc','Back')])
page('9-traffic-v3','','Received: today, run as an amateur station (test data)','Traffic: third drawing (nothing built)','Chat lines and messages share one store and one list. Each shows the confirmations the station really gets.',box)
