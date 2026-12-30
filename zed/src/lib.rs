use std::fs;
use zed_extension_api::{self as zed, settings::LspSettings, LanguageServerId, Result};

const GITHUB_REPO: &str = "ErisScript/erisscript";

struct ErisScriptExtension {
    cached_binary_path: Option<String>,
}

impl ErisScriptExtension {
    fn language_server_binary_path(
        &mut self,
        language_server_id: &LanguageServerId,
        worktree: &zed::Worktree,
    ) -> Result<String> {
        if let Ok(settings) = LspSettings::for_worktree(language_server_id.as_ref(), worktree) {
            if let Some(binary) = settings.binary {
                if let Some(path) = binary.path {
                    return Ok(path);
                }
            }
        }

        if let Some(path) = worktree.which("eris") {
            return Ok(path);
        }

        if let Some(path) = &self.cached_binary_path {
            if fs::metadata(path).map_or(false, |stat| stat.is_file()) {
                return Ok(path.clone());
            }
        }

        zed::set_language_server_installation_status(
            language_server_id,
            &zed::LanguageServerInstallationStatus::CheckingForUpdate,
        );

        let release = zed::latest_github_release(
            GITHUB_REPO,
            zed::GithubReleaseOptions {
                require_assets: true,
                pre_release: false,
            },
        )?;

        let (platform, arch) = zed::current_platform();
        let (target_slug, file_type, exe_name) = match (platform, arch) {
            (zed::Os::Linux, zed::Architecture::X8664) => (
                "linux-x86_64",
                zed::DownloadedFileType::GzipTar,
                "eris",
            ),
            (zed::Os::Mac, zed::Architecture::Aarch64) => (
                "macos-arm64",
                zed::DownloadedFileType::GzipTar,
                "eris",
            ),
            (zed::Os::Mac, zed::Architecture::X8664) => (
                "macos-x86_64",
                zed::DownloadedFileType::GzipTar,
                "eris",
            ),
            (zed::Os::Windows, zed::Architecture::X8664) => (
                "windows-x86_64",
                zed::DownloadedFileType::Zip,
                "eris.exe",
            ),
            _ => {
                return Err(format!(
                    "Unsupported platform ({platform:?}/{arch:?}). Install 'eris' manually and ensure it is on PATH."
                ));
            }
        };

        let asset = release
            .assets
            .iter()
            .find(|a| {
                a.name.contains(target_slug)
                    && (a.name.ends_with(".tar.gz") || a.name.ends_with(".zip"))
            })
            .ok_or_else(|| {
                format!(
                    "No matching ErisScript release asset found for '{target_slug}' in {}",
                    release.version
                )
            })?;

        let version_dir = format!("erisscript-{}", release.version);
        let binary_path = format!("{version_dir}/bin/{exe_name}");

        if !fs::metadata(&binary_path).map_or(false, |stat| stat.is_file()) {
            zed::set_language_server_installation_status(
                language_server_id,
                &zed::LanguageServerInstallationStatus::Downloading,
            );
            zed::download_file(&asset.download_url, &version_dir, file_type)
                .map_err(|e| format!("failed to download ErisScript compiler: {e}"))?;

            // GitHub release tarballs wrap files in a single top-level directory; handle both layouts.
            let resolved_bin = if fs::metadata(&binary_path).map_or(false, |s| s.is_file()) {
                binary_path
            } else {
                let mut found = None;
                if let Ok(entries) = fs::read_dir(&version_dir) {
                    for entry in entries.flatten() {
                        let cand = entry.path().join("bin").join(exe_name);
                        if cand.is_file() {
                            found = Some(cand.to_string_lossy().to_string());
                            break;
                        }
                    }
                }
                found.ok_or_else(|| {
                    format!("Downloaded archive did not contain bin/{exe_name} inside {version_dir}")
                })?
            };

            zed::make_file_executable(&resolved_bin)?;
            self.cached_binary_path = Some(resolved_bin.clone());
            return Ok(resolved_bin);
        }

        zed::make_file_executable(&binary_path)?;
        self.cached_binary_path = Some(binary_path.clone());
        Ok(binary_path)
    }
}

impl zed::Extension for ErisScriptExtension {
    fn new() -> Self {
        Self {
            cached_binary_path: None,
        }
    }

    fn language_server_command(
        &mut self,
        language_server_id: &LanguageServerId,
        worktree: &zed::Worktree,
    ) -> Result<zed::Command> {
        let mut args = vec!["lsp".to_string()];
        if let Ok(settings) = LspSettings::for_worktree(language_server_id.as_ref(), worktree) {
            if let Some(binary) = settings.binary {
                if let Some(custom_args) = binary.arguments {
                    args = custom_args;
                }
            }
        }
        Ok(zed::Command {
            command: self.language_server_binary_path(language_server_id, worktree)?,
            args,
            env: worktree.shell_env(),
        })
    }
}

zed::register_extension!(ErisScriptExtension);
