# Verification — v0.7.1

The recorded Node test run passed 248 tests with zero failures. Tests included simulated Electron, Windows, Chrome, AI provider and setup calls. Bundled Whisper assets matched the source SHA-256 manifest.

The Chromium integration suite could not start because the browser executable was absent. Real Windows execution, installer trust, model download, microphone, camera, Chrome sessions, cursor, PowerShell UI automation, VS Code, Ollama responses and playback remain unverified. These results precede the subsequent packaging repair.

## Windows acceptance checklist

- Launch the extracted application without a missing dependency error.
- Check microphone and speaker; test continuous Hindi and English commands.
- Verify the existing Chrome profile and explicit app selection.
- Test volume, tabs, undo/redo and cursor on a disposable document.
- Verify camera capture and release.
- Review a WhatsApp draft and cancel without sending.
- Generate and preview a sample website and Python project.
- Check screen-sharing consent and stop controls.
- Test optional Ollama and cloud setup only with consent.

Do not describe this build as fully validated until these checks pass.
