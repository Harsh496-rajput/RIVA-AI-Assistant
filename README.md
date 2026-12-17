# RIVA AI Assistant

![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11-blue) ![Status](https://img.shields.io/badge/Status-Development%20Preview-orange) ![AI](https://img.shields.io/badge/AI-Local%20%2B%20Cloud-teal)

**Your voice. Your desktop. Your control.**

RIVA is a voice-first Windows desktop automation project designed to combine natural-language interaction, application control and optional AI-assisted coding.

## Download

The standalone Windows installer is pending publication. No verified public executable is available yet. Check [Releases](../../releases) for future builds.

## Features

| Area | Development preview capabilities |
|---|---|
| Voice | Hindi, English, Hinglish, continuous listening, spoken feedback |
| Desktop | Movable compact toolbar, visible cursor, app and window control |
| Browser | Existing Chrome profile, tab navigation, scrolling |
| Media | YouTube playback, pause, resume, volume |
| Productivity | Clipboard, undo/redo, files, folders, Windows settings |
| Communication | WhatsApp draft and recipient confirmation |
| Coding | Python and website projects, VS Code assistance |
| Vision | Camera capture and permission-based screen sharing |
| AI | Basic commands, optional local Ollama or cloud API |

These are development-preview capabilities; Windows hardware and third-party application compatibility require live validation.

## Architecture

```mermaid
flowchart TD
 A[Voice or typed input] --> B[Speech recognition and intent parsing]
 B --> C{AI mode}
 C -->|Basic| D[Command router]
 C -->|Ollama or cloud| E[AI planning]
 E --> D
 D --> F{Sensitive action?}
 F -->|Yes| G[User confirmation]
 F -->|No| H[Desktop action]
 G -->|Approved| H
 G -->|Cancelled| J[Feedback]
 H --> I[Result verification]
 I --> J[Voice and text feedback]
```

## Getting started

After an installer is published, download the Windows executable from Releases, run it and follow the setup wizard. Do not disable Windows security to run an unsigned build.

### AI modes

- **Basic:** no AI account or API key required.
- **Ollama:** local AI without per-request fees; model download and suitable hardware required.
- **Cloud:** bring your own API key; provider fees and internet requirements may apply.

### Example commands

| English | Hindi / Hinglish |
|---|---|
| Open GitHub in Chrome | Chrome mein GitHub kholo |
| Play music on YouTube | YouTube par gaana chalao |
| Stop song | Gaana band karo |
| Volume down | Volume kam karo |
| Open camera | Camera kholo |
| Close camera | Camera band karo |
| Open VS Code | VS Code kholo |
| Create a Python project | Python project banao |
| Stop listening | Sunna band karo |

## Privacy and safety

No personal identity should be bundled with a fresh installation. Keep API keys and local user data outside source control. Confirm external messages and destructive actions. Screen sharing and microphone permissions must remain under user control. Cloud processing requires informed consent.

## Testing and status

This is a development preview. Source publication, standalone installer release and live Windows validation remain pending. Automated tests alone do not establish successful real-world automation.

## Community

If the project interests you, consider starring or watching it for updates. Use Issues to report reproducible bugs and suggest features.
