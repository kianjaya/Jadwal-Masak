/* Ikon garis bergaya Lucide (SVG sprite inline, tanpa CDN). Pakai: ik('home') — selalu dipasangkan dengan teks. */
(function () {
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    utensils: '<path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v6M10 3v7a3 3 0 0 1-3 3"/><path d="M17 21V3c-2.500 1-4 4-4 8 0 2 1 3 4 3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    cart: '<circle cx="9" cy="20" r="1.500"/><circle cx="18" cy="20" r="1.500"/><path d="M2 3h3l2.700 12.400a1 1 0 0 0 1 .8h9.300a1 1 0 0 0 1-.8L21 7H6"/>',
    more: '<circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.200 3 3 5-6"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.300 5.700M20 4v7h-7"/>',
    shuffle: '<path d="M3 17h3a5 5 0 0 0 4-2l4-6a5 5 0 0 1 4-2h3M18 5l3 2-3 2M3 7h3a5 5 0 0 1 4 2M14 15a5 5 0 0 0 4 2h3M18 15l3 2-3 2"/>',
    alert: '<path d="M12 3.500 2.500 20h19z"/><path d="M12 10v4M12 17.200v.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    edit: '<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/>',
    star: '<path d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.9z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    'chev-r': '<path d="m9 6 6 6-6 6"/>', 'chev-l': '<path d="m15 6-6 6 6 6"/>', 'chev-d': '<path d="m6 9 6 6 6-6"/>',
    sort: '<path d="M7 15V5m0 0-3 3m3-3 3 3M17 9v10m0 0-3-3m3 3 3-3"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    heart: '<path d="M12 20s-8-4.700-8-11a4.500 4.500 0 0 1 8-2.600A4.500 4.500 0 0 1 20 9c0 6.300-8 11-8 11z"/>',
    chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    'cal-x': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M10 14l4 4M14 14l-4 4"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.500" r="1"/>',
    users: '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .7 3 2.600 3 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    up: '<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2.300l-1.300 6.400a2 2 0 0 1-2 1.600H7"/>',
    down: '<path d="M17 13V4h3v9zM17 13l-4 8a2 2 0 0 1-2-2v-4H5a2 2 0 0 1-2-2.300L4.300 6.600A2 2 0 0 1 6.300 5H17"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.500 5 3.500-5 3.500z"/>',
    flame: '<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2"/>',
    send: '<path d="M21 3 10 13M21 3l-6.500 18-3.500-8-8-3.500z"/>',
    file: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M19.100 4.900 17 7M7 17l-2.100 2.100"/>',
    swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2.500"/><path d="M11 18h2"/>'
  };
  var s = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true">';
  Object.keys(P).forEach(function (k) { s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + P[k] + '</symbol>'; });
  var d = document.createElement('div'); d.innerHTML = s + '</svg>'; document.body.insertBefore(d.firstChild, document.body.firstChild);
  window.ik = function (n, k) { return '<svg class="ik ' + (k || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
})();
