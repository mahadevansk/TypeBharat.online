# TypeIndia.io — Scripts

## Debug Scripts

Located in [`debug/`](debug/). These scripts help launch the application in debug mode.

| Script | Platform | Usage |
|--------|----------|-------|
| `debug-cursor.ps1` | Windows (PowerShell) | Launch backend in debug mode for Cursor IDE |
| `debug-cursor.sh` | Linux / macOS (Bash) | Launch backend in debug mode for Cursor IDE |
| `debug-setup.ps1` | Windows (PowerShell) | Set up the local debug environment |
| `debug-setup.sh` | Linux / macOS (Bash) | Set up the local debug environment |

## Usage

```powershell
# Windows
.\scripts\debug\debug-setup.ps1
.\scripts\debug\debug-cursor.ps1

# Linux / macOS
bash scripts/debug/debug-setup.sh
bash scripts/debug/debug-cursor.sh
```
