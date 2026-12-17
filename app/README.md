# RIVA 0.7.1 · Windows x64 test build

Quit older RIVA instances first. Extract the complete Windows ZIP to a short local path and open RIVA-07/RIVA.exe. Keep the companion files together. This portable test build has no new installer or publisher signature. Keep Windows protection on. The source ZIP is for development.

## Quick start

1. Extract the complete portable package. Start RIVA.exe and select Skip setup for local commands.
2. Test your microphone, enable listening and say “Open Chrome”. Check the active window before giving another command.
3. Press Ctrl + Shift + X to stop. Use the AI panel only if you want model assistance.

## How a command runs

```mermaid
flowchart TD
  A[Microphone] --> B[Local speech recognition]
  B --> C[Command parser]
  T[Typed command] --> C
  C --> D{Request type}
  D -->|Built-in| E[Supported action]
  D -->|AI| F{Provider}
  F -->|Local| G[Ollama]
  F -->|Cloud| H[Ask before sending]
  H -->|Approved| I[Provider API]
  H -->|Declined| J[Stop]
  G --> K[Review response or plan]
  I --> K
  E --> L[Check required permissions]
  L -->|Allowed| M[Windows or browser action]
  L -->|Denied| J
  M --> N[Show status]
```

## Startup repair for 0.7.1

If Windows reports Cannot find module playwright-core, quit RIVA and merge the repair package's resources folder into RIVA-07, alongside RIVA.exe. Replace matching files and keep all other files. The repair restores the bundled browser library and defers loading it until a managed browser is needed. To roll back, extract the original ZIP into a different folder.

## First launch

Use the mic test for a three-second signal check, and listen for the speaker test tone. The mic is initially off. Tap AI later to change mode.

- Start without account or Skip setup turns off AI. Built-in commands and offline speech recognition are included. Online sites still require connectivity.
- Ollama · Free local AI has no per-request fee. Allow download and setup explicitly before RIVA checks the service, obtains an installer or requests a model. Cancel is the default. RIVA reuses a local non-cloud, non-embedding model where detected. Otherwise it requests qwen2.5:3b. Allow several GB and time. Windows may ask for approval. RIVA checks the installer signature and publisher. If blocked, use the official site and a trusted installation. For manual setup run ollama pull qwen2.5:3b and retry. Already started installers can continue if RIVA is closed. Ollama manages its own updates and background service.
- Choose OpenRouter Free, Gemini or a trusted OpenAI-compatible HTTPS endpoint ending in /chat/completions. Gemini and custom providers need your exact model ID. Check your quota and billing before use. Only use a key issued for the selected host. RIVA holds your own key in memory for this session. RIVA requests approval per external AI request. The request can include recent AI conversation, visible text from a shared window or selected code. The dialog may abbreviate long inputs. Decline for sensitive material. Internet and provider limits apply. RIVA does not include a key.
- Shared Windows logins share local preferences. Save only non-sensitive details. Remember my name is Alex, Remember my education BTech, Remember my music jazz and Forget my profile manage preferences and routines. Forget voice corrections clears separately learned phrases. Browser data, screenshots, saved projects and backups remain separate. Distribute the original ZIP only.

## Using RIVA

Enable the mic once. Enable Hey RIVA for local wake phrase filtering. A phrase opens an 18-second follow-up window. Speech is transcribed locally while listening. Stop listening turns the mic off until manually re-enabled. Use Ctrl + Shift + X for an immediate stop. Ctrl + Shift + Space toggles the panel. Use Commands for examples. Voice may mishear names or words. Check my PC checks the local setup.

- Open Chrome and Open GitHub request regular Chrome using its last used standard profile. If needed set RIVA_CHROME_PROFILE to a directory name such as Profile 2. The chosen profile must already be signed in. RIVA never copies browser credentials. WhatsApp Web automation, exploration, Edge automation and optional separate browser retry may use isolated sessions.
- Play a song on YouTube chooses a sample track. Play Ilahi on YouTube requests that search. Pause, Resume, Next song, Volume up, Volume down and Unmute are supported. A visible Pause control indicates player state. It cannot confirm sound at the speakers or exclude every ad or incorrect match.
- Try Close the app, New tab, Previous tab, Close tab, Copy, Paste, Undo, Redo, Start dictation, Click Save button. Verify the window before approval. Accessible buttons require one exact label. Dictation uses the clipboard temporarily. Focus and shortcut behavior depend on the target app. Bluetooth and Wi-Fi commands open settings pages.
- Start coding mode opens VS Code and GitHub. Save routine Study: Open Chrome; Open GitHub then Run routine Study. AI followed by your request explicitly uses the selected model for suggestions or questions. Review each plan. Cancel clears pending follow-up questions. Only supported actions execute.
- WhatsApp drafts need a separate Send button. Camera requires approval. Share screen offers a window or display and a local preview. Stop sharing ends it. Take a screenshot saves an image in Pictures. Debug my code reads visible text using Windows OCR. Fix it prompts for one saved source file up to 24 KB, requests a small AI correction, shows the change and writes a backup after approval. Save editor changes first. Optional Python or JS runs require separate approval and execute with your permissions. Run only trusted files.
- Make a 3D website for my shop named Orbit, products: Tea ₹50, Coffee ₹80. Or say Make a 3D portfolio, my name is Alex, education BTech. Provide missing business details or say Use sample content. RIVA writes a new folder under Documents / RIVA Projects. Three.js is an optional download. A CSS cube works offline. Review sample details. The generated storefront offers an enquiry list, without a payment backend. Preview and VS Code launches depend on local apps.

## Development

On x64 Windows with Node.js LTS and .NET Framework 4.8 development tools run npm.cmd ci, npm.cmd test and npm.cmd start. Source startup compiles the Windows bridge and prepares hashed Whisper speech assets, which may require downloads. This is independent of the optional Ollama setup. npm.cmd run test:browser requires Edge or RIVA_TEST_BROWSER pointing to Chromium. See TESTS.md.
