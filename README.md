# Read the Air · live demo

**Open the demo:** https://xuzhengyang035-svg.github.io/read-the-air-demo/

A browser demo of [Read the Air](https://github.com/xuzhengyang035-svg/read-the-air), a Chrome extension that reads the emotion behind a message, suggests replies, and keeps the words you typed and then deleted.

Nothing to install: the right-hand panel is the real extension side panel, running in the page with a stand-in for the `chrome.*` APIs. The other person's messages are scripted.

## How to use it
- **Text chat** (`demo-en/`): pick a scene at the top (1 Presentation, 2 Venting, 3 The band), then press **→ B's next message**. The panel reads each message and offers replies; click one to put it in the chat box. Type, then delete, to see drafts kept in **Unsent**.
- **Voice call** (`demo-en/call.html`): a simulated call showing what the extension notices when you're not typing: things you started to say and took back, long silences, and the other person's tone.
- **Sense**: the camera page works with your own webcam (processed locally in the browser, nothing is uploaded).

Voices in the call demo are synthesized with Microsoft text-to-speech.

## Contents
```
index.html      redirects to demo-en/
demo-en/        demo pages and scripted conversations
extension/      copy of the extension's side panel, libraries and face models (from the main repo)
```
