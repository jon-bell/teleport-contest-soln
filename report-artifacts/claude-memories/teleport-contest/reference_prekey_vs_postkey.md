---
name: prekey-vs-postkey-capture
description: "Pre-key vs post-key screen capture timing: C captures AFTER processing, JS captures BEFORE"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 601cba5a-36ed-4ff4-9696-86dd4cac2234
---

**Root cause of many screen mismatches**: C records screens AFTER each key is processed (at the nhgetch that reads the NEXT key, capturing the result of the PREVIOUS key's processing). JS captures BEFORE each key (at the preNhgetchHook). This creates a systematic 1-step offset for command result messages.

**Manifestations:**
- Dowhatis cursor autodescribe: "branch staircase up" appears 1 step late in JS
- Getlin character echo: "For what do you wish? r" appears 1 step late in JS
- More dismiss results: message after More dismiss appears 1 step late

**Workaround used for seed1150:** The `_resultMessage` mechanism carries a result from one rhack call to show at the NEXT nhgetch's prelude flush. Only works for top-level rhack nhgetch (not for embedded nhgetch in getlin, cursor loops, etc.).

**Worked for:**
- Food ration "You see here" messages (seed1150, seed0200)
- Combat "You kill" messages
- Weapon swap messages in doswapweapon

**Does NOT work for:**
- Getlin character echo (inside while loops)
- Cursor loop autodescribe (inside inner nhgetch loops)
- These require architectural changes to capture timing

**The _pendingAutoStr mechanism** (added to dowhatis cursor loop) partially addresses cursor autodescribe by carrying the previous direction's autodescribe to the next nhgetch. But doesn't fix instruction More timing or y/n timing.

**Why:** Fundamental architectural difference between C's tty (capture at nhgetch = post-previous-key state) and JS's preNhgetchHook (capture = pre-current-key state).
