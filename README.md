# RIVA AI Assistant

<p align="center">
  <strong>RIVA — Your desktop, one command away.</strong><br>
  An experimental Windows desktop command assistant built with Electron.
</p>

<p align="center">
  <a href="https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions/workflows/windows-build.yml"><img alt="Windows build" src="https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions/workflows/windows-build.yml/badge.svg"></a>
  <img alt="Project" src="https://img.shields.io/badge/status-early%20prototype-orange">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-x64-0078D6">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-desktop-47848F">
</p>

**[Download](#download)** · **[Quick start](#quick-start)** · **[Architecture](#architecture)** · **[Features](#features)** · **[Troubleshooting](#troubleshooting)** · **[Contributing](CONTRIBUTING.md)**

> [!IMPORTANT]
> The source currently in `rebuild/` is a **new minimal prototype**, not the recovered full RIVA 0.7.1 application. Typed-command routing is implemented. Microphone recognition, Ollama, full computer control and verified real-world automation **are not implemented in this rebuild**. No downloadable installer is published as of now.

## Download

The project is preparing Windows builds through GitHub Actions. **The installer link will work only after a successful release with a published `RIVA-Setup.exe` asset.** Do not download an unrelated build that merely shares the RIVA name.

| Desktop | Download | First launch | Status |
|:--|:--|:--|:--|
| **Windows · x64** | **[Latest published release](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases/latest)** | Download a setup `.exe` when one is available; run Setup and open RIVA from Start menu. | **No release published yet** |
| macOS | Not available | — | Not supported |
| Linux | Not available | — | Not supported |

**[Browse all releases](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases)** · **[Build from source](#build-from-source)** · **[Windows CI](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions/workflows/windows-build.yml)**

## Quick start

The current prototype accepts **typed commands**. It supports these exact command examples:

| English | Hinglish / Hindi | Action |
|---|---|---|
| `open chrome` | `chrome kholo` / `क्रोम खोलो` | Requests Chrome launch |
| `open calculator` | `calculator kholo` / `कैलकुलेटर खोलो` | Requests Calculator launch |
| `open notepad` | `notepad kholo` / `नोटपैड खोलो` | Requests Notepad launch |
| `open github` | `github kholo` / `गिटहब खोलो` | Opens GitHub in default browser |
| `open youtube` | `youtube kholo` / `यूट्यूब खोलो` | Opens YouTube in default browser |

The **Speak result** button can speak the feedback using the system's speech-synthesis engine. The UI does not listen to microphone input yet. Unknown commands are rejected instead of executed as arbitrary shell commands.

## Features

| Capability | Current rebuild |
|---|---|
| Electron desktop UI | Implemented in source |
| Allowlisted English/Hinglish/Hindi typed commands | Implemented in source |
| Open websites | Implemented in source |
| Windows app launch | Written, Windows validation pending |
| Text-to-speech feedback | Implemented in renderer, runtime validation pending |
| Voice-to-text / wake word | Planned |
| Ollama or cloud model | Planned |
| Chrome existing-profile automation | Planned |
| Screen perception / cursor / keyboard actions | Planned |
| WhatsApp message confirmation | Planned |
| VS Code coding agent | Planned |

## Architecture

```mermaid
flowchart TD
  A[User types a command] --> B[Electron renderer]
  B -->|IPC through restricted preload| C[Electron main process]
  C --> D{Allowlisted command?}
  D -->|No| E[Reject command]
  D -->|Website| F[Open external HTTPS URL]
  D -->|Windows app| G[Request launch via Windows Explorer]
  F --> H[Result message]
  G --> H
  E --> H
  H --> I[Optional spoken feedback]
```

**Planned voice/AI architecture (not yet implemented):**

```mermaid
flowchart LR
  A[Mic with permission] --> B[Speech recognition]
  B --> C[Intent understanding]
  C --> D[Policy and confirmations]
  D --> E[Desktop executor]
  E --> F[Result verification]
  F --> G[Visible and spoken response]
```

## Build from source

Requires Windows x64, Node.js, npm and an internet connection to install dependencies.

```powershell
git clone https://github.com/Harsh496-rajput/RIVA-AI-Assistant.git
cd RIVA-AI-Assistant\rebuild
npm install
npm test
npm start
```

To attempt a Windows setup installer locally:

```powershell
npm run dist
```

The output is expected under `rebuild/dist/`. An installer built without a trusted signing certificate may show a security warning. **Do not disable Microsoft Defender or Windows security protections.** Review the source before running any early preview.

### Windows CI

The `windows-build.yml` workflow runs on a Windows GitHub-hosted runner to install dependencies, run tests, build an unsigned NSIS setup executable, and upload it as a workflow artifact. This **is not the same as a published GitHub Release**. A release asset and its direct `.exe` download link require successful validation and an explicit release publishing step.

## Troubleshooting

**JavaScript error: Cannot find module `playwright-core`** — This was reported for an earlier portable build. The present minimal rebuild does **not** use Playwright. Do not confuse the two builds.

**Windows app does not launch** — Confirm Windows, installed app availability, and check application error output. Launch functionality is not yet validated on real Windows devices.

**Hindi voice not recognized** — Voice input does not yet exist in this rebuild; type one of the supported commands.

**Need a working installer?** — Check the [Actions](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions) build status and [Releases](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases). No direct installer is promised until a build is validated and published.

## Project structure

```text
RIVA-AI-Assistant/
├── rebuild/
│   ├── main.cjs             # Electron application lifecycle and action execution
│   ├── preload.cjs          # Restricted IPC interface
│   ├── router.cjs           # Allowlists and language command mapping
│   ├── router.test.cjs      # Command routing tests
│   ├── index.html           # Desktop UI
│   ├── renderer.js          # UI interaction
│   ├── style.css
│   └── package.json
├── .github/workflows/        # Windows build automation
├── docs/                     # Test notes and feature roadmap
├── CONTRIBUTING.md
└── README.md
```

## Privacy and security

RIVA does not need your passwords to use basic typed commands. Don't commit secrets, tokens, API keys, local transcripts, or credentials. Sensitive features such as screen viewing, unattended clicks or messaging are **not present in this early prototype**. See [SECURITY.md](SECURITY.md).

## Roadmap and community

See [ROADMAP.md](ROADMAP.md). Bug reports and ideas are welcome in [Issues](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/issues). If this project interests you, consider **starring** or **watching** it for updates—stars and watches must come from genuine users.

---

<sub>Independent RIVA project. Layout inspired by the clarity of public open-source desktop agent READMEs; this project does not claim their feature set or support.</sub>
