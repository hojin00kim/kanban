This folder contains the local start, stop, and smoke-test scripts for Docker-based development.

- `start-linux.sh` and `stop-linux.sh`: Linux Docker lifecycle helpers
- `start-mac.sh` and `stop-mac.sh`: macOS Docker lifecycle helpers
- `start-windows.bat` and `stop-windows.bat`: Windows Docker lifecycle helpers
- `smoke-test.sh` and `smoke-test.bat`: simple endpoint checks after startup
- `run-integrated-e2e.mjs`: builds the frontend export and starts the backend for Playwright
