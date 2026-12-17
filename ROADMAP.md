# RIVA Roadmap

Development status is tracked honestly: the `rebuild/` folder is a small typed-command prototype.

## Prototype
- [x] Electron app and UI source
- [x] Explicit allowlist for sample commands
- [x] Hindi/Hinglish/English typed examples
- [x] Command router test cases (not independently executed in the GitHub CI until a successful run)
- [ ] Real Windows smoke test
- [ ] Build verified and signed installer
- [ ] Publish release assets with stable download links

## Voice and intelligence
- [ ] Permission-based multilingual speech-to-text
- [ ] Push-to-talk and stop controls
- [ ] Optional local Ollama model configuration
- [ ] Optional cloud API with secure local credential storage
- [ ] Bounded AI action plans and safe confirmation

## Desktop automation
- [ ] Reliable app launch and Chrome existing-profile handling
- [ ] UI inspection, focus and cursor confirmation
- [ ] VS Code coding assistance
- [ ] Screen capture with explicit permission and clear indicators
- [ ] User-approved external messages

## Quality
- [ ] Windows 10/11 hardware validation
- [ ] Installer and auto-update process
- [ ] Dependency provenance review and vulnerability scanning
- [ ] Release SHA-256 checksums
- [ ] Accessible keyboard-first interface
