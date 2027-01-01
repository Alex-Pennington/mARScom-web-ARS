from gen3 import *
NOLINK='<span class="g">Listening on 11 channels</span>'
start=head('Start',NOLINK)+'''<main style="grid-template-columns:700px 1fr">
<div class="p"><h1>Stations you can hear</h1><p class="d s">Kept by the station while it scans, whether you are here or not.</p>
<div class="row d" style="grid-template-columns:230px 110px 100px 120px 1fr;height:26px;font-size:13.5px"><span>Call sign</span><span>Signal</span><span>Channel</span><span>Last heard</span><span></span></div>%s
<div class="sp"></div><h2 style="margin-top:6px">Came in</h2>
<div class="thin"><span class="d">08:41</span><span>%s</span><span><span class="m b">QQ9BBB2</span> ARE YOU ON FOR THE NET TONIGHT <span class="d">14BALE, 24/30</span></span></div>
<div class="thin"><span class="d">03:51</span><span>%s</span><span><span class="m b">QQ9CCC3</span> Antenna notes <span class="d">signature good</span></span></div>
<div class="thin"><span class="d">02:10</span><span>%s</span><span><span class="m b">QQ9DDD4</span> NET MOVES TO 07DALE AT 0300 <span class="d">07DALE, 14/30</span></span></div>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p" style="gap:12px"><div style="display:flex;gap:12px;align-items:baseline"><span class="m b" style="font-size:28px">QQ9BBB2</span><span class="d s">Tom. Heard 28 s ago on 14BALE, 24/30.</span></div>
<div style="display:flex;flex-direction:column;gap:6px"><span class="d s">Leave a short text with the call (optional)</span>
<div class="in m" style="display:flex;justify-content:space-between"><span>YES ON AT 0100 BRINGING THE PI STATION</span><span class="d s" style="font-family:Plex">38 of 90</span></div>
<span class="d s">Capitals, digits and simple punctuation. It shows on their screen even if nobody is there.</span></div>
<div style="display:flex;gap:12px;align-items:center"><span class="btn pri" style="min-width:150px;justify-content:center">Call</span><span class="s d">Links with QQ9BBB2. With nothing more sent, the link closes by itself after 30 s.</span></div>
</div>
<div class="p"><div style="display:flex;gap:12px;align-items:center"><span class="btn" style="min-width:150px;justify-content:center">Message</span><span class="s d">For anything longer. Stored, acknowledged by their station, can be relayed, and they can send a receipt.</span></div></div>
<div class="p"><h2>This station right now</h2>
<p class="s"><span class="g b">Calls and short texts</span> ready</p>
<p class="s"><span class="g b">Messages</span> ready: data modem running</p>
<p class="s"><span class="g b">Automatic answers</span> on: your station acknowledges messages it receives</p></div>
</div></main>'''%(rows.replace('sel" ','sel" ').replace('<span class="s g b">Linked 3 min</span>','<span class="s d">41 times today</span>'),T('TEXT IN A CALL'),T('MESSAGE',True),T('TEXT IN A CALL'))+foot([('Up/Down','Pick a station'),('c','Call'),('m','Message'),('Enter','Messages'),('F8','Station setup')])
page('10-start-v4','','Start: today, run as an amateur station (test data)','Start: fourth drawing (nothing built)','Two things to do with a station: call it, with a short text if you like, or send it a message.',start)

send=head('Message to QQ9BBB2',NOLINK)+'''<main style="grid-template-columns:1fr 400px">
<div style="display:flex;flex-direction:column;gap:14px">
<div style="display:grid;grid-template-columns:60px 1fr;gap:12px;align-items:start">
<span class="d" style="padding-top:12px">To</span><div class="in m b">QQ9BBB2 <span class="d s" style="font-family:Plex;font-weight:400">Tom. Heard 28 s ago on 14BALE.</span></div>
<span class="d" style="padding-top:12px">Text</span><div class="in" style="height:230px;line-height:1.45">Yes, I will be on at 0100 and I am bringing the Pi station this time.<br><br>The antenna notes you asked for: the feed point is at 9 m, the tuner sits at the base, and 07DALE has been the best channel after dark all week.</div></div>
<div style="display:flex;gap:16px;align-items:center;padding-left:72px"><span class="btn pri" style="min-width:150px;justify-content:center">Send</span><span class="btn">Hold for later</span></div>
<p class="d s" style="padding-left:72px">Goes as plain text from QQ9AAA1. Nothing else to pick.</p>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p" style="border-color:#77e797"><h2>How this message will go</h2>
<div class="step"><span class="dot no"></span><span>You answer yes to transmit.</span></div>
<div class="step"><span class="dot no"></span><span>Sent on the channel the station picks.</span></div>
<div class="step"><span class="dot no"></span><span>Their station acknowledges it by itself.</span></div>
<div class="step"><span class="dot no"></span><span class="d">If you are linked, the link confirms delivery too.</span></div>
<div class="step"><span class="dot no"></span><span class="d">The operator may send a receipt.</span></div></div>
<div class="p"><h2>If nothing comes back</h2><p class="s d">It shows "No acknowledgement" and is not sent again by itself, because every transmission needs your yes. "Send again" is one key.</p></div>
<div class="p"><h2>Short enough for a call?</h2><p class="s d">No: 215 characters, and a call text holds 90. Under 90, the screen offers "Send with a call instead".</p></div>
</div></main>'''+foot([('Ctrl+Enter','Send'),('Esc','Back')])
page('11-message-v4','','New message: today, run as an amateur station (test data)','Message: fourth drawing (nothing built)','One kind of message. The side panel says what will come back.',send)
