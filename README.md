# 抗量子概念看板

抗量子概念个人追踪看板，非投资建议。页面汇总公开节点、项目与标的近况，只作个人笔记。

每条项目有标志，以及能核对到的官网、X、Discord、Telegram、GitHub、文档入口（没有的不显示）。加密资产的价格、24 小时涨跌和市值由浏览器直接请求 [CoinGecko](https://www.coingecko.com/) 免费接口，打开页面即可更新。美股价格和市值在构建时写入快照并标明截止日期：Yahoo 与 Nasdaq 的公开接口不向浏览器开放跨域，页面不会编造缺失数字。铭文、纯实验和没有可靠公开市场的项目显示「无可靠行情」。

Lumo 可能会每日更新项目笔记，并每小时重写 `data/x-scan.json`。

## X 扫描

「X 扫描」放在公开节点下面。页面用相对路径 `./data/x-scan.json` 读取，不直连 X，所以小时更新只需要重写这个 JSON。列表混有真讨论、叙事和蹭热 meme；规则过滤掉的可疑诈骗只显示条数，不放链接。自动索引，非投资建议。

线上地址：https://lx104127.github.io/anti-quantum-board/ 与 http://qday123.xyz/

## 小项目打新

首页「小项目打新」只放即将开始和进行中的小额 IDO / IEO / launchpad。已经结束的留在 `launches-history.html`，从看板拿掉之后还能翻到。两边都读 `data/launches.json`（`status` 为 `upcoming`、`ongoing` 或 `ended`）。

发售价和募集额是公开日历上的标注，不是二级市场现价，也不表示已经募满。链或档期对不上的字段标成待核，不补猜测数字。这一栏不是投资建议。
