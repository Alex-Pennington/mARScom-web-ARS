# Candidate 12 release notes (unpublished draft)

> **Unpublished draft. There is no `candidate-12` tag and no release.** These notes were written on 2027-01-01 for a tag that was then not made: the team decided to tag a later candidate instead. Where the text says "this tag", no such tag exists. The install paragraph was removed. Kept here only so the text is not lost.

Candidate 12 is the version that the [roadmap](https://github.com/Alex-Pennington/mARScom/blob/main/ROADMAP.md) (step 2) names as the tested version on 2027-01-01. This tag gives it a fixed name, so that other programmers know what to build against. It is a pre-release. There is no release for general use yet.

## What to build against

This tag is index commit `495d6b6b2aac39693c8adc2c61086a4046cfc9fc`. Its `station-pins.txt` selects one commit of each child repository:

| Repository | Commit |
|---|---|
| mARScom-contracts | `839d7be813326afcd843313451bbc2e283789def` |
| mARScom-station | `9dcfd5e77c6b88cfd1ef71adda8b8f0317e7d920` |
| mARScom-web | `ea68ebd6abc346cdaca9f2ee0f917460a0282edc` |
| mARScom-network | `6750ad01f3143975b80cafd2053b0ec9abc3bb72` |
| mARScom-apps | `2f736c919c316416ea444131758dded96be08850` |
| mARScom-link | `91a129c757206a1df098b42a88dec5fc36feeb6c` |
| mARScom-modem | `72a898d52a8a1a57498c37c11ad4fbe145e53480` |
| mARScom-audit | `a811e823dbfd97280f4f0e104e447ecaf9e2aa6a` |
| mARScom-harness | `1f54b55a937c9547e30b9d3df825afe28e219af6` |

If you write a front end or another program that talks to the station, the line that matters most is **mARScom-contracts `839d7be`**. That is the interface between the front ends and the station.

The build receipt is `station-candidate.json` at this tag. It records station tree commit `8d4f53b2e71c0905ddc79b8bc600cf10faf07bfd`.

## What was tested

All tests ran on two development stations (Gangleri and Har) **into dummy loads**. Nothing in this test was on the air.

- T0 and T1 passed.
- T6 passed at its first run: all 27 station steps in one run on the two stations.
- After T6, one station was restarted and sent the first message. The other station had the exact text.
- An update from candidate 11 and a clean installation were made on virtual computers with Linux Mint 22.3 and a simulated radio.
- Unit group: 28 of 29 targets passed. One target is not complete.

## What was not tested

MELPe voice (it is not installed), payload modes other than 600S, 75S, 75L and 1200S, a first message on a real station with EMCON released before, a complete Station Setup on a computer with a real radio, a radio with separate adapters for control and PTT, the 29 radio models, Ubuntu 24.04, and an installation with a monitor.

The roadmap has the full results, the changes in candidate 12 and the known limits.
