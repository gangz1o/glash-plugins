# AdGuard 去广告与 DNS 净化

无需额外安装第三方容器，一键在 Mihomo 内核层启用 **AdGuard DNS Filter** 去广告能力，兼容 Docker、NAS、OpenWrt（256MB 低内存设备推荐精简档）与华硕梅林。

## 三档拦截强度说明
- **精简防误杀 (`lite`)**：仅挂载 MetaCubeX 编译的二进制 `adguard.mrs`（源自 AdGuard DNS Filter），内存极省、误杀率极低。
- **标准推荐 (`standard`)**：`adguard.mrs` + **秋风 AWAvenue** 规则，针对国产 App 开屏广告与信息流广告效果显著。
- **强力拦截 (`strict`)**：标准 + `category-ads-all.mrs` 全量广告库 + `Privacy`（隐私追踪）+ `Hijacking`（运营商劫持）。

## 常见问题
- **某个网站/App 领券或页面打不开怎么办？** 直接把对应域名填进「防误杀白名单域名」，白名单规则始终排在所有拦截规则之前。
- **想联动自己部署的 AdGuard Home？** 在表单底部填入 AdGuard Home DNS 地址（如 `127.0.0.1:5353`）即可自动写入 `dns.nameserver` 首位。
