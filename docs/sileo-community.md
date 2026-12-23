# Sileo 社区入口

- 根目录 `sileo-featured.json` 显示「加入 QQ 群」图片横幅。
- 官方 Sileo 与 RootHide 的横幅点击逻辑需要 Package ID，因此增加真实的 `iya.banana.community` 说明条目，版本 1.0、Architecture all；没有数据文件、维护脚本或依赖，不含运行代码，无需安装。
- 实机反馈证明仅有网页 Depiction 时，部分 Sileo 只显示说明文字、不渲染网页。现由索引生成器仅对 iya.banana.community 设置 `SileoDepiction: https://iyaway.github.io/community/sileo.json?v=3`，展示原生 QQ/Discord 社群按钮及外部网页备用入口；原始 deb 不变。
- 原生详情页用三个原生社群按钮：QQ 1/2 群分别打开 HTTPS 网页的对应群入口，Discord 打开 https://discord.gg/vzWgenGeX6。避免在 Sileo 原生按钮内使用不支持的 mqqapi scheme。
- 网页列出 1126594257、1140458343 和 Discord「Banana's Tweak & App」，提供 QQ scheme 唤起尝试及复制群号备用。未提供腾讯签发的群邀请链接/key，不能保证所有 QQ/iOS 版本直接打开群资料；可后续把按钮换为群主提供的正式分享链接。Discord 邀请已通过公开 API 核实有效，但未实际加入服务器。
- 仅修改索引生成器对社区说明条目的元数据，未修改任何 deb、现有插件介绍、邀请配置、私有清单、payment_endpoint 或 `repo.bananaiya.com` 授权服务。
- 原生 LG27 验证条的正文颜色由 SileoLabelView/主题控制，按钮文字由 PackageButton 固定为白色；源 API 不支持设置其文字颜色。此次未声称修复原生白字。网页单独实现高对比度浅/深配色。
- 验证：最新版 Python 10 项测试通过；说明包空 payload、无脚本/依赖、网页 depiction 和 banner 绑定检查通过；Chrome 375px 浅/深两种模式验证群号、复制交互、无溢出/JS 错误、主要文字对比度 >=4.5:1。
- 未在真实 Sileo 或 QQ 上执行点击/加群测试。刷新源后仍可能需要退出重进 Sileo以更新横幅缓存。

核对源码：Sileo/Sileo `c9f70158a037dc76b91c450e72af2de0514dd3ee` 的 CategoryViewController、FeaturedBannersView、PaymentAuthenticationBannerView、SileoLabelView、PackageButton；以及 roothide/Sileo-roothide/main 的 FeaturedBannersView。

