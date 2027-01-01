import base64, json, time
from call import call
A, B = 4100, 4101
def show(tag, r):
    print(tag, json.dumps({k: v for k, v in r.items() if k not in ('message', 'store_mode', 'confirm')})[:400])
for p in (A, B):
    q = call(p, cmd='emcon', on='N')
    show('emcon ask', q)
    show('emcon y', call(p, cmd='emcon', on='N', prepare_id=q['prepare_id'], confirm='Y'))
show('book A', call(A, cmd='book_list'))
def wait(id, secs=40):
    t = time.time() + secs
    a = b = None
    while time.time() < t:
        a = call(A, cmd='get', id=id).get('messages', [{}])[0]
        rb = call(B, cmd='get', id=id)
        b = rb.get('messages', [{}])[0] if rb.get('ok') else {}
        if b.get('state') and a.get('state') in ('acked', 'sent', 'delivered', 'failed', 'unacked'): break
        time.sleep(.3)
    print('   A state:', a.get('state'), '| B state:', b.get('state'), '| B from:', b.get('src'), '| transport:', a.get('transport'), a.get('payload_mode'))
    return a, b
# 1 text, minimal fields
r = call(A, cmd='send_acp127', to_station='QQ9BBB2', service='amateur', text='HELLO FROM A')
show('text minimal', r)
if not r.get('ok'):
    r = call(A, cmd='send_acp127', to_station='QQ9BBB2', service='amateur', **{'from': 'QQ9AAA1', 'to': 'QQ9BBB2'}, text='HELLO FROM A')
    show('text from/to', r)
if r.get('ok'):
    print(r['message']); wait(r['id'])
# 2 file
data = bytes(range(256)) * 2
r = call(A, cmd='send_file', to_station='QQ9BBB2', service='amateur', **{'from': 'QQ9AAA1', 'to': 'QQ9BBB2'}, text='A FILE', file_name='PROBE.BIN', file_b64=base64.b64encode(data).decode())
show('file', r)
if r.get('ok'):
    wait(r['id'], 90)
    g = call(B, cmd='get_file', id=r['id'])
    print('   B get_file:', g.get('ok'), g.get('name'), g.get('size'), g.get('ok') and base64.b64decode(g['file_b64']) == data, g.get('error'))
# 3 voice
codec2 = b"\xc0\xde\xc2\x01\x00\x08\x00\x01\x02\x03\x04"
melpe = b"MELP\x01\x01" + bytes((i * 23) % 256 for i in range(11))
for prof, clip in (('codec2-700c', codec2), ('melpe-1200', melpe)):
    r = call(A, cmd='send_voice', to='QQ9BBB2', service='amateur', profile=prof, clip_b64=base64.b64encode(clip).decode())
    show('voice ' + prof, r)
    if r.get('ok'):
        a, b = wait(r['id'])
        rb = call(B, cmd='list')
        print('   B list kinds:', [(m.get('id'), m.get('state'), m.get('payload_mode')) for m in rb.get('messages', [])][-3:])
show('status A', {k: v for k, v in call(A, cmd='status').items() if k in ('queued', 'sent', 'acked', 'failed', 'unacked', 'received')})
show('status B', {k: v for k, v in call(B, cmd='status').items() if k in ('queued', 'sent', 'acked', 'failed', 'unacked', 'received')})
