const RULE_URLS = {
  adguardDns: 'https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/adguard.mrs',
  awavenue: 'https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-Clash.yaml',
  adsAll: 'https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ads-all.mrs',
  privacy: 'https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Clash/Privacy/Privacy.yaml',
  hijacking: 'https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Clash/Hijacking/Hijacking.yaml',
};

function applyMirror(url, mirror) {
  var m = String(mirror || '').trim().replace(/\/+$/, '');
  if (!m) return url;
  return m + '/' + url;
}

function cleanDomain(raw) {
  return String(raw || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .replace(/^\.+/, '');
}

function onCompile(config, ctx) {
  var s = ctx.settings || {};
  var level = String(s.level || 'standard');
  var action = String(s.rejectAction || 'REJECT') === 'REJECT-DROP' ? 'REJECT-DROP' : 'REJECT';
  var mirror = String(s.githubMirror || '').trim();
  var blockPrivacy = Boolean(s.blockPrivacy) || level === 'strict';

  var providers = [
    {
      name: 'glash_adguard_dns',
      behavior: 'domain',
      format: 'mrs',
      url: applyMirror(RULE_URLS.adguardDns, mirror),
      path: './ruleset/glash_adguard_dns.mrs',
      interval: 86400,
    },
  ];

  if (level === 'standard' || level === 'strict') {
    providers.push({
      name: 'glash_adguard_awavenue',
      behavior: 'domain',
      format: 'yaml',
      url: applyMirror(RULE_URLS.awavenue, mirror),
      path: './ruleset/glash_adguard_awavenue.yaml',
      interval: 86400,
    });
  }

  if (level === 'strict') {
    providers.push({
      name: 'glash_adguard_all',
      behavior: 'domain',
      format: 'mrs',
      url: applyMirror(RULE_URLS.adsAll, mirror),
      path: './ruleset/glash_adguard_all.mrs',
      interval: 86400,
    });
  }

  if (blockPrivacy) {
    providers.push({
      name: 'glash_adguard_privacy',
      behavior: 'classical',
      format: 'yaml',
      url: applyMirror(RULE_URLS.privacy, mirror),
      path: './ruleset/glash_adguard_privacy.yaml',
      interval: 86400,
    });
    providers.push({
      name: 'glash_adguard_hijacking',
      behavior: 'classical',
      format: 'yaml',
      url: applyMirror(RULE_URLS.hijacking, mirror),
      path: './ruleset/glash_adguard_hijacking.yaml',
      interval: 86400,
    });
  }

  for (var i = 0; i < providers.length; i++) {
    var p = providers[i];
    ctx.helpers.upsertRuleProvider(config, p.name, {
      type: 'http',
      behavior: p.behavior,
      format: p.format,
      url: p.url,
      path: p.path,
      interval: p.interval,
    });
  }

  var rules = [];
  var whiteTarget = String(s.whitelistTarget || 'DIRECT').trim() || 'DIRECT';
  var wl = Array.isArray(s.whitelistDomains) ? s.whitelistDomains : [];
  for (var w = 0; w < wl.length; w++) {
    var dom = cleanDomain(wl[w]);
    if (dom) rules.push('DOMAIN-SUFFIX,' + dom + ',' + whiteTarget);
  }

  var bl = Array.isArray(s.blacklistDomains) ? s.blacklistDomains : [];
  for (var b = 0; b < bl.length; b++) {
    var bdom = cleanDomain(bl[b]);
    if (bdom) rules.push('DOMAIN-SUFFIX,' + bdom + ',' + action);
  }

  for (var r = 0; r < providers.length; r++) {
    rules.push('RULE-SET,' + providers[r].name + ',' + action);
  }

  ctx.helpers.prependRules(config, rules);

  var aghDns = String(s.adguardHomeDns || '').trim();
  if (aghDns) {
    if (!config.dns || typeof config.dns !== 'object') {
      config.dns = { enable: true };
    }
    var ns = Array.isArray(config.dns.nameserver) ? config.dns.nameserver : [];
    if (ns.indexOf(aghDns) === -1) {
      config.dns.nameserver = [aghDns].concat(ns);
    }
    ctx.log('已将 AdGuard Home DNS (' + aghDns + ') 注入至 dns.nameserver 首位');
  }

  ctx.log(
    '[' + (ctx.profileName || 'profile') + '] 已启用 AdGuard 去广告 (' + level + '/' + action + ')：挂载 ' +
      providers.length + ' 组规则集，注入 ' + rules.length + ' 条优先规则'
  );
  return config;
}
