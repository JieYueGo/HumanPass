(function(global) {
    'use strict';

    var VERIFY_PAGE = global.__VERIFY_PAGE || '人机验证.html';
    var scripts = document.getElementsByTagName('script');
    var thisScript = scripts[scripts.length - 1];
    if (thisScript && thisScript.dataset && thisScript.dataset.page) {
        VERIFY_PAGE = thisScript.dataset.page;
    }

    var VT_PARAM = 'vt_result';
    var VT_PENDING_KEY = '_vt_pending';

    // Verify sessionStorage is available
    try { var t = '_test_'; sessionStorage.setItem(t, t); sessionStorage.removeItem(t); } catch(e) {
        return;
    }

    var params = new URLSearchParams(global.location.search);
    var vtResult = params.get(VT_PARAM);
    var vtPending = sessionStorage.getItem(VT_PENDING_KEY);

    if (vtResult) {
        sessionStorage.removeItem(VT_PENDING_KEY);
        if (vtPending === vtResult) {
            var cleanParams = new URLSearchParams(global.location.search);
            cleanParams.delete(VT_PARAM);
            var qs = cleanParams.toString();
            var cleanUrl = global.location.origin + global.location.pathname + (qs ? '?' + qs : '');
            global.history.replaceState({}, document.title, cleanUrl);
            return;
        }
    }

    var tokenBytes = new Uint8Array(16);
    crypto.getRandomValues(tokenBytes);
    var token = Array.from(tokenBytes, function(b) {
        return b.toString(16).padStart(2, '0');
    }).join('');
    sessionStorage.setItem(VT_PENDING_KEY, token);

    var returnUrl = global.location.href;
    var sep = VERIFY_PAGE.indexOf('?') >= 0 ? '&' : '?';
    global.location.replace(VERIFY_PAGE + sep + 'returnUrl=' + encodeURIComponent(returnUrl) + '&vt_pending=' + encodeURIComponent(token));
})(window);
