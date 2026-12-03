# Mandatory Windows PowerShell 5.1 Instructions

My environment is Windows 11, VS Code, Windows PowerShell 5.1, and Node.js.

## Terminal execution

- Always generate Windows PowerShell 5.1 commands.
- Never generate Bash, CMD, Git Bash, or Unix commands.
- Use the existing VS Code integrated terminal.
- Run one standalone command at a time.
- Never use `&&` or `||`.
- Never use `ls -la`, `grep`, `head`, `tail`, `cat`, `wc`, or `rm`.
- Never use `/dev/null` or `2>/dev/null`.
- Never launch nested shells using `powershell -Command` or `cmd /c`.
- Never wrap commands in square brackets or quotes.

## PowerShell alternatives

- Directory listing: `Get-ChildItem`
- Read files: `Get-Content`
- Search text: `Select-String`
- Remove files: `Remove-Item`

## File operations

- Prefer native Cline file tools for reading and editing files.
- Do not use terminal commands to create or modify source files.
- Inspect files before editing.
- Make targeted changes.

## Project workflow

- Implement, test, review, then ask for approval before committing.
- Never commit or push without explicit approval.
- Do not stage unrelated files.
- Keep credentials and `.env` files out of Git.

## Command execution behavior

- Assume the VS Code integrated terminal is already in the project root.
- Do not specify absolute project paths unless necessary.
- Do not use Python or helper scripts for file inspection or editing.
- Prefer simple, direct PowerShell commands.
- Execute one command at a time and wait for its result.

- The terminal starts in the project root. Always use relative paths.
- Do not use absolute paths for project files.
- For example, use `Get-Content package.json`, not `Get-Content -Path 'C:\Users\...\package.json'`.
