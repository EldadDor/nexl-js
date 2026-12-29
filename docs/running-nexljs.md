# Run Nexl-JS locally

## Production-style run

From the repository root:

```powershell
npm.cmd install
Set-Location frontend
npm.cmd install
npm.cmd run build
Set-Location ..
npm.cmd run nexl
```

Open `http://localhost:8080/nexl/site/`.

On first startup, Nexl creates configuration and storage under `C:\Users\<you>\.nexl`. The console prints a one-time admin registration token. Default server settings are in `C:\Users\<you>\.nexl\app-data\settings.js`.

Stop the server with `Ctrl+C`.

## Frontend development run

In the first terminal, start the backend:

```powershell
node ./bin/nexldev
```

In a second terminal, start the Angular development server:

```powershell
Set-Location frontend
npm.cmd start
```

Open `http://localhost:4200/nexl/site/`. The Angular dev server proxies `/rest/*` requests to the backend at `http://localhost:8080/`; change `frontend/proxy.conf.json` only if the backend port or binding differs.
