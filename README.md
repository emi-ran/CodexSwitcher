# Codex Switcher

[Türkçe](README.tr.md)

Codex Switcher syncs Codex accounts from 9Router, shows usage limits, and switches the active `~/.codex/auth.json` account. The new desktop app uses Tauri v2 with a Rust backend and the existing HTML/CSS/JavaScript interface. It targets Windows, Linux, and macOS.

## Command line

The command line for scripts and AI agents is `codexswitcher-cli`, installed next to the app. `codexswitcher.exe` is the app: double-click it. The portable download has the command line as a separate file, `CodexSwitcher-<version>-cli-x64.exe`. Run `codexswitcher-cli help` for the full reference. Neither file is added to PATH; call it by its full path.

```text
codexswitcher-cli config [status] [--json]
codexswitcher-cli config set [--url <url>] [--password-stdin] [--launch-desktop <true|false>] [--restart-cli <true|false>] [--json]
codexswitcher-cli list [--plan <plan>] [--refresh] [--json]
codexswitcher-cli current [--json]
codexswitcher-cli reset <selector> [--yes] [--json]
codexswitcher-cli switch <selector> [--no-daemon-restart | --restart] [--json]
```

- `config [status]` reports whether the 9Router URL and password are set, without printing either value.
- `config set` writes settings to the encrypted config file. Passwords are read only from stdin (`--password-stdin`), never as command-line arguments. Omitted options keep their saved values.

- `list` first syncs from the saved 9Router connection, like the app's sync button, then shows accounts with plan, expiry, remaining 5-hour and weekly usage, reset times and fetch time. `--plan` applies after the sync. `--refresh` is still accepted and has no effect.
- `current` syncs the same way, then shows the cached account that matches `auth.json`.
- `list` and `current` report remaining reset credits as CREDITS or Credits in text and `usage.resetCredits` in JSON. A stale value is from an earlier sync.
- `reset` syncs first and requires one matching connection ID, email or ChatGPT account ID with fresh credits. Type `yes` at the prompt to spend one credit without switching accounts. Non-interactive callers must pass `--yes`. Using `--json` alone does not confirm.
- A successful reset exits 0 with JSON fields `ok`, `id`, `code` (reset), `reset` and `windowsReset`. Run `list` to refresh the balance. Operational failures exit 1 with a code of `nothing_to_reset`, `no_credit`, `cancelled`, `confirmation_required`, `unavailable` (could not start) or `unknown` (unconfirmed). For an unknown outcome, check the balance in 9Router before trying again. Never automatically retry a reset.
- `switch` does not sync; it uses the cached accounts.
- When the sync or an account's usage fetch fails, the last good values are shown instead. Such rows have `"stale": true` in JSON and show "saved <time> (<age>)" in text; `fetchedAt` is when they were fetched (null if unknown). A warning names the account, or says the sync did not complete. Warnings come first in text output, and JSON has `"refreshed"` and `"warnings"`. Accounts without earlier values show no numbers, only the error.
- `switch` accepts a connection id, an email (case-insensitive) or a ChatGPT account id. The selector must match exactly one account.
  - Default: writes `auth.json` and restarts the Codex app-server daemon if it runs, so daemon-connected Codex sessions reconnect with the new account. The ChatGPT desktop app is not stopped or started. Embedded sessions (for example `--no-daemon`) and remote sessions are not touched and keep the old account; the output counts them.
  - Inside a Codex process the daemon restart is scheduled in a detached helper after the command returns, because a synchronous stop would wait for the running turn.
  - `--no-daemon-restart` only writes `auth.json`.
  - `--restart` runs the app's full restart: it closes the desktop app and embedded CLI sessions and resumes them. It is refused when run inside a Codex or ChatGPT process.

Notes:

- No token, API key, router URL or password is ever printed by the command line. Passwords cannot be passed as arguments; use `--password-stdin` or `ROUTER_PASSWORD`.
- The saved settings file is only protected against casual reading. Another program running as the same user can still read it.
- Exit codes: 0 success (also with saved values after a failed sync), 1 the operation failed (for example a failed sync with no saved accounts), 2 bad usage. With `--json` stdout holds one JSON object (`{"ok":true,...}` or `{"ok":false,"error":"..."}`).
- `codexswitcher-cli` is a console program: the shell waits for it, output appears in order, and `$LASTEXITCODE` holds the exit code. Except for the reset prompt, no Enter press or `| Out-String` is needed.
## Development

Install [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/) for your platform, Node.js 20+, and Rust. On Linux, Tauri needs WebKitGTK 4.1 and appindicator development packages.

```bash
npm ci
npm run dev
```

`npm start` also launches Tauri. Node.js is only a development tool; release packages use Rust IPC and the system webview.

## Build and release

```bash
npm run build
```

The [release workflow](.github/workflows/release.yml) builds Windows x64, Linux x64, macOS Apple Silicon, and macOS Intel on their native runners. A manual workflow run builds downloadable CI artifacts. A matching `v<package.json version>` tag also publishes a GitHub Release. The expected files are:

| Platform | Packages |
| --- | --- |
| Windows x64 | portable executable, standalone CLI `.exe`, NSIS setup `.exe`, MSI installer |
| Linux x64 | `.deb`, `.AppImage`, standalone CLI binary |
| macOS ARM64 / x64 | `.dmg` and standalone CLI binary per architecture |

The portable Windows executable uses the installed WebView2 runtime. macOS packages use ad hoc signing; distribution without an Apple Developer certificate can still require approval in macOS Privacy & Security settings. CI packaging on Linux and macOS requires a run on those systems; local Windows checks cannot verify their behavior.

## Data and behavior

Release titles, download links, and package sizes are generated by CI. Add optional version-specific highlights to `.github/release-notes/v<version>.md` before tagging; GitHub's generated changelog is appended automatically.

- Configuration and account cache: `~/.codex/switcher_config.dat`, `~/.codex/switcher_accounts.dat` (AES-256-GCM).
- Active login: `auth.json` in `CODEX_HOME`, else the account selected in Omarchy (Linux), else `~/.codex`. Before switching, the app writes a timestamped copy under `backups/` in the same folder. Codex started with `sudo` reads another user's folder and is not switched. On Linux and macOS, restart open CLI sessions by hand. Running ChatGPT desktop processes are stopped and verified before `auth.json` is updated; if processes are already closed or exit during shutdown, switching proceeds safely without false stopping errors.
- Existing Windows `.dat` files remain readable by the Tauri app on the same user profile and machine. Encryption keys are tied to the user and computer, so copying `.dat` files to a different computer is not a migration method.
- Account credentials stay in the Rust backend. The interface receives account details and quota data without OAuth tokens. Old token bearing browser storage is removed when the new interface loads.
- Settings offer automatic start at login and an optional desktop app launch after switching accounts. When launch is disabled, the account file is updated without opening ChatGPT.
- Leaving the password field empty when saving settings keeps the saved password.
- Accounts with both quotas available are ranked by the smaller of their remaining 5-hour and weekly percentages. Ties prefer more 5-hour headroom, then weekly headroom, reset credits, and the active account. Unknown quotas follow usable accounts; exhausted accounts and usage errors come last. Reset credits never make exhausted quotas count as available. The first usable result is marked **Best choice**.
- Plan badges use the live usage response (`plan_type`) when the usage request succeeds, overriding the plan stored in the login token. A changed or free plan clears the stored expiry. A missing plan shows as Unknown instead of Plus.
- Running Codex CLI sessions are detected and counted in the header as **CLI: n**, shown only when n is above zero.
- With **Restart open Codex CLI sessions after switching accounts** enabled (default; Windows only), sessions on the managed Codex app-server daemon stay open and reconnect to the new account by themselves after the daemon restarts. Sessions with their own embedded server (started with `--no-daemon`, `--oss`, `-p`, `--search`, or a `-c` key outside the allowed list) are closed with Ctrl+C, never force-killed, and reopened in the same terminal with `codex resume <session-id>` and their original flags. If the session id cannot be determined, the `codex resume` picker opens instead. Sessions started with `--remote` are never touched.
- The managed Codex app-server daemon is stopped before `auth.json` changes when restarts are on, or when no daemon session is detected. The stop waits up to 320 s for running responses to finish. The daemon is always started again after the switch, even if the stop failed; it counts as restarted only when both succeeded. With restarts on, daemon sessions are reported as failed if that did not succeed.
- CLI restart limitations: terminals running as administrator may be unreachable (not tested); the VS Code extension's own app-server is not restarted; flags that cannot be safely retyped are dropped. Failed and skipped sessions are listed in the switch dialog; dropped flags are reported in a notification.
- Closing and resuming in the same terminal was verified once on Windows with codex-cli 0.172.0 under a single account. Resuming under a different account has not been verified.
- `ROUTER_URL` and `ROUTER_PASSWORD` provide fallback values only when the corresponding setting has not been saved. Saved settings take precedence.
- The NSIS setup offers a desktop shortcut and asks whether to start with Windows. MSI presents desktop shortcut and startup features. Both installers appear in Windows Apps. Their interactive uninstallers preserve `.codex` data by default and offer optional deletion of Switcher settings and account cache files; `auth.json` and backups are never removed. Silent MSI uninstall preserves `.codex` data.
- The portable Windows `.exe` has no installer or uninstaller. Removing the Linux or macOS app leaves the Switcher files in `~/.codex`; remove those files manually if needed, while keeping `auth.json` and backups.
- After a successful sync, choose **Reset** on an account with available credits. Check the account in the dialog and confirm **Use 1 credit**. This sends one reset request through the saved 9Router connection without switching accounts. Escape, Cancel or a backdrop click cancels before submission. The app refreshes quotas afterwards. If the outcome is unknown, check 9Router before trying again. Neither a missing credit nor an empty reset window counts as success.
- Sync starts all account quota requests concurrently. Each account gets up to three additional attempts for transient network errors, HTTP 408, 429 or server errors. Long or unrecognized Retry-After delays defer recovery to a later sync. A failed refresh shows the saved remaining quotas and timestamp when available. A malformed connection list leaves the cache intact.
- On Windows, when the Store package is missing, launch controls are hidden and account switching skips desktop startup. Activation goes directly through Windows without opening File Explorer.
- The ChatGPT desktop app launcher uses the Windows Store app ID on Windows, `chatgpt` on Linux, and `open -a ChatGPT` on macOS. ChatGPT must be installed for the optional launch to work. [Linux desktop support is currently a preview](https://learn.chatgpt.com/docs/linux/linux-app).

The interface can be closed to the tray. Use the tray menu's **Quit** action to exit fully.

## Source layout

| Path | Purpose |
| --- | --- |
| `src-tauri/` | Tauri configuration, Rust IPC, encrypted storage, auth switch, process handling |
| `src-tauri/src/cli.rs` | Codex CLI session detection, graceful close, and resume after an account switch |
| `src-tauri/src/bin/codexswitcher-cli.rs` | Console command line (`codexswitcher-cli`) that calls the same command code as the app |
| `public/` | Web interface and Tauri IPC bridge |
| `src-tauri/windows/` | Windows installer customization |

See [Tauri distribution documentation](https://v2.tauri.app/distribute/) for package requirements and code signing.
