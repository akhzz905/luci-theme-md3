# luci-theme-md3

中文 | [English](README_EN.md)

一款面向现代 OpenWrt LuCI 的 **Material Design 3 (MD3)** 主题。

## 兼容性说明

- **支持**：基于 `ucode` 模板引擎的现代 OpenWrt LuCI（**OpenWrt 24.10 / 25.12 及以上版本**）。
- **不支持**：基于旧版 Lua 模板引擎的 OpenWrt 23.05 及更早源码分支。

## 编译进 OpenWrt 固件

### 方式一：直接拉取到 `package/` 目录

在 OpenWrt 源码根目录下执行（请先确保已运行过 `./scripts/feeds update -a && ./scripts/feeds install -a`）：

```bash
git clone https://github.com/akhzz905/luci-theme-md3.git package/luci-theme-md3
```

随后运行配置菜单并选中本主题：

```bash
make menuconfig
```

在菜单中进入：

```text
LuCI ---> 4. Themes ---> luci-theme-md3
```

- 按空格选择 **`[*]`**：直接编译进固件镜像。
- 按空格选择 **`[M]`**：仅编译为独立安装包。

开始编译：

```bash
# 编译完整固件
make -j$(nproc)

# 或仅单独编译本主题包
make package/luci-theme-md3/compile V=s
```

编译生成的 `.apk` 或 `.ipk` 安装包位于 `bin/packages/<arch>/base/`（或 `luci/`）目录中。

### 方式二：通过 `feeds.conf.default` 引入

在 `feeds.conf.default` 中添加仓库源后更新安装：

```bash
./scripts/feeds update -a
./scripts/feeds install luci-theme-md3
```

## 手动安装安装包

从 GitHub Releases 下载对应的安装包并上传至路由器后执行：

### OpenWrt 25.12+（`apk`）

```sh
apk add --allow-untrusted luci-theme-md3-*.apk
```

### OpenWrt 24.10（`opkg`）

```sh
opkg install luci-theme-md3_*.ipk
```

### 启用主题

安装完成后，可通过以下任一方式切换为 MD3 主题：

1. **Web 界面**：进入 **系统 → 系统 → 语言和界面**，将「设计主题」切换为 **MD3** 并保存应用。
2. **命令行**：
   ```sh
   uci set luci.main.mediaurlbase='/luci-static/md3'
   uci commit luci
   ```
## 说明

本仓库代码主要由Gemini Neon完成，代码未经严格审计，仅对适配效果进行了检查，介意勿用。

## 开源协议

本项目基于 [MIT](LICENSE) 协议开源。
