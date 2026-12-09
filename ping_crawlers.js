const fs = require('fs');
const path = require('path');
const https = require('https');

const KEY = '8d7f2a1b5c4e9f3a0d6e8b1c2a4f5d6e';

// Read all clean HTML URLs from docs/sitemap.xml (strictly zero .md or .pdf!)
const sitemapXml = fs.readFileSync(path.join(__dirname, 'docs', 'sitemap.xml'), 'utf8');
const pppdUrls = [...new Set(
    [...sitemapXml.matchAll(/<loc>(https:\/\/pppd\.tech\/[^<]+)<\/loc>/g)]
        .map(m => m[1])
        .filter(u => !u.endsWith('.pdf') && !u.endsWith('.md'))
)];

// Legacy mirror URLs on hmjim.github.io (root + /pppd/* 301 redirects, strictly zero .md or .pdf!)
const legacyUrls = [
    'https://hmjim.github.io/',
    'https://hmjim.github.io/pppd/',
    ...pppdUrls
        .filter(u => u !== 'https://pppd.tech/')
        .map(u => u.replace('https://pppd.tech/', 'https://hmjim.github.io/pppd/'))
];

function postIndexNow(endpointHost, siteHost, urlList) {
    return new Promise((resolve) => {
        const payload = JSON.stringify({
            host: siteHost,
            key: KEY,
            keyLocation: `https://${siteHost}/${KEY}.txt`,
            urlList
        });

        const req = https.request({
            hostname: endpointHost,
            path: '/indexnow',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Content-Length': Buffer.byteLength(payload)
            },
            timeout: 15000
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                console.log(`[IndexNow -> ${endpointHost}] host=${siteHost} (${urlList.length} URLs) -> HTTP ${res.statusCode} ${data || 'OK'}`);
                resolve({ endpointHost, siteHost, status: res.statusCode, data });
            });
        });

        req.on('error', (err) => {
            console.error(`[IndexNow -> ${endpointHost}] host=${siteHost} -> Error: ${err.message}`);
            resolve({ endpointHost, siteHost, error: err.message });
        });

        req.on('timeout', () => {
            req.destroy();
            console.error(`[IndexNow -> ${endpointHost}] host=${siteHost} -> Timeout`);
            resolve({ endpointHost, siteHost, timeout: true });
        });

        req.write(payload);
        req.end();
    });
}

async function run() {
    console.log(`Pushing ${legacyUrls.length} legacy URLs (hmjim.github.io) and ${pppdUrls.length} primary URLs (pppd.tech) via IndexNow...\n`);

    for (const endpoint of ['yandex.com', 'api.indexnow.org', 'www.bing.com']) {
        await postIndexNow(endpoint, 'hmjim.github.io', legacyUrls);
        await postIndexNow(endpoint, 'pppd.tech', pppdUrls);
    }

    console.log('\nDone!');
}

run();
