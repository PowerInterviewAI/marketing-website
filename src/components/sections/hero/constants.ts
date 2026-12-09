export const RELEASES_URL = 'https://github.com/PowerInterviewAI/client-app/releases';
export const RELEASES_LATEST_URL = `${RELEASES_URL}/latest`;
export const DOWNLOAD_BASE_URL = `${RELEASES_LATEST_URL}/download`;
export const RELEASES_API_URL =
  'https://api.github.com/repos/PowerInterviewAI/client-app/releases/latest';

export type InstallPlatform = 'windows' | 'macos';
export type WindowsShell = 'cmd' | 'powershell';

/**
 * The narrated tutorials the hero's "Watch tutorials" dialog plays, in the order of
 * /docs/video-tutorials. Titles live in `hero.demo.tutorials`, by index; each poster is the
 * frame of its opening card (`getVideoPoster` in `src/lib/media.ts`). `lang` is the language the
 * tutorial is narrated in: the ten are English, and the live interview is also recorded in
 * Spanish and Japanese, which the dialog opens on in those locales.
 */
export const TUTORIALS = (
  [
    ['01-your-account', 'en'],
    ['02-setup-and-home', 'en'],
    ['03-live-interview', 'en'],
    ['04-saving-an-interview', 'en'],
    ['05-coding-round-stealth', 'en'],
    ['06-diagram-triggered-suggestion', 'en'],
    ['07-mock-interview', 'en'],
    ['08-languages-and-settings', 'en'],
    ['09-window-and-stealth', 'en'],
    ['10-plans-website-notices', 'en'],
    ['11-live-interview-es', 'es'],
    ['12-live-interview-ja', 'ja'],
  ] as const
).map(([name, lang]) => ({
  id: name,
  lang,
  src: `/media/tutorials/${name}.mp4`,
  poster: `/media/tutorials/${name}.webp`,
}));

/** Generate the install command by platform (and, for Windows, by shell). */
export const getInstallCommand = (
  version: string | null,
  platform: InstallPlatform,
  windowsShell: WindowsShell
): string => {
  if (platform === 'windows') {
    if (windowsShell === 'powershell') {
      if (!version) {
        return '$release = Invoke-RestMethod -Uri "https://api.github.com/repos/PowerInterviewAI/client-app/releases/latest"; $asset = $release.assets | Where-Object { $_.name -like "*Setup*.exe" } | Select-Object -First 1; Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $asset.name; Start-Process ".\\$($asset.name)"';
      }
      return `Invoke-WebRequest -Uri "https://github.com/PowerInterviewAI/client-app/releases/latest/download/PowerInterviewAI-Setup-${version}.exe" -OutFile "PowerInterviewAI-Setup-${version}.exe"; Start-Process ".\\PowerInterviewAI-Setup-${version}.exe"`;
    }

    // cmd.exe: curl.exe ships built-in since Windows 10, but there's no
    // built-in JSON parser - shell out to PowerShell for the unknown-version case.
    if (!version) {
      return "powershell -Command \"$release = Invoke-RestMethod -Uri 'https://api.github.com/repos/PowerInterviewAI/client-app/releases/latest'; $asset = $release.assets | Where-Object { $_.name -like '*Setup*.exe' } | Select-Object -First 1; Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $asset.name; Start-Process -FilePath ('.\\' + $asset.name)\"";
    }
    return `curl -L -o PowerInterviewAI-Setup-${version}.exe https://github.com/PowerInterviewAI/client-app/releases/latest/download/PowerInterviewAI-Setup-${version}.exe && start "" "PowerInterviewAI-Setup-${version}.exe"`;
  }

  // electron-builder tags every mac artifact with its arch as of v1.6.3.
  if (version) {
    return `SUF="-x64"; [ "$(uname -m)" = "arm64" ] && SUF="-arm64"; DMG="Power.Interview.AI-${version}$SUF.dmg"; curl -L -o "$DMG" "https://github.com/PowerInterviewAI/client-app/releases/latest/download/$DMG" && open "$DMG"`;
  }
  return 'DMGS=$(curl -s https://api.github.com/repos/PowerInterviewAI/client-app/releases/latest | grep -Eo \'https://[^"]+\\.dmg\'); if [ "$(uname -m)" = "arm64" ]; then DMG_URL=$(printf \'%s\\n\' "$DMGS" | grep -- \'-arm64\\.dmg\' | head -n 1); else DMG_URL=$(printf \'%s\\n\' "$DMGS" | grep -v -- \'-arm64\\.dmg\' | head -n 1); fi; curl -L "$DMG_URL" -o Power.Interview.AI.dmg && open "Power.Interview.AI.dmg"';
};

export type DownloadTarget = 'windows' | 'macos-arm64' | 'macos-x64';

/**
 * Release asset filename for a platform. electron-builder puts the version in
 * every artifact name, so any URL pointing at one has to be built from a known
 * version - there is no version-less alias on GitHub. Single source of truth
 * for these names; src/lib/release.ts builds per-tag URLs from the same map.
 */
export const getAssetName = (version: string, target: DownloadTarget): string => {
  switch (target) {
    case 'windows':
      return `PowerInterviewAI-Setup-${version}.exe`;
    case 'macos-arm64':
      return `Power.Interview.AI-${version}-arm64.dmg`;
    case 'macos-x64':
      return `Power.Interview.AI-${version}-x64.dmg`;
  }
};

/** Direct asset URL for a platform, falling back to the releases page. */
export const getDownloadUrl = (version: string | null, target: DownloadTarget): string =>
  version ? `${DOWNLOAD_BASE_URL}/${getAssetName(version, target)}` : RELEASES_LATEST_URL;
