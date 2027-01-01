import base64, json, time
from call import call
A, B = 4100, 4101
def show(tag, r):
    print(tag, json.dumps({k: v for k, v in r.items() if k not in ('message', 'store_mode', 'confirm')})[:500])
def wait(id, secs=60):
    t = time.time() + secs
    a = b = {}
    while time.time() < t:
        a = call(A, cmd='get', id=id).get('messages', [{}])[0]
        rb = call(B, cmd='get', id=id)
        b = rb.get('messages', [{}])[0] if rb.get('ok') else {}
        if b.get('state') and a.get('state') in ('acked', 'failed', 'unacked'): break
        time.sleep(.3)
    print('   A state:', a.get('state'), '| B state:', b.get('state'), '| B sees from:', b.get('src'), '| service:', b.get('service') or b.get('world'))
ft = {'from': 'QQ9AAA1', 'to': 'QQ9BBB2'}
r = call(A, cmd='send', to='QQ9BBB2', service='amateur', body='HELLO, PLAIN SEND'); show('send (plain text)', r)
if r.get('ok'): wait(r['id'])
r = call(A, cmd='send_chat', to_station='QQ9BBB2', to='QQ9BBB2', service='amateur', text='HELLO BY CHAT LINE'); show('send_chat', r)
if r.get('ok'): wait(r['id'])
r = call(A, cmd='send_acp126', to_station='QQ9BBB2', service='amateur', **ft, text='HELLO BY ACP 126'); show('send_acp126', r)
if r.get('ok'): wait(r['id'])
r = call(A, cmd='send_acp127', to_station='QQ9BBB2', service='amateur', **ft, originator_ri='RXX', routing='RXX', text='HELLO BY ACP 127'); show('send_acp127 + made-up RI', r)
if r.get('ok'): wait(r['id'])
data = bytes(range(256)) * 2
r = call(A, cmd='send_file', to_station='QQ9BBB2', service='amateur', **ft, originator_ri='RXX', routing='RXX', text='A FILE', file_name='PROBE.BIN', file_b64=base64.b64encode(data).decode()); show('send_file + made-up RI', r)
if r.get('ok'):
    wait(r['id'], 120)
    g = call(B, cmd='get_file', id=r['id'])
    print('   B get_file:', g.get('ok'), g.get('name'), g.get('size'), 'bytes equal:', g.get('ok') and base64.b64decode(g['file_b64']) == data, g.get('error'))
for p in (A, B):
    show('status', {k: v for k, v in call(p, cmd='status').items() if k in ('station', 'queued', 'sent', 'acked', 'failed', 'unacked', 'received')})
show('book B after', call(B, cmd='book_list'))
