# mARScom Web ARS

The amateur radio edition of the [mARScom Web](https://github.com/Alex-Pennington/mARScom-web) operator screen. It is the same screen on the same contracts (core API, key tables, text tags and test ids), with a new default look, `slate`, in the style of the operator tutorials. The look is one entry in the sheet ([sheets/new/frame.json](sheets/new/frame.json), section `look`) and one block of [src/frame/frame.module.css](src/frame/frame.module.css). F12 still cycles to the amber, green and day themes, which are unchanged.

| Start | New message | Received |
| --- | --- | --- |
| ![The Start screen in the slate look](docs/screenshots/start.png) | ![The New message screen in the slate look](docs/screenshots/new-message.png) | ![The Received screen in the slate look](docs/screenshots/received.png) |

The screenshots show the test stub's sample stations at 1280x720.


The browser kiosk is the operator interface. React renders the screens, TypeScript handles commands and the application host in [Apps](https://github.com/Alex-Pennington/mARScom-apps) serves the built site and loopback WebSocket. Web owns neither radio control nor the decision to transmit.

| Area | Owner and checks |
| --- | --- |
| [Screens](src/screens), [sheet text](sheets), [kiosk](kiosk) | Keyboard, mouse, language, profiles and offline behavior |
| [Browser client](src/core) | Typed requests, response correlation, connection state and guide mirror |
| [Stub](e2e), [host](e2e-real), [two-station tests](e2e-roundtrip) | Isolate rendering, API integration and delivery respectively |
| [Operator tools](operator) | Compatibility overlay for terminal, CLI, tutorials, UI audits and tests. Paths are relative to the disposable station tree after staging. |
| [Verification](verification) | Source comparison, bundle hashes, isolated host runner and [results](verification/RESULTS.md) |

## The version to build against

This front end builds against one version of the mARScom suite. [contract-pin.json](contract-pin.json) names it.

| | Repository | Commit |
| --- | --- | --- |
| Suite version | [mARScom](https://github.com/Alex-Pennington/mARScom/tree/3ba011c0b80349999876d8ac8a965bcd5c0b1e07), candidate 13 | `3ba011c0b80349999876d8ac8a965bcd5c0b1e07` |
| Contract | [mARScom-contracts](https://github.com/Alex-Pennington/mARScom-contracts/tree/839d7be813326afcd843313451bbc2e283789def) | `839d7be813326afcd843313451bbc2e283789def` |
| Station programs | [mARScom-apps](https://github.com/Alex-Pennington/mARScom-apps/tree/97694d325dc38e0a39f3555e7667eb41755f9560) | `97694d325dc38e0a39f3555e7667eb41755f9560` |
| MARS front end | [mARScom-web](https://github.com/Alex-Pennington/mARScom-web/tree/232565e9250b303d8c341c697c8feeaef0577d2d) | `232565e9250b303d8c341c697c8feeaef0577d2d` |

Candidate 13 has no test result yet. It is on the index branch suite/pins-c13-0101, and contract-pin.json marks it `"tested": false`. If its test fails, the pin returns to candidate 12 (index `495d6b6b2aac39693c8adc2c61086a4046cfc9fc`), the version that the [roadmap](https://github.com/Alex-Pennington/mARScom/blob/main/ROADMAP.md) lists as tested. Both candidates pin the same contract commit. The index repository has no release tag yet, so go by the commit. The commits of the other programs are in station-pins.txt at the index commit.

The contract is the interface between a front end and the station. It does not change under a front end: the screens here may differ from mARScom-web as much as they need to, and the contract stays the same. Check out mARScom-contracts at the commit above, beside this checkout, and run

```sh
npm run contract-pin:check -- ../mARScom-contracts
```

The check warns when src/core/core-api.json is not the pinned file, when the contracts checkout is at another commit, and when the guide pages here differ from the guide hashes of the contract. `npm run build` runs the same check and only warns. Add `--strict` to make a warning an error. To move to a later version, change contract-pin.json and this table in one commit, run the sync scripts below, and repeat the checks.

State at this pin, checked 2027-01-01:

- The operator API (src/core/core-api.json) is the pinned file. `npm run core-api:check` passes against the pinned contract.
- The guide pages do not match. 36 of 47 pages in src/core/core-guide, and 36 of 47 in its ste directory, differ from the pinned guide hashes. They are the help text from candidate 11, where this repository left mARScom-web. The contract commit, and so its guide hashes, is the same in candidates 12 and 13. `npm run core-guide:check -- ../mARScom-apps` fails against the pinned mARScom-apps for the same reason. The check warns about this until the pages are brought up with core-guide:sync.
- src/confirm lacks two fixes that mARScom-web has had since candidate 12 (the typed check takes a value with lower-case letters, and a refusal is shown whole). They are screen behaviour, not part of the contract.

## Local development

Use Node 24, npm 11 and Python 3. Place mARScom-contracts, mARScom-apps, mARScom-station and mARScom-link beside this checkout, each at the commit that the version above pins. The simulator and link test helpers also accept absolute MARSCOM_STATION and MARSCOM_LINK paths. The production build uses only this checkout.

```sh
npm ci
npm run contract-pin:check -- ../mARScom-contracts
npm run core-api:check -- ../mARScom-contracts
npm run core-guide:check -- ../mARScom-apps
node scripts/gen-testids.mjs check
npm run build
npm test -- --maxWorkers=1
# Install Chromium with Playwright or set GALE_CHROME to the Chromium executable.
unset GALE_WEB_URL
GALE_TASK_WALK_CHECK=1 npm run test:e2e
```

For a reviewed contract change use the corresponding core-api:sync or core-guide:sync script with the same directory argument. Regenerate from Contracts v1 and the Apps guide, then review the diff and repeat the checks. After a UI change, run python3 -I tools/ui_audit/{vocab,naming,editable,keymap,simplecase}.py in the assembled station tree, with a phoenix_nest_mars clone in the home directory, and commit the ten files they write to docs/ui-review as [operator/docs/ui-review](operator/docs/ui-review). Serve dist through Apps. The CISA [field manuals](docs/references/cisa) are separate station resources at /references/ and are also served by the development server.

Use the [main index](https://github.com/Alex-Pennington/mARScom/blob/main/history/phases/PHASE7.md) for pinned assembly and integration commands. The [original development notes](docs/upstream.md) describe historical paths and host configurations. Never aim the mutating browser tests at a working station.

Derived from the Phase 6 assembled Greybeard web tree and the reconciled API and guide fixtures. [GPLv3](LICENSE). See the font and field manual notices in their respective directories.
