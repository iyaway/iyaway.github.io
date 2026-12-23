# Sileo 社区入口

- 根目录 `sileo-featured.json` 显示「加入 QQ 群」图片横幅。
- 官方 Sileo 与 RootHide 的横幅点击逻辑需要 Package ID，因此增加真实的 `iya.banana.community` 说明条目，版本 1.0、Architecture all；没有数据文件、维护脚本或依赖，不含运行代码，无需安装。
- 实机反馈证明仅有网页 Depiction 时，部分 Sileo 只显示说明文字、不渲染网页。现由索引生成器仅对 iya.banana.community 设置 `SileoDepiction: https://iyaway.github.io/community/sileo.json?v=4`，展示原生 QQ/Discord 社群按钮及外部网页备用入口；原始 deb 不变。
- 原生 QQ 按钮使用群主提供的官方邀请链接：1 群 https://qm.qq.com/q/A3XCsS5Vqo；2 群 https://qm.qq.com/q/Wyjsv0p84g。openExternal=true，不再跳转 Banana 网页。Discord 保持 https://discord.gg/vzWgenGeX6。单独保留复制群号的备用网页入口。
- 网页的 QQ 按钮也使用同一组官方邀请链接，并保留复制群号。腾讯官方链接后续是否直接唤起 QQ、显示确认页面或要求登录，由腾讯和 iOS 处理，不承诺自动加入。Discord 邀请已通过公开 API 核实有效，但未实际加入服务器。
- 仅修改索引生成器对社区说明条目的元数据，未修改任何 deb、现有插件介绍、邀请配置、私有清单、payment_endpoint 或 `repo.bananaiya.com` 授权服务。
- 原生 LG27 验证条的正文颜色由 SileoLabelView/主题控制，按钮文字由 PackageButton 固定为白色；源 API 不支持设置其文字颜色。此次未声称修复原生白字。网页单独实现高对比度浅/深配色。
- 验证：最新版 Python 10 项测试通过；说明包空 payload、无脚本/依赖、网页 depiction 和 banner 绑定检查通过；Chrome 375px 浅/深两种模式验证群号、复制交互、无溢出/JS 错误、主要文字对比度 >=4.5:1。
- 未在真实 Sileo 或 QQ 上执行点击/加群测试。刷新源后仍可能需要退出重进 Sileo以更新横幅缓存。

核对源码：Sileo/Sileo `c9f70158a037dc76b91c450e72af2de0514dd3ee` 的 CategoryViewController、FeaturedBannersView、PaymentAuthenticationBannerView、SileoLabelView、PackageButton；以及 roothide/Sileo-roothide/main 的 FeaturedBannersView。


