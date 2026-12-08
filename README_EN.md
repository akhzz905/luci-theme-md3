# luci-theme-md3

[中文](README.md) | English

A **Material Design 3 (MD3)** theme for modern OpenWrt LuCI.

## Compatibility

- **Supported**: Modern OpenWrt LuCI based on the `ucode` template engine (**OpenWrt 24.10 / 25.12 and later**).
- **Not supported**: Legacy Lua-based LuCI branches (OpenWrt 23.05 and earlier).

## Build into OpenWrt Firmware

### Method 1: Clone into `package/`

Run in the root directory of your OpenWrt source tree (make sure you have already run `./scripts/feeds update -a && ./scripts/feeds install -a`):

```bash
git clone https://github.com/<your-username>/luci-theme-md3.git package/luci-theme-md3
```

Open `menuconfig` and select this theme:

```bash
make menuconfig
```

Navigate to:

```text
LuCI ---> 4. Themes ---> luci-theme-md3
```

- Press Space to select **`[*]`**: build directly into the firmware image.
- Press Space to select **`[M]`**: build as a standalone package.

Start building:

```bash
# Build the full firmware
make -j$(nproc)

# Or compile only this theme package
make package/luci-theme-md3/compile V=s
```

The generated `.apk` or `.ipk` package will be placed in `bin/packages/<arch>/base/` (or `luci/`).

### Method 2: Add via `feeds.conf.default`

Add this repository to `feeds.conf.default`, then update and install:

```bash
./scripts/feeds update -a
./scripts/feeds install luci-theme-md3
```

## Manual Installation

Download the matching package from GitHub Releases, upload it to your router, and run:

### OpenWrt 25.12+ (`apk`)

```sh
apk add --allow-untrusted luci-theme-md3-*.apk
```

### OpenWrt 24.10 (`opkg`)

```sh
opkg install luci-theme-md3_*.ipk
```

### Enable the Theme

After installation, switch to the MD3 theme using either method:

1. **Web UI**: Go to **System → System → Language and Style**, set **Design** to **MD3**, and click **Save & Apply**.
2. **CLI**:
   ```sh
   uci set luci.main.mediaurlbase='/luci-static/md3'
   uci commit luci
   ```

## Note

The code in this repository was primarily generated with Gemini Neon. It has not undergone a strict security/code audit and has only been checked for UI/visual compatibility. Use at your own discretion.

## License

This project is open-sourced under the [MIT](LICENSE) License.
