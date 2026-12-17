# Security policy

## Development status
RIVA is currently an experimental prototype. No audited or signed public installer has been released.

## Report a vulnerability
Please avoid publishing exploitable details in a public issue. Contact the repository maintainer through a private channel listed on their GitHub profile, or use GitHub private vulnerability reporting if enabled. Do not send credentials, access tokens, or sensitive user data.

## Design requirements
- Keep Electron renderer sandboxed with context isolation and no Node integration.
- Use allowlisted action dispatch rather than arbitrary shell commands.
- Validate all IPC arguments and reject untrusted navigation.
- Require user permission and confirmation before sensitive actions.
- Keep API keys, browser sessions, screenshots and audio local unless explicitly authorized.
- Never ask users to disable antivirus to run unsigned binaries.
- Do not claim the Windows installer is trusted or tested until verified.

These are project policies, not a third-party security certification.
