#
# Copyright (C) 2026 luci-theme-md3 contributors
#
# This is free software, licensed under the MIT License.
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=Material Design 3 (MD3) Theme for LuCI
LUCI_DEPENDS:=+luci-base

PKG_VERSION:=1.1.1
PKG_RELEASE:=1
PKG_LICENSE:=MIT

define Package/luci-theme-md3/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	uci -q delete luci.themes.MD3
	uci commit luci
}
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
