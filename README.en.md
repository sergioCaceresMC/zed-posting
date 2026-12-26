# zed-posting

[Español](README.md) | **English**

[Posting](https://github.com/darrenburns/posting), a Postman-like HTTP client, in a Zed tab (Windows).

The launcher prompts and the example requests are in Spanish.

## Install

Requires Node 22.19 or later and [uv](https://docs.astral.sh/uv/).

    uv tool install posting
    npm install
    npm run setup

`npm run setup` adds a task to Zed's `tasks.json` and a shortcut to its `keymap.json`, backing up both files first.

If you move this folder, run `npm run remove` before moving it and `npm run setup` afterwards.

## Use

Press `Ctrl+K A P`, or run `task: spawn` and choose `Posting (API)`. Each launch opens a new tab, which closes when you quit.

Requests are saved in the `api/` folder of the open project. If the folder doesn't exist, you are asked before it is created (answer `s` for yes).

- `Ctrl+J`: send
- `Ctrl+S`: save
- `Ctrl+N`: new request
- `Ctrl+H`: show or hide the collection
- `F1`: help
- `Ctrl+C`: quit

You can also use the mouse.

## Customize the colors

The theme is in `themes/zed-dark.yaml`. If you save changes while Posting is open, the colors update immediately. Put hex colors in quotes, because `#` starts a comment in YAML.

### Main colors

- `background`: overall background
- `surface`: background of the sidebar, fields and active line
- `panel`: background of highlighted areas, such as the bottom bar
- `primary`: GET method, selected request and JSON keys
- `secondary`: supporting color, used for JSON numbers
- `accent`: Send button, JSON strings and bottom bar shortcuts
- `success`: successful responses, POST method and defined variables
- `warning`: warnings
- `error`: errors and undefined variables
- `dark`: `true` for dark themes, `false` for light ones

For example, for a darker background:

    background: '#1E1E1E'
    surface: '#252526'
    panel: '#333333'

### Detail colors

These are optional. In `zed-dark.yaml` they are set to `null` or `{}`, so they are derived from the main colors. To choose them yourself, replace those lines with the blocks you want:

    url:
      base: '#9CDCFE'
      protocol: '#C586C0'
    variable:
      resolved: '#6A9955'
      unresolved: '#F44747'
    method:              # also: patch, options, head
      get: '#4FC1FF'
      post: '#6A9955'
      put: '#D7BA7D'
      delete: '#F44747'
    syntax:
      json_key: '#9CDCFE'
      json_string: '#CE9178'
      json_number: '#B5CEA8'
      json_boolean: '#569CD6'
      json_null: '#569CD6'
    text_area:
      selection: 'on #264F78'

Don't repeat a key: if you add `method:` with colors, delete `method: null`.

### Create another theme

1. Copy `themes/zed-dark.yaml` to `themes/my-theme.yaml`.
2. In the copy, change `name: zed-dark` to `name: my-theme`.
3. Add `theme: my-theme` to `%USERPROFILE%\.config\posting\config.yaml`.
4. Reopen Posting.

In step 3 you can also use one of Posting's built-in themes: `galaxy`, `nebula`, `sunset`, `aurora`, `nautilus`, `cobalt`, `twilight`, `hacker`, `manuscript` (light), `hypernova` or `synthwave`. To go back to `zed-dark`, delete that line.

## Environments and secrets

Files are loaded in this order; if a variable is repeated, the last value wins:

1. `api/base.env`: shared values.
2. `api/dev.env`, `api/prod.env`...: if there are several, you are asked which one to use.
3. `api/.env`: secrets. It must be listed in `api/.gitignore`; this is done for you if the folder is created when opening Posting.

Use variables in requests as `$BASE_URL`. If a variable is missing, the request is not sent. Variables are also replaced in the description, so avoid the `$` sign there.

## Import

    posting import --type postman collection.json -o api
    posting import --type openapi openapi.yaml -o api

Importing is experimental. Posting 2.11 changes uppercase names (`BASE_URL` becomes `B_A_S_E__U_R_L`) in both the requests and the `.env` file, so they still work. To import a curl command, paste it into the URL bar.

## Try the example

1. Copy `examples/api` to another project as `api`, and copy `api/secrets.example` to `api/.env`.
2. Run `npm run demo:api` in this folder and leave it running.
3. Open Posting in that project and choose the `dev` environment.
4. Send "Iniciar sesión" (log in) before "Mi perfil" (my profile): it saves the token the second request uses.

## Tests

    npm test

With `npm run demo:api` running, in PowerShell:

    & "$(uv tool dir)\posting\Scripts\python.exe" test/posting-smoke.py examples/api

## Uninstall

    npm run remove
    uv tool uninstall posting

The `api/` folders in your projects are kept.

## License

[MIT](LICENSE). Posting is installed separately and has its own license (Apache 2.0).
