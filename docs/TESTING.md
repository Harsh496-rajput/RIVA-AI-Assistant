# Verification — full RIVA 0.7.1 Fixed

The full application source was recovered from the supplied Windows Fixed portable ZIP. On the development host, `npm test` completed with **249 passing tests, zero failures**, including the missing Playwright regression case. All seven Whisper model files in the supplied ZIP matched the SHA-256 manifest. The source was inspected for hardcoded user identity and obvious API keys.

The older 248-test report in `app/TESTS.md` predates the startup repair. The Windows workflow installs locked dependencies, compiles the native bridge, validates the models, builds an unsigned setup executable, test-installs it, checks installed files and checks that the installed app process survives startup. Consult the actual CI run for results. This does not establish real microphone, camera, browser account, volume, app and AI model compatibility.

## Manual acceptance checks

- Verify the app opens and the panel moves.
- Test multiple English, Hindi and Hinglish voice commands without pausing listening.
- Try Chrome with your signed-in profile, opening/closing apps, video playback and volume.
- Open and close camera; verify screen share is stopped on request.
- Review and cancel a WhatsApp draft before trying an actual send.
- Create a sample Python project and website, and check the generated files.
- Connect local AI or a cloud provider only with your permission.
