# Ham screen drawings

Proposals for the ham operator screens of this front end, made on 2027-01-01.

**Every picture here is a drawing. None of it is built, and no program code in this repository was changed for it.** The text on the drawn screens is proposed screen wording, not a tested claim about what a station does. All call signs are invented (style QQ9AAA1), and the names, times and signal figures are made up.

## Latest

| Picture | What it shows |
|---|---|
| [12-start-v5.png](12-start-v5.png) | Start: the stations you can hear, and four buttons for the picked station: Call (with an optional short text), Text, File, Voice clip. Station to station, no routing. |
| [13-file-voice-v5.png](13-file-voice-v5.png) | The File and Voice clip sheets. |

## Superseded

Kept for the record in [superseded/](superseded/). Do not build from these.

| Pictures | Why superseded |
|---|---|
| 4, 5, 6 (second drawings) | Left the chat line out and described acknowledgements wrongly. |
| 7, 8, 9 (third drawings) | Put Chat and Orderwire up front as ham buttons. Orderwire is a compatibility layer for message machines, not a ham feature. |
| 10, 11 (fourth drawings) | Call with a short text, and Message. Replaced by 12 and 13, which add File and Voice clip. |

The first drawings (1 to 3) and the captures of today's screen that stood above each drawing are not here: the captures show the test stub's call signs, which are not in the invented style.

## What was checked behind drawings 12 and 13

At the candidate 13 pins, the core was assembled from the pinned repositories and run as two stations back to back (`appliance-core --loopback-pair`), with the amateur service table, empty station books and no routes. There is no radio, modem, ALE or station controller in that mode, so this says nothing about the air.

| | Result |
|---|---|
| Text | Ran: sent, received, acknowledged. |
| File | Ran: sent, received, the same bytes read back, acknowledged. |
| Voice clip | Ran: refused in that mode ("transport selection requires the station controller"). Not run end to end. |
| Call with a short text | Read in source only. Not run. |

Found on the way: each station needs its own call saved for the service first; an address that is not in the station book needs the service named; the ACP 127 form needs a routing indicator, which a screen would have to fill in.

The scripts are in [probe/](probe/): `call.py` (one request to the core), `probe.py` and `probe2.py` (the sends). They expect the two stations on ports 4100 and 4101.

## Making the pictures again

From [tools/](tools/): `python3 gen5.py`, then `node render.cjs` (needs Playwright). The pages and pictures are written to `tools/out/`. `gen.py`, `gen3.py`, `gen4.py` and `gen5.py` hold the second to fifth drawings; each imports the one before it.
