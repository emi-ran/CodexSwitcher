mod auth;
mod cli;
mod command;
mod config;
mod desktop;
mod router;
mod usage;
mod vault;

#[cfg(windows)]
pub fn windows_uninstall_cleanup(prompt: bool) -> i32 {
    use windows::core::w;
    use windows::Win32::System::Registry::{
        RegCloseKey, RegDeleteValueW, RegOpenKeyExW, HKEY, HKEY_CURRENT_USER, KEY_SET_VALUE,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        MessageBoxW, IDYES, MB_ICONQUESTION, MB_OK, MB_YESNO,
    };

    // MSI runs this as the uninstalling user before it removes the executable.
    unsafe {
        let mut run_key = HKEY::default();
        if RegOpenKeyExW(
            HKEY_CURRENT_USER,
            w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run"),
            Some(0),
            KEY_SET_VALUE,
            &mut run_key,
        )
        .is_ok()
        {
            let _ = RegDeleteValueW(run_key, w!("CodexSwitcher"));
            let _ = RegCloseKey(run_key);
        }
    }
    if !prompt {
        return 0;
    }
    let answer = unsafe {
        MessageBoxW(
            None,
            w!("Delete CodexSwitcher settings and account cache from your .codex folder? Codex auth.json and backups will be kept."),
            w!("Uninstall CodexSwitcher"),
            MB_YESNO | MB_ICONQUESTION,
        )
    };
    if answer != IDYES {
        return 0;
    }
    let Ok(dir) = vault::codex_dir() else {
        unsafe {
            MessageBoxW(
                None,
                w!("Your .codex folder could not be located. CodexSwitcher data was kept."),
                w!("Uninstall CodexSwitcher"),
                MB_OK,
            );
        }
        return 0;
    };
    for name in [
        "switcher_config.dat",
        "switcher_accounts.dat",
        "switcher_config.json",
        "switcher_accounts_cache.json",
    ] {
        let path = dir.join(name);
        if let Err(error) = std::fs::remove_file(path) {
            if error.kind() != std::io::ErrorKind::NotFound {
                unsafe {
                    MessageBoxW(None, w!("Some CodexSwitcher data could not be deleted. Please check your .codex folder."), w!("Uninstall CodexSwitcher"), MB_OK);
                }
                return 0;
            }
        }
    }
    0
}

use serde_json::{json, Value};
use std::sync::Mutex;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::Manager;
use tauri_plugin_autostart::ManagerExt;

struct AppState {
    accounts: Mutex<Vec<Value>>,
    client: reqwest::Client,
}

fn saved_accounts() -> Result<Vec<Value>, String> {
    Ok(
        vault::read(&vault::codex_dir()?.join("switcher_accounts.dat"))?
            .and_then(|value| value.as_array().cloned())
            .unwrap_or_default(),
    )
}

fn persist_accounts(accounts: &[Value]) -> Result<(), String> {
    vault::write(
        &vault::codex_dir()?.join("switcher_accounts.dat"),
        &json!(accounts),
    )
}

fn public_active(active: Option<&Value>, accounts: &[Value]) -> Option<Value> {
    router::active_public(active).map(|mut info| {
        if let Some(account) = accounts.iter().find(|account| account["isActive"] == true) {
            info["usage"] = account["usage"].clone();
            // The active auth.json claims are stale; trust live plan data only when it succeeded.
            let live = account["usage"]
                .as_object()
                .is_some_and(|usage| !usage.contains_key("error"));
            if live {
                info["plan"] = account["plan"].clone();
                info["expiresAt"] = account["expiresAt"].clone();
            }
        }
        info
    })
}

#[tauri::command]
async fn get_status(app: tauri::AppHandle) -> Result<Value, String> {
    on_worker(move || status_response(&app.state::<AppState>())).await
}

async fn on_worker(
    operation: impl FnOnce() -> Result<Value, String> + Send + 'static,
) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(operation)
        .await
        .map_err(|error| format!("Background operation failed: {error}"))?
}

#[cfg(test)]
mod worker_tests {
    use super::*;

    #[test]
    fn blocking_work_runs_off_the_calling_thread() {
        let caller = std::thread::current().id();
        let result = tauri::async_runtime::block_on(on_worker(move || {
            assert_ne!(std::thread::current().id(), caller);
            Ok(json!({ "success": true }))
        }));
        assert_eq!(result.unwrap(), json!({ "success": true }));
    }

    #[test]
    fn worker_preserves_operation_errors() {
        let result = tauri::async_runtime::block_on(on_worker(|| Err("operation failed".into())));
        assert_eq!(result.unwrap_err(), "operation failed");
    }
}

fn status_response(state: &AppState) -> Result<Value, String> {
    let settings = config::load()?;
    let mut accounts = state.accounts.lock().map_err(|e| e.to_string())?.clone();
    let active = auth::current()?;
    router::mark_active(&mut accounts, active.as_ref());
    let active_public = public_active(active.as_ref(), &accounts);
    let public_accounts = router::public_accounts(&accounts);
    Ok(json!({
        "success": true,
        "routerConfig": {"url": settings["routerUrl"], "hasPassword": settings["hasPassword"], "launchDesktopAfterSwitch": settings["launchDesktopAfterSwitch"], "restartCliAfterSwitch": settings["restartCliAfterSwitch"]},
        "activeAccount": active_public,
        "codexStatus": desktop::status(),
        "cliStatus": cli::status(),
        "cachedAccountsCount": public_accounts.len(),
        "accounts": public_accounts
    }))
}

#[tauri::command]
async fn sync_accounts(
    state: tauri::State<'_, AppState>,
    password: Option<String>,
) -> Result<Value, String> {
    sync_accounts_core(&state, password).await
}

/// Sync used by the GUI button and by `codexswitcher-cli list`.
async fn sync_accounts_core(state: &AppState, password: Option<String>) -> Result<Value, String> {
    let settings = config::load()?;
    let url = settings["routerUrl"]
        .as_str()
        .ok_or("Router URL is unavailable")?;
    if url.is_empty() {
        return Ok(
            json!({"success": false, "requiresConfiguration": true, "error": "9Router URL is required"}),
        );
    }
    let password = password
        .or_else(|| settings["password"].as_str().map(str::to_owned))
        .unwrap_or_default();
    if password.is_empty() {
        return Ok(
            json!({"success": false, "requiresPassword": true, "error": "9Router password is required"}),
        );
    }
    let database = router::fetch_database(&state.client, url, &password).await?;
    let mut accounts = router::extract_accounts(&database);
    // Saved accounts before this sync: a failed usage fetch keeps their last good values.
    let previous_accounts = state.accounts.lock().map_err(|e| e.to_string())?.clone();
    // Poll all usage requests together, keeping each result in its original row.
    futures_util::future::join_all(accounts.iter_mut().map(|account| async {
        let previous = previous_accounts
            .iter()
            .find(|old| old["id"] == account["id"]);
        let result = usage::fetch(&state.client, account).await;
        usage::apply_fetch_result(account, previous, result);
    }))
    .await;
    // A switch may have completed while the quota requests were in flight.
    let mut cache = state.accounts.lock().map_err(|e| e.to_string())?;
    let active = auth::current()?;
    router::mark_active(&mut accounts, active.as_ref());
    persist_accounts(&accounts)?;
    *cache = accounts.clone();
    drop(cache);
    Ok(json!({
        "success": true,
        "accounts": router::public_accounts(&accounts),
        "activeAccount": public_active(active.as_ref(), &accounts),
        "routerUrl": router::clean_url(url)
    }))
}

#[tauri::command]
async fn reset_credits(
    state: tauri::State<'_, AppState>,
    account_id: String,
) -> Result<Value, String> {
    reset_credits_core(&state, &account_id).await
}

async fn reset_credits_core(state: &AppState, account_id: &str) -> Result<Value, String> {
    static RESET: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
    let _guard = RESET
        .try_lock()
        .map_err(|_| "A reset request is already in progress")?;
    {
        let mut accounts = state.accounts.lock().map_err(|_| "Reset unavailable")?;
        let account = accounts
            .iter_mut()
            .find(|a| a["id"].as_str() == Some(account_id) && !account_id.is_empty())
            .ok_or("Selected account is unavailable")?;
        let usage = &account["usage"];
        if !usage.is_object()
            || usage.get("error").is_some()
            || usage["stale"] == true
            || usage["resetCredits"].as_u64().unwrap_or(0) == 0
        {
            return Err("Fresh usage with reset credits is required".into());
        }
        // Require another sync before any subsequent attempt, including ambiguous outcomes.
        account["usage"]["resetCredits"] = json!(0);
    }
    let settings = config::load().map_err(|_| "Reset configuration unavailable")?;
    let url = settings["routerUrl"]
        .as_str()
        .ok_or("Reset configuration unavailable")?;
    let password = settings["password"]
        .as_str()
        .ok_or("Reset configuration unavailable")?;
    router::reset_credits(url, password, account_id).await
}

#[tauri::command]
async fn switch_account(app: tauri::AppHandle, account_id: String) -> Result<Value, String> {
    on_worker(move || switch_account_blocking(&app.state::<AppState>(), account_id)).await
}

/// How a switch treats the desktop app and CLI sessions.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum SwitchMode {
    /// GUI: stop the desktop app, handle CLI sessions and relaunch as the saved settings say.
    Gui,
    /// Command line: writes auth.json only, unless `restart` is set (same flow as the GUI).
    Cli { restart: bool },
}

fn switch_account_blocking(state: &AppState, account_id: String) -> Result<Value, String> {
    switch_account_core(state, &account_id, SwitchMode::Gui)
}

fn switch_account_core(
    state: &AppState,
    account_id: &str,
    mode: SwitchMode,
) -> Result<Value, String> {
    let mut accounts = state.accounts.lock().map_err(|e| e.to_string())?;
    let account = accounts
        .iter()
        .find(|account| account["id"] == account_id)
        .cloned()
        .ok_or("Selected account was not found in the encrypted cache")?;
    if !account["tokens"]["access_token"]
        .as_str()
        .is_some_and(|token| !token.is_empty())
    {
        return Err("Selected account has no usable OAuth credentials".into());
    }
    let settings = config::load()?;
    // A plain command-line switch never inspects, stops or starts the desktop app.
    let plain = mode == SwitchMode::Cli { restart: false };
    let was_running = !plain && desktop::status()["running"].as_bool().unwrap_or(false);
    let mut steps = Vec::new();
    if was_running {
        desktop::stop()?;
        steps.push("ChatGPT desktop app closed");
    }
    // Close CLI sessions only after the desktop step succeeded. The CLI must be stopped
    // before auth.json changes, and finish_switch always runs, even if the write fails.
    let prepared = match mode {
        SwitchMode::Gui => Some(cli::prepare_switch(
            settings["restartCliAfterSwitch"] == true,
        )),
        SwitchMode::Cli { restart: true } => Some(cli::prepare_switch(true)),
        SwitchMode::Cli { restart: false } => None,
    };
    let backup = auth::write_account(&account);
    let cli_json = match prepared {
        Some(prepared) => {
            let cli_report = cli::finish_switch(prepared);
            serde_json::to_value(&cli_report).unwrap_or(Value::Null)
        }
        None => Value::Null,
    };
    let backup = backup?;
    steps.push("auth.json backed up and updated");
    let launch = match mode {
        SwitchMode::Gui => settings["launchDesktopAfterSwitch"] == true,
        SwitchMode::Cli { restart: true } => {
            was_running && settings["launchDesktopAfterSwitch"] == true
        }
        SwitchMode::Cli { restart: false } => false,
    };
    let mut launched = false;
    if launch {
        match desktop::start() {
            Ok(_) => {
                launched = true;
                steps.push("ChatGPT desktop app launch requested");
            }
            Err(_) => steps.push("ChatGPT desktop app could not be opened automatically"),
        }
    }
    let active = auth::current()?;
    router::mark_active(&mut accounts, active.as_ref());
    let cache_warning = persist_accounts(&accounts).err();
    Ok(json!({
        "success": true,
        "switchResult": {"success": true, "wasRunning": was_running, "steps": steps, "backupPath": backup, "launched": launched, "cacheWarning": cache_warning, "cli": cli_json, "otherUserCli": cli::other_user_sessions()},
        "activeAccount": public_active(active.as_ref(), &accounts),
        "accounts": router::public_accounts(&accounts)
    }))
}

#[tauri::command]
async fn stop_desktop() -> Result<Value, String> {
    on_worker(desktop::stop).await
}

#[tauri::command]
async fn start_desktop() -> Result<Value, String> {
    on_worker(desktop::start).await
}

#[tauri::command]
fn save_settings(
    router_url: String,
    password: String,
    launch_desktop_after_switch: bool,
    restart_cli_after_switch: bool,
) -> Result<Value, String> {
    let saved = config::save(
        router_url,
        password,
        launch_desktop_after_switch,
        restart_cli_after_switch,
    )?;
    Ok(json!({
        "routerConfig": {
            "url": saved["routerUrl"],
            "hasPassword": saved["password"].as_str().is_some_and(|value| !value.trim().is_empty()),
            "launchDesktopAfterSwitch": saved["launchDesktopAfterSwitch"],
            "restartCliAfterSwitch": saved["restartCliAfterSwitch"]
        }
    }))
}

#[tauri::command]
fn get_autostart(app: tauri::AppHandle) -> Result<bool, String> {
    app.autolaunch().is_enabled().map_err(|e| e.to_string())
}

#[tauri::command]
fn set_autostart(app: tauri::AppHandle, enabled: bool) -> Result<bool, String> {
    if enabled {
        app.autolaunch().enable().map_err(|e| e.to_string())?;
    } else {
        app.autolaunch().disable().map_err(|e| e.to_string())?;
    }
    get_autostart(app)
}

/// Runs a command-line request and returns its exit code, or None when the GUI should start.
pub fn command_exit_code(args: &[String]) -> Option<i32> {
    command::dispatch(args)
}

/// Runs the console command line (`codexswitcher-cli`) and returns its exit code. Never starts the GUI.
pub fn cli_exit_code(args: &[String]) -> i32 {
    command::run_cli(args)
}

fn http_client() -> reqwest::Client {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(30))
        .build()
        .expect("HTTP client could not be created")
}

pub fn run() {
    let accounts = saved_accounts().unwrap_or_default();
    tauri::Builder::default()
        .manage(AppState {
            accounts: Mutex::new(accounts),
            client: http_client(),
        })
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--hidden".into()]),
        ))
        .setup(|app| {
            let open = MenuItem::with_id(app, "open", "Open Codex Switcher", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;
            TrayIconBuilder::new()
                .icon(
                    app.default_window_icon()
                        .expect("App icon is missing")
                        .clone(),
                )
                .tooltip("Codex Switcher")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        if let Some(window) = tray.app_handle().get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                })
                .build(app)?;
            if std::env::args().any(|argument| argument == "--hidden") {
                if let Some(window) = app.get_webview_window("main") {
                    window.hide()?;
                }
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .invoke_handler(tauri::generate_handler![
            save_settings,
            get_autostart,
            set_autostart,
            get_status,
            sync_accounts,
            reset_credits,
            switch_account,
            stop_desktop,
            start_desktop
        ])
        .run(tauri::generate_context!())
        .expect("Could not start CodexSwitcher");
}
