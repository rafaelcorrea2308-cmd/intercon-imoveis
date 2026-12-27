// Gera uma página própria para cada anúncio: imovel/{id}/index.html
// (a partir do modelo imovel.html e do properties.json).
// Assim o contador de visitas separa os anúncios e o link enviado no
// WhatsApp mostra a foto e o título do imóvel.
// Não edite a pasta "imovel/" à mão: ela é refeita a cada publicação.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const raiz = path.join(__dirname, '..');
const SITE = 'https://interconconsultoria.com.br';
const LOGO = `${SITE}/assets/logo-share.png`;
const LIMITE_ORIGINAL = 500 * 1024; // acima disso o WhatsApp pode não mostrar a foto

let sharp = null;
try { sharp = require('sharp'); } catch (e) { console.warn('sharp ausente: usando as fotos originais na prévia.'); }

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function resumo(texto) {
    const t = String(texto || '').replace(/\s+/g, ' ').trim();
    if (t.length <= 160) return t;
    return t.slice(0, 157).replace(/\s+\S*$/, '') + '...';
}

async function capa(p, pasta) {
    const foto = (p.imagens || []).find((m) => m && m.tipo !== 'video' && m.src);
    if (!foto) return { url: LOGO, w: 1200, h: 1200 };
    const rel = foto.src.replace(/^\//, '');
    const arq = path.join(raiz, rel);
    if (!fs.existsSync(arq)) return { url: LOGO, w: 1200, h: 1200 };
    if (sharp) {
        try {
            const { data, info } = await sharp(arq).rotate()
                .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
                .flatten({ background: '#ffffff' }).jpeg({ quality: 78 }).toBuffer({ resolveWithObject: true });
            fs.writeFileSync(path.join(pasta, 'capa.jpg'), data);
            const v = crypto.createHash('sha1').update(data).digest('hex').slice(0, 8);
            return { url: `${SITE}/imovel/${p.id}/capa.jpg?v=${v}`, w: info.width, h: info.height };
        } catch (e) { console.warn(`Anúncio ${p.id}: não consegui reduzir a capa (${e.message}).`); }
    }
    if (fs.statSync(arq).size > LIMITE_ORIGINAL) return { url: LOGO, w: 1200, h: 1200 };
    return { url: `${SITE}/${encodeURI(rel)}` };
}

(async () => {
    const modelo = fs.readFileSync(path.join(raiz, 'imovel.html'), 'utf8');
    const { imoveis } = JSON.parse(fs.readFileSync(path.join(raiz, 'properties.json'), 'utf8'));
    const re = /<!-- cabecalho-anuncio -->[\s\S]*?<!-- \/cabecalho-anuncio -->/;
    if (!re.test(modelo)) throw new Error('imovel.html sem a marca "cabecalho-anuncio"');

    const saida = path.join(raiz, 'imovel');
    fs.rmSync(saida, { recursive: true, force: true });
    let n = 0;
    for (const p of imoveis) {
        if (!/^[\w-]+$/.test(String(p.id))) { console.warn(`Anúncio "${p.id}": id fora do padrão, sem página própria.`); continue; }
        const pasta = path.join(saida, String(p.id));
        fs.mkdirSync(pasta, { recursive: true });
        const img = await capa(p, pasta);
        const url = `${SITE}/imovel/${p.id}/`;
        const desc = esc(resumo(p.descricao));
        const cab = [
            '<base href="/">',
            `<title>${esc(p.titulo)} | InterCon</title>`,
            `<meta name="description" content="${desc}">`,
            `<link rel="canonical" href="${url}">`,
            `<meta property="og:title" content="${esc(p.titulo)}">`,
            `<meta property="og:description" content="${desc}">`,
            `<meta property="og:url" content="${url}">`,
            '<meta property="og:site_name" content="InterCon Consultoria Imobiliária">',
            `<meta property="og:image" content="${img.url}">`,
            ...(img.w ? [`<meta property="og:image:width" content="${img.w}">`, `<meta property="og:image:height" content="${img.h}">`] : []),
            '<meta property="og:type" content="website">',
        ].join('\n');
        fs.writeFileSync(path.join(pasta, 'index.html'), modelo.replace(re, () => cab));
        n++;
    }
    console.log(`${n} páginas de anúncio geradas em imovel/.`);
})().catch((e) => { console.error(e); process.exit(1); });
