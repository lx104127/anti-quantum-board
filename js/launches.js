(function () {
  const STATUS_LABEL = {
    upcoming: "即将开始",
    ongoing: "进行中",
    ended: "已结束"
  };
  const STATUS_CLASS = {
    upcoming: "s-upcoming",
    ongoing: "s-ongoing",
    ended: "s-ended"
  };
  const CATEGORIES = ["IDO", "IEO", "ICO", "铭文", "NFT", "公平发射", "概念链"];
  const CATEGORY_CLASS = {
    IDO: "c-sale",
    IEO: "c-sale",
    ICO: "c-sale",
    "铭文": "c-insc",
    NFT: "c-nft",
    "公平发射": "c-fair",
    "概念链": "c-chain"
  };
  const SALE = { IDO: true, IEO: true, ICO: true };

  function categoryOf(item) {
    return item.category || item.sale_type || "未分类";
  }
  function isSale(item) {
    return !!SALE[categoryOf(item)];
  }
  function tickerText(item) {
    if (item.ticker) return item.ticker;
    const cat = categoryOf(item);
    if (cat === "铭文" || cat === "NFT") return "无代币代号";
    return "代号未标明";
  }
  function shownText(value) {
    return typeof value === "string" && value.trim() ? value.trim() : "";
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function httpsUrl(value) {
    if (typeof value !== "string" || !value) return "";
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") return "";
      return url.href;
    } catch (e) {
      return "";
    }
  }

  function formatUsd(n) {
    if (n == null || n === "" || !Number.isFinite(Number(n))) return "未标明";
    const num = Number(n);
    const abs = Math.abs(num);
    const digits = abs >= 1 ? 2 : abs >= 0.01 ? 6 : 8;
    return "$" + num.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits
    });
  }

  function formatRaise(n) {
    if (n == null || n === "" || !Number.isFinite(Number(n))) return "未标明";
    const num = Number(n);
    if (num >= 1e6) {
      const millions = num / 1e6;
      const digits = Number.isInteger(millions) || millions >= 10 ? 0 : 2;
      return "$" + millions.toFixed(digits).replace(/\.00$/, "") + "M";
    }
    if (num >= 10000 && num % 1000 === 0) return "$" + (num / 1000).toFixed(0) + "K";
    return "$" + num.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  function shortDay(iso) {
    const parts = String(iso || "").split("-");
    if (parts.length !== 3) return "";
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!month || !day) return "";
    return month + "月" + day + "日";
  }

  function formatWindow(item) {
    const start = shortDay(item.start);
    const end = shortDay(item.end);
    if (start && end) return start + " – " + end;
    return start || end || "未标明";
  }

  function chainText(item) {
    if (!item.chain) return "未标明";
    return item.chain + (item.chain_uncertain ? "（待核）" : "");
  }

  function fact(label, value) {
    const box = el("div", "fact");
    box.append(el("b", "", value), el("span", "", label));
    return box;
  }

  function textLink(href, label) {
    const a = document.createElement("a");
    a.className = "chip-link";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    return a;
  }

  function addNote(card, text) {
    if (typeof text === "string" && text.trim()) card.append(el("p", "quote-note", text.trim()));
  }

  function renderCard(item) {
    const card = el("article", "card");
    const top = el("div", "card-top");
    const mark = el("div", "logo");
    mark.setAttribute("aria-hidden", "true");
    const letters = String(item.mark || item.ticker || item.name || "·").replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, "").slice(0, 3) || "·";
    mark.append(el("span", "", letters));
    const titles = el("div");
    titles.append(el("h3", "", item.name));
    const pad = item.launchpad || "平台未标明";
    titles.append(el("p", "meta", tickerText(item) + " · " + pad));
    top.append(mark, titles);

    const badges = el("div", "badges");
    const status = item.status;
    const cat = categoryOf(item);
    badges.append(el("span", "tag " + (STATUS_CLASS[status] || "type"), STATUS_LABEL[status] || "状态未标明"));
    badges.append(el("span", "tag " + (CATEGORY_CLASS[cat] || "type"), cat));
    if (item.chain_uncertain || item.status_note) badges.append(el("span", "tag s-unsure", "有字段待核"));

    const facts = el("div", "launch-facts");
    const windowBox = el("div", "fact");
    if (item.start || item.end) {
      const when = document.createElement("time");
      when.dateTime = item.start || item.end;
      when.textContent = formatWindow(item);
      windowBox.append(when);
    } else {
      windowBox.append(el("b", "", "未标明"));
    }
    windowBox.append(el("span", "", "窗口"));
    facts.append(windowBox);
    const priceLabel = isSale(item) ? "发售价 · 非现价" : "参与价 · 非现价";
    const priceValue = shownText(item.price_text) || formatUsd(item.sale_price_usd);
    facts.append(fact(priceLabel, priceValue));
    const scaleLabel = isSale(item) ? "募集 · 日历标注" : "规模";
    const scaleValue = shownText(item.scale) || formatRaise(item.raise_usd);
    facts.append(fact(scaleLabel, scaleValue));
    facts.append(fact("链", chainText(item)));

    card.append(top, badges, el("p", "blurb", item.note || "来源页没有一句话说明。"), facts);
    addNote(card, item.raise_note);
    addNote(card, item.status_note);
    addNote(card, item.chain_note);

    const links = el("div", "links");
    const source = httpsUrl(item.source);
    if (source) links.append(textLink(source, "来源"));
    const web = httpsUrl(item.links && item.links.web);
    if (web) links.append(textLink(web, "官网"));
    const padUrl = httpsUrl(item.links && item.links.pad);
    if (padUrl) links.append(textLink(padUrl, "Launchpad"));
    const extra = httpsUrl(item.links && item.links.extra);
    if (extra) links.append(textLink(extra, "补充"));
    if (links.childNodes.length) card.append(links);
    return card;
  }

  function sortItems(items, mode) {
    const rank = { upcoming: 0, ongoing: 1, ended: 2 };
    return items.slice().sort(function (a, b) {
      if (mode === "history") {
        return String(b.end || "").localeCompare(String(a.end || "")) || String(a.name || "").localeCompare(String(b.name || ""), "zh");
      }
      const byStatus = (rank[a.status] == null ? 9 : rank[a.status]) - (rank[b.status] == null ? 9 : rank[b.status]);
      if (byStatus) return byStatus;
      const key = a.status === "ongoing" ? "end" : "start";
      return String(a[key] || "").localeCompare(String(b[key] || "")) || String(a.name || "").localeCompare(String(b.name || ""), "zh");
    });
  }

  function mount(section, data) {
    const mode = section.getAttribute("data-launch-mode") === "history" ? "history" : "live";
    const meta = section.querySelector("[data-launch-meta]");
    const disclaimer = section.querySelector("[data-launch-disclaimer]");
    const filters = section.querySelector("[data-launch-filters]");
    const grid = section.querySelector("[data-launch-grid]");
    if (disclaimer && data.disclaimer) disclaimer.textContent = data.disclaimer;

    const items = Array.isArray(data.items) ? data.items.filter(function (item) { return item && item.name; }) : [];
    const pool = items.filter(function (item) {
      return mode === "history"
        ? item.status === "ended"
        : item.status === "upcoming" || item.status === "ongoing";
    });
    if (meta) {
      const bits = [data.updated_at_label || "日期未标注"];
      bits.push(mode === "history" ? "已结束 " + pool.length : "看板 " + pool.length);
      meta.textContent = bits.join(" · ");
    }

    let currentStatus = "全部";
    let currentKind = "全部";
    function visible() {
      return pool.filter(function (item) { return passesStatus(item) && passesKind(item); });
    }
    function draw() {
      paintChips(filters, "status", currentStatus);
      paintChips(kinds, "kind", currentKind);
      const list = sortItems(visible(), mode);
      grid.replaceChildren();
      if (!list.length) {
        const narrowed = currentStatus !== "全部" || currentKind !== "全部";
        grid.append(el("p", "empty", narrowed
          ? "这个筛选下没有条目。"
          : (mode === "history"
            ? "历史页里还没有已结束的条目。"
            : "这一栏现在没有即将开始或进行中的打新。")));
        return;
      }
      list.forEach(function (item) { grid.append(renderCard(item)); });
    }
    function passesStatus(item) {
      if (mode !== "live" || currentStatus === "全部") return true;
      const key = currentStatus === "即将开始" ? "upcoming" : "ongoing";
      return item.status === key;
    }
    function passesKind(item) {
      return currentKind === "全部" || categoryOf(item) === currentKind;
    }
    function countWhere(group, label) {
      return pool.filter(function (item) {
        const statusOk = group === "status"
          ? (label === "全部" || item.status === (label === "即将开始" ? "upcoming" : "ongoing"))
          : passesStatus(item);
        const kindOk = group === "kind"
          ? (label === "全部" || categoryOf(item) === label)
          : passesKind(item);
        return statusOk && kindOk;
      }).length;
    }
    function fillChips(container, labels, group) {
      container.replaceChildren();
      container.hidden = false;
      labels.forEach(function (label) {
        const button = el("button", "chip", label);
        button.type = "button";
        button.dataset.label = label;
        button.dataset.group = group;
        button.addEventListener("click", function () {
          if (group === "status") currentStatus = label;
          else currentKind = label;
          draw();
        });
        container.append(button);
      });
    }
    function paintChips(container, group, active) {
      if (!container) return;
      container.querySelectorAll("button").forEach(function (btn) {
        const label = btn.dataset.label;
        const on = label === active;
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.textContent = label + " " + countWhere(group, label);
      });
    }

    if (filters && mode === "live") {
      fillChips(filters, ["全部", "即将开始", "进行中"], "status");
    } else if (filters) {
      filters.hidden = true;
    }

    const kinds = section.querySelector("[data-launch-kinds]");
    if (kinds) {
      const present = CATEGORIES.filter(function (cat) {
        return pool.some(function (item) { return categoryOf(item) === cat; });
      });
      pool.forEach(function (item) {
        const cat = categoryOf(item);
        if (present.indexOf(cat) === -1) present.push(cat);
      });
      fillChips(kinds, ["全部"].concat(present), "kind");
    }
    draw();
  }

  async function start() {
    const sections = document.querySelectorAll("[data-launch-mode]");
    if (!sections.length) return;
    let data;
    try {
      const res = await fetch("./data/launches.json", { cache: "no-store" });
      if (!res.ok) throw new Error("launches " + res.status);
      data = await res.json();
    } catch (err) {
      console.warn(err);
      sections.forEach(function (section) {
        const meta = section.querySelector("[data-launch-meta]");
        const grid = section.querySelector("[data-launch-grid]");
        if (meta) meta.textContent = "打新日历暂时读不到";
        if (grid) grid.replaceChildren(el("p", "empty", "没能读到 data/launches.json。"));
      });
      return;
    }
    sections.forEach(function (section) { mount(section, data); });
  }

  start();
})();
