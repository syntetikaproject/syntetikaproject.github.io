/* Blog data + safe Markdown rendering (GitHub Issues as CMS) */
const REPO = 'syntetikaproject/syntetikaproject.github.io';
const API = `https://api.github.com/repos/${REPO}`;
const CACHE_KEY = 'syntetika_blog_cache_v3';
const CACHE_TIME = 2 * 60 * 1000; // 2 menit

/* ===== Utilities ===== */

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function safeColor(color) {
    return /^[0-9a-f]{6}$/i.test(color || '') ? color : '00e5ff';
}

function labelsHtml(labels) {
    return (labels || []).map((label) => {
        const color = safeColor(label.color);
        return `<span class="blog-label" style="background:#${color}1f;color:#${color};border-color:#${color}40">${escapeHtml(label.name)}</span>`;
    }).join('');
}

function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/* ===== Markdown ===== */

function sanitizeUrl(url, allowMailto) {
    const value = String(url || '').trim();
    if (/^(https?:\/\/|\/|\.\/|#)/i.test(value)) return value;
    if (allowMailto && /^mailto:/i.test(value)) return value;
    return '';
}

function inlineMarkdown(text) {
    const codes = [];
    const media = [];
    const rawImages = [];

    // Inline code first so its contents are never parsed.
    let out = String(text).replace(/`([^`\n]+)`/g, (match, code) => {
        codes.push(`<code>${escapeHtml(code)}</code>`);
        return `\u0001${codes.length - 1}\u0001`;
    });

    // Raw <img> tags that GitHub inserts when an image is pasted into an issue.
    out = out.replace(/<img\b[^>]*?\/?>/gi, (match) => {
        const matchSrc = match.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        const safeSrc = matchSrc ? sanitizeUrl(matchSrc[1]) : '';
        if (!safeSrc) return '';

        const matchAlt = match.match(/\balt\s*=\s*["']([^"']*)["']/i);
        const alt = matchAlt ? matchAlt[1] : '';
        rawImages.push(`<img src="${escapeHtml(safeSrc)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`);
        return `\u0004${rawImages.length - 1}\u0004`;
    });

    // Escaped plain text; inserted markup is stashed so later rules can't touch it.
    out = escapeHtml(out);

    const stash = (html) => `\u0003${media.push(html) - 1}\u0003`;

    out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (match, alt, src, title) => {
        const safeSrc = sanitizeUrl(src);
        if (!safeSrc) return '';
        return stash(`<img src="${safeSrc}" alt="${alt}"${title ? ` title="${title}"` : ''} loading="lazy" decoding="async">`);
    });

    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (match, label, href, title) => {
        const safeHref = sanitizeUrl(href, true);
        if (!safeHref) return label;
        return stash(`<a href="${safeHref}"${title ? ` title="${title}"` : ''} target="_blank" rel="noopener noreferrer">${label}</a>`);
    });

    out = out.replace(/(^|[\s(])((?:https?:\/\/)[^\s<)]+)/g, (match, prefix, url) => {
        const trailing = (url.match(/[.,;:!?]+$/) || [''])[0];
        const clean = trailing ? url.slice(0, -trailing.length) : url;
        const safeUrl = sanitizeUrl(clean);
        if (!safeUrl) return match;
        return `${prefix}${stash(`<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a>`)}${trailing}`;
    });

    out = out
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/__([^_\n]+)__/g, '<strong>$1</strong>')
        .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
        .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
        .replace(/~~([^~\n]+)~~/g, '<del>$1</del>');

    out = out.replace(/\n/g, '<br>');

    out = out.replace(/\u0001(\d+)\u0001/g, (match, index) => codes[Number(index)] || '');
    out = out.replace(/\u0003(\d+)\u0003/g, (match, index) => media[Number(index)] || '');
    out = out.replace(/\u0004(\d+)\u0004/g, (match, index) => rawImages[Number(index)] || '');

    return out;
}

function isTableStart(lines, index) {
    if (index + 1 >= lines.length) return false;
    return /^\s*\|?.+\|.+\|?\s*$/.test(lines[index])
        && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1])
        && /-/.test(lines[index + 1]);
}

function splitTableRow(row) {
    return row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

function parseTable(lines, start) {
    const header = splitTableRow(lines[start]);
    const align = splitTableRow(lines[start + 1]).map((cell) => {
        if (/^:.*:$/.test(cell)) return 'center';
        if (/^:/.test(cell)) return 'left';
        if (/:$/.test(cell)) return 'right';
        return '';
    });

    const rows = [];
    let i = start + 2;
    while (i < lines.length && lines[i].trim() && /\|/.test(lines[i])) {
        rows.push(splitTableRow(lines[i]));
        i++;
    }

    const head = header.map((cell, index) =>
        `<th${align[index] ? ` style="text-align:${align[index]}"` : ''}>${inlineMarkdown(cell)}</th>`
    ).join('');

    const body = rows.map((row) => {
        const cells = header.map((_, index) => {
            const cell = row[index] || '';
            return `<td${align[index] ? ` style="text-align:${align[index]}"` : ''}>${inlineMarkdown(cell)}</td>`;
        }).join('');
        return `<tr>${cells}</tr>`;
    }).join('');

    const table = `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    return { table, next: i };
}

function parseList(lines, start, ordered) {
    const marker = ordered ? /^\s{0,3}\d+[.)]\s+/ : /^\s{0,3}[-*+]\s+/;
    const startNumber = ordered ? parseInt((lines[start].match(/\d+/) || ['1'])[0], 10) : 1;
    const items = [];
    let i = start;

    while (i < lines.length) {
        if (!marker.test(lines[i])) break;

        let content = lines[i].replace(marker, '');
        i++;

        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !marker.test(lines[i])) {
            content += `\n${lines[i].trim()}`;
            i++;
        }

        const task = content.match(/^\[([ xX])\]\s+([\s\S]*)$/);
        if (task) {
            const checked = task[1].toLowerCase() === 'x' ? ' checked' : '';
            items.push(`<li class="task-list-item"><label><input type="checkbox" disabled${checked}> ${inlineMarkdown(task[2])}</label></li>`);
        } else {
            items.push(`<li>${inlineMarkdown(content)}</li>`);
        }

        // Allow one blank line between list items.
        if (i < lines.length && !lines[i].trim()) {
            let j = i;
            while (j < lines.length && !lines[j].trim()) j++;
            if (j < lines.length && marker.test(lines[j])) i = j;
            else break;
        }
    }

    const tag = ordered ? 'ol' : 'ul';
    const startAttr = ordered && startNumber !== 1 ? ` start="${startNumber}"` : '';
    return { list: `<${tag}${startAttr}>${items.join('')}</${tag}>`, next: i };
}

function isBlockStart(lines, index) {
    const line = lines[index];
    return /^\s{0,3}#{1,6}\s+/.test(line)
        || /^\u0000(?:CODE|EMBED)\d+\u0000$/.test(line.trim())
        || /^\s{0,3}>\s?/.test(line)
        || /^\s{0,3}[-*+]\s+/.test(line)
        || /^\s{0,3}\d+[.)]\s+/.test(line)
        || /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)
        || isTableStart(lines, index);
}

const ALLOWED_EMBED_HOSTS = [
    'editor.isf.video',
    'www.youtube.com',
    'youtube.com',
    'player.vimeo.com'
];

function extractEmbeds(source) {
    const embeds = [];
    const cleaned = source.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, (match) => {
        const matchSrc = match.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        const safeSrc = matchSrc ? sanitizeUrl(matchSrc[1]) : '';
        if (!safeSrc) return '';

        let host = '';
        try {
            host = new URL(safeSrc, 'https://syntetikaproject.github.io').hostname;
        } catch (err) {
            return '';
        }

        if (ALLOWED_EMBED_HOSTS.indexOf(host) === -1) {
            embeds.push(`<p><a href="${escapeHtml(safeSrc)}" target="_blank" rel="noopener noreferrer">Buka media eksternal</a></p>`);
        } else {
            embeds.push(`<div class="embed"><iframe src="${escapeHtml(safeSrc)}" title="Konten tersemat" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`);
        }

        return `\n\u0000EMBED${embeds.length - 1}\u0000\n`;
    });

    return { cleaned, embeds };
}

function renderMarkdown(markdown) {
    const source = String(markdown || '').replace(/\r\n?/g, '\n');
    const codeBlocks = [];

    // Fenced code is extracted first so its contents are never parsed.
    const withoutCode = source.replace(/```([^\n]*)\n([\s\S]*?)```/g, (match, lang, code) => {
        const language = lang.trim().replace(/[^\w+-]/g, '');
        const cls = language ? ` class="language-${language}"` : '';
        codeBlocks.push(`<pre><code${cls}>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`);
        return `\n\u0000CODE${codeBlocks.length - 1}\u0000\n`;
    });

    // Embedded players: only allow well-known hosts, everything else becomes a link.
    const { cleaned, embeds } = extractEmbeds(withoutCode);
    const lines = cleaned.split('\n');
    const html = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        if (!line.trim()) {
            i++;
            continue;
        }

        const codeMatch = line.trim().match(/^\u0000CODE(\d+)\u0000$/);
        if (codeMatch) {
            html.push(codeBlocks[Number(codeMatch[1])]);
            i++;
            continue;
        }

        const embedMatch = line.trim().match(/^\u0000EMBED(\d+)\u0000$/);
        if (embedMatch) {
            html.push(embeds[Number(embedMatch[1])]);
            i++;
            continue;
        }

        const heading = line.match(/^\s{0,3}(#{1,6})\s+(.*)$/);
        if (heading) {
            const level = heading[1].length;
            html.push(`<h${level}>${inlineMarkdown(heading[2].trim())}</h${level}>`);
            i++;
            continue;
        }

        if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
            html.push('<hr>');
            i++;
            continue;
        }

        if (/^\s{0,3}>\s?/.test(line)) {
            const quote = [];
            while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) {
                quote.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
                i++;
            }
            html.push(`<blockquote>${renderMarkdown(quote.join('\n'))}</blockquote>`);
            continue;
        }

        if (isTableStart(lines, i)) {
            const { table, next } = parseTable(lines, i);
            html.push(table);
            i = next;
            continue;
        }

        if (/^\s{0,3}[-*+]\s+/.test(line)) {
            const { list, next } = parseList(lines, i, false);
            html.push(list);
            i = next;
            continue;
        }

        if (/^\s{0,3}\d+[.)]\s+/.test(line)) {
            const { list, next } = parseList(lines, i, true);
            html.push(list);
            i = next;
            continue;
        }

        const paragraph = [];
        while (i < lines.length && lines[i].trim() && !isBlockStart(lines, i)) {
            paragraph.push(lines[i]);
            i++;
        }

        if (paragraph.length) {
            html.push(`<p>${inlineMarkdown(paragraph.join('\n'))}</p>`);
        } else {
            i++;
        }
    }

    return html.join('\n');
}

function excerpt(markdown, maxLength = 200) {
    const text = String(markdown || '')
        .replace(/\r\n?/g, '\n')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/^\s{0,3}>\s?/gm, '')
        .replace(/^\s{0,3}[-*+]\s+/gm, '')
        .replace(/^\s{0,3}\d+[.)]\s+/gm, '')
        .replace(/[*_~`|]/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;
}

/* ===== GitHub API ===== */

function getCache() {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const cache = JSON.parse(raw);
        if (!cache || Date.now() - cache.t > CACHE_TIME) return null;
        return cache.d;
    } catch (err) {
        return null;
    }
}

function setCache(data) {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ d: data, t: Date.now() }));
    } catch (err) {
        /* Storage can be full or blocked; caching is optional. */
    }
}

function clearBlogCache() {
    try {
        localStorage.removeItem(CACHE_KEY);
    } catch (err) {
        /* Nothing to clear. */
    }
}

async function fetchJSON(url) {
    const res = await fetch(url, {
        headers: { Accept: 'application/vnd.github.v3+json' },
        cache: 'no-store'
    });

    if (!res.ok) {
        if (res.status === 403) {
            throw new Error('Batas akses GitHub tercapai. Coba lagi beberapa saat lagi.');
        }
        throw new Error(`HTTP ${res.status}`);
    }

    return res.json();
}

function normalizeIssue(issue) {
    return {
        id: issue.number,
        title: issue.title,
        body: issue.body || '',
        date: issue.created_at,
        updated: issue.updated_at,
        labels: (issue.labels || [])
            .filter((label) => (label.name || label) !== 'blog')
            .map((label) => ({
                name: label.name || String(label),
                color: label.color
            })),
        url: issue.html_url,
        comments: issue.comments
    };
}

async function fetchPosts() {
    const cached = getCache();
    if (cached) return cached;

    // Every open issue is a post; labels are optional categories.
    const issues = await fetchJSON(`${API}/issues?state=open&per_page=50`);
    // The issues endpoint also returns pull requests.
    const posts = issues.filter((issue) => !issue.pull_request).map(normalizeIssue);

    setCache(posts);
    return posts;
}

async function fetchPost(number) {
    const id = Number(number);
    if (!Number.isInteger(id) || id <= 0) throw new Error('ID post tidak valid');

    const issue = await fetchJSON(`${API}/issues/${id}`);
    return normalizeIssue(issue);
}
