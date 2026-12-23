<div align="center">

# RIVA AI Assistant

**Control your Windows desktop with your voice.**

![Windows](https://img.shields.io/badge/Windows-x64-0078D6?style=for-the-badge) ![RIVA](https://img.shields.io/badge/RIVA-0.7.2-31B8AF?style=for-the-badge) [![Build](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions/workflows/windows-build.yml/badge.svg)](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions/workflows/windows-build.yml)

[![Download RIVA for Windows](https://img.shields.io/badge/Download-RIVA%20for%20Windows-0078D6?style=for-the-badge&logo=windows)](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases/download/v0.7.1-fixed/RIVA-Setup.exe)

[Download details](#download) · [Quick start](#quick-start) · [Features](#features) · [Architecture](#architecture) · [Source setup](#build-from-source)

</div>

RIVA is a compact Windows desktop assistant for multilingual voice and text commands. It combines local speech recognition, native Windows actions, browser automation, code generation and optional AI providers. This repository contains the full recovered **RIVA 0.7.1 Fixed** application source.

https://github.com/user-attachments/assets/dcaa0869-0211-4932-8e94-eb3a4403f266

## Download

The 0.7.2 privacy update is built by Windows CI. The previous installer below remains available until the new release passes its build and installation checks.

| Desktop | Download | First launch | Status |
|---|---|---|---|
| Windows x64 | [**Download RIVA-Setup.exe**](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases/download/v0.7.1-fixed/RIVA-Setup.exe) (399 MB) | Run the downloaded installer and open RIVA from the Start menu. | 0.7.1 Fixed — preview |
| macOS | Not available | — | Not supported |
| Linux | Not available | — | Not supported |

The download is the standalone Windows installer for the full original RIVA 0.7.1 Fixed source, with local speech models included. No ZIP extraction is needed. Windows CI installation and startup checks passed. The installer is unsigned and remains a development preview; real microphones, cameras and signed-in desktop workflows require testing on your own PC. Keep Windows security protections enabled.

[Release notes](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases/tag/v0.7.1-fixed) · [SHA-256 checksums](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/releases/download/v0.7.1-fixed/SHA256SUMS) · [Windows CI](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/actions/workflows/windows-build.yml)

## Quick start

1. Launch RIVA from the Start menu after setup. The compact bar can be moved by dragging its R icon.
2. Choose **Start without account** for built-in commands, or select an optional AI provider.
3. Check the microphone and speaker. Enable the mic and leave a short pause after your command.
4. Click the panel toggle to expand or collapse the assistant. Use **Stop** or `Ctrl + Shift + X` to cancel work.
5. Use `Ctrl + Shift + Space` to show or hide the panel.

| AI mode | Setup |
|---|---|
| Built-in commands | No account or key. Local Whisper speech recognition is included. |
| Ollama | Local model with no per-request fee. Confirm setup before installation and model download. |
| Cloud AI | OpenRouter, Gemini or compatible HTTPS endpoint with your own credentials; charges and quotas may apply. |

## Features

- Continuous Hindi and English speech input, common Hinglish commands and spoken replies.
- Compact movable desktop bar and visible cursor actions.
- Launch supported apps, open regular Chrome, select tabs, adjust volume and control media.
- Camera capture, local screen-sharing preview and visible text OCR with approval.
- WhatsApp drafts with a separate send confirmation.
- VS Code assistance, Python projects, generated storefronts and portfolios, and optional AI coding suggestions.
- Local profile and reusable routines. Credentials are supplied by each user.

The source implements these capabilities, but live recognition, app compatibility and real-world success vary by device and environment. A successful automated test does not guarantee every desktop command works.

## Commands

| English | Hindi / Hinglish |
|---|---|
| Open Chrome | Chrome kholo |
| Open GitHub | GitHub kholo |
| Play Ilahi on YouTube | YouTube par Ilahi chalao |
| Volume down | Volume kam karo |
| Open camera | Camera kholo |
| Click picture | Photo lo |
| Close camera | Camera band karo |
| Open VS Code | VS Code kholo |
| Make a 3D website for my shop | Mere shop ke liye 3D website banao |
| Stop listening | Sunna band karo |

## Architecture

```mermaid
flowchart TD
  A["Microphone"] --> B["Local Whisper transcription"]
  B --> C["Command parser"]
  T["Typed input"] --> C
  C --> D{"Request type"}
  D -->|Built-in| E["Supported action"]
  D -->|AI| F{"Provider"}
  F -->|Ollama| G["Local model"]
  F -->|Cloud| H["Consent and provider request"]
  H --> I["Review response or plan"]
  G --> I
  I --> E
  E --> J{"Permission required?"}
  J -->|Approved or routine| K["Windows bridge or browser"]
  J -->|Declined| L["Cancel"]
  K --> M["Text and speech feedback"]
```

## Build from source

Use Windows x64, Node.js 22 and the .NET Framework 4.8 development tools. A first build downloads the model weights and verifies their SHA-256 hashes.

```powershell
git clone https://github.com/Harsh496-rajput/RIVA-AI-Assistant.git
cd RIVA-AI-Assistant\app
npm ci
npm test
npm start
```

For the standalone installer, install Inno Setup 6 and run `./installer/build.ps1` from the repository root. The output is `release/RIVA-Setup.exe`. [Detailed original guide](app/README.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md)

## Project layout

| Path | Purpose |
|---|---|
| `app/main.cjs` | Electron main process and command execution |
| `app/ui.js`, `app/index.html`, `app/theme.css` | Desktop interface |
| `app/voice.cjs`, `app/decode.cjs` | Local speech recognition |
| `app/commands.cjs`, `app/parse.cjs` | Multilingual command interpretation |
| `app/native/` | Windows C# bridge |
| `app/ollama.cjs`, `app/provider.cjs` | Optional AI connections |
| `app/scripts/` | Native build and verified speech model preparation |
| `installer/` | Windows setup executable build |
| `.github/workflows/` | Automated tests, packaging and release |

## Privacy and contributing

Your API key is session-only; no real key or personal information is bundled. Microphone and camera use need permission, cloud requests need approval, and sending a message requires confirmation. Review the [security notes](SECURITY.md) and [contributing guide](CONTRIBUTING.md). [Report bugs or request a feature](https://github.com/Harsh496-rajput/RIVA-AI-Assistant/issues). Star or watch the repository if you find it useful.
