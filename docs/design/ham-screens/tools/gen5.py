from gen4 import *
def b(label, key, note, pri=False):
    return '<div style="display:flex;gap:12px;align-items:center"><span class="btn%s" style="min-width:150px;justify-content:center">%s</span><span class="s d">%s</span></div>' % (' pri' if pri else '', label, note)
start=head('Start',NOLINK)+'''<main style="grid-template-columns:660px 1fr">
<div class="p"><h1>Stations you can hear</h1><p class="d s">Kept by the station while it scans, whether you are here or not.</p>
<div class="row d" style="grid-template-columns:230px 110px 100px 120px 1fr;height:26px;font-size:13.5px"><span>Call sign</span><span>Signal</span><span>Channel</span><span>Last heard</span><span></span></div>%s
<div class="sp"></div><h2 style="margin-top:6px">Came in</h2>
<div class="thin"><span class="d">08:41</span><span>%s</span><span><span class="m b">QQ9BBB2</span> ARE YOU ON FOR THE NET TONIGHT</span></div>
<div class="thin"><span class="d">03:51</span><span>%s</span><span><span class="m b">QQ9CCC3</span> ANTENNA.PDF <span class="d">41 kB, complete</span></span></div>
<div class="thin"><span class="d">02:10</span><span>%s</span><span><span class="m b">QQ9DDD4</span> Voice clip <span class="d">12 s</span></span></div>
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<div class="p" style="gap:14px"><div style="display:flex;gap:12px;align-items:baseline"><span class="m b" style="font-size:28px">QQ9BBB2</span><span class="d s">Tom. Heard 28 s ago on 14BALE, 24/30.</span></div>
<p class="d s">Straight to this station. Nothing to set up, no network.</p>
%s%s%s%s</div>
<div class="p"><h2>What the station fills in for you</h2>
<p class="s d">Your call as the sender, the ARS service, the message heading and its addressing, the channel, and how the file or clip is packed. You pick the station and press a button.</p></div>
<div class="p"><h2>This station right now</h2>
<p class="s"><span class="g b">Call, Text, File</span> ready</p>
<p class="s"><span class="b" style="color:#ffbf4a">Voice clip</span> not ready: no voice coder installed</p></div>
</div></main>'''%(rows.replace('<span class="s g b">Linked 3 min</span>','<span class="s d">41 today</span>').replace(' times today',' today'),T('TEXT IN A CALL'),T('FILE',True),T('VOICE CLIP',True),
 b('Call','c','Links, with a short text if you like (90 characters). Works with other ALE programs.',True),
 b('Text','t','A message of any length. Their station acknowledges it.'),
 b('File','f','Any file. Checked complete on arrival.'),
 b('Voice clip','v','Record a short clip and send it as digital voice.'))+foot([('Up/Down','Pick a station'),('c','Call'),('t','Text'),('f','File'),('v','Voice clip'),('F8','Station setup')])
page('12-start-v5','','Start: today, run as an amateur station (test data)','Start: fifth drawing (nothing built)','Four buttons, station to station. No routing, no network to set up.',start)

send=head('Send to QQ9BBB2',NOLINK)+'''<main style="grid-template-columns:1fr 1fr">
<div class="p" style="gap:14px"><h1>File</h1>
<div class="in" style="display:flex;justify-content:space-between"><span class="m b">ANTENNA.PDF</span><span class="d s">41 kB</span></div>
<div class="in d" style="height:70px">Note to go with it (optional)</div>
<p class="s d">A long file goes in parts. Their station acknowledges each part; a part that is not acknowledged waits for your yes to go again.</p>
<div style="display:flex;gap:16px;align-items:center"><span class="btn pri" style="min-width:150px;justify-content:center">Send file</span><span class="btn">Choose another</span></div>
<div class="sp"></div><h2>After you send</h2>
<div class="step"><span class="dot ok"></span><span>Part 1 of 3 acknowledged</span></div>
<div class="step"><span class="dot ok"></span><span>Part 2 of 3 acknowledged</span></div>
<div class="step"><span class="dot no"></span><span class="d">Part 3 of 3 waiting for your yes</span></div>
</div>
<div class="p" style="gap:14px"><h1>Voice clip</h1>
<div class="in" style="display:flex;justify-content:space-between;align-items:center"><span><span class="b" style="color:#ff6b6b">&#9679;</span> Recorded 12 s</span><span class="d s">the station sets the longest clip</span></div>
<div style="display:flex;gap:16px;align-items:center"><span class="btn">Play back</span><span class="btn">Record again</span></div>
<p class="s d">Goes as digital voice in one transmission. A voice clip is not acknowledged and is not sent again: ask for a short text back if it matters.</p>
<div style="display:flex;gap:16px;align-items:center"><span class="btn pri" style="min-width:150px;justify-content:center">Send clip</span></div>
<div class="sp"></div><h2>When one comes in</h2>
<div class="thin" style="grid-template-columns:70px 1fr 120px"><span class="d">02:10</span><span><span class="m b">QQ9DDD4</span> Voice clip, 12 s</span><span class="btn" style="justify-content:center">Play</span></div>
</div></main>'''+foot([('Ctrl+Enter','Send'),('Esc','Back')])
page('13-file-voice-v5','','New message: today, the only way to send a file or clip is through this form','File and Voice clip: fifth drawing (nothing built)','Each is one button. The message form, heading and addressing stay out of sight.',send)
