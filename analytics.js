(function () {
    const STORAGE_KEY = '_visitor_id';
    let visitorId = null;

    try {
        visitorId = localStorage.getItem(STORAGE_KEY);
        if (!visitorId) {
            visitorId = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
            localStorage.setItem(STORAGE_KEY, visitorId);
        }
    } catch (e) {
    }

    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const params = new URLSearchParams(window.location.search);
    const nav = performance.getEntriesByType('navigation')[0];
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    const payload = {
        visitor_id: visitorId,
        project_key: pathParts[0] || 'main',
        ref: params.get('ref') || null,
        page: {
            url: window.location.href,
            path: window.location.pathname,
            title: document.title,
            referrer: document.referrer || null,
            nav_type: nav ? nav.type : null,
            load_ms: nav ? Math.round(nav.loadEventEnd) : null
        },
        device: {
            user_agent: navigator.userAgent,
            language: navigator.language || null,
            languages: navigator.languages || [],
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
            screen: `${window.screen.width}x${window.screen.height}`,
            viewport: `${window.innerWidth}x${window.innerHeight}`,
            dpr: window.devicePixelRatio || 1,
            touch_points: navigator.maxTouchPoints || 0,
            cpu_cores: navigator.hardwareConcurrency || null,
            ram_gb: navigator.deviceMemory || null,
            dark_mode: window.matchMedia('(prefers-color-scheme: dark)').matches
        },
        network: conn ? {
            type: conn.effectiveType || null,
            downlink_mbps: conn.downlink || null,
            rtt_ms: conn.rtt || null,
            save_data: conn.saveData || false
        } : null,
        timestamp: new Date().toISOString()
    };

    fetch('https://analytics.mmahfouz.online/api/store', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
        keepalive: true
    }).catch(() => {
    });
})();
