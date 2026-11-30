// Gera campanhas.json a partir de content/campanhas/*.json.
// Diferente do build de imóveis, uma campanha com erro é IGNORADA (com aviso)
// e não impede as demais de serem publicadas.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'content', 'campanhas');
const outFile = path.join(__dirname, '..', 'campanhas.json');

const PUBLICOS = ['Proprietários', 'Corretores', 'Advogados'];
const SERVICOS = ['Regularização / Habite-se', 'Condomínio e incorporação', 'Reforme & Alugue', 'Avaliação de imóveis', 'Todos os serviços'];

const texto = (v) => (v === undefined || v === null ? '' : String(v).trim());
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
const avisos = [];
const campanhas = [];

files.forEach((f) => {
  let d;
  try {
    d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  } catch (e) {
    avisos.push(`${f}: JSON inválido (${e.message}) — ignorada`);
    return;
  }
  if (d.ativo === false) return;
  const problemas = [];
  if (!texto(d.titulo)) problemas.push('sem título');
  if (!texto(d.texto)) problemas.push('sem texto');
  if (!PUBLICOS.includes(d.publico)) problemas.push(`público inválido ("${d.publico}")`);
  if (!SERVICOS.includes(d.servico)) problemas.push(`serviço inválido ("${d.servico}")`);
  if (problemas.length) {
    avisos.push(`${f}: ${problemas.join(', ')} — ignorada`);
    return;
  }
  const ordem = Number.isFinite(Number(d.ordem)) && texto(d.ordem) !== '' ? Number(d.ordem) : 10;
  campanhas.push({
    id: f.replace(/\.json$/, ''),
    titulo: texto(d.titulo),
    publico: d.publico,
    servico: d.servico,
    imagem: texto(d.imagem).replace(/^\/+/, ''),
    texto: texto(d.texto),
    mensagem_whatsapp: texto(d.mensagem_whatsapp),
    botao: texto(d.botao) || 'Falar no WhatsApp',
    ordem,
  });
});

campanhas.sort((a, b) => PUBLICOS.indexOf(a.publico) - PUBLICOS.indexOf(b.publico) || a.ordem - b.ordem || a.titulo.localeCompare(b.titulo, 'pt-BR'));

fs.writeFileSync(outFile, JSON.stringify(campanhas, null, 2) + '\n');
avisos.forEach((a) => console.warn('AVISO: ' + a));
console.log(`campanhas.json gerado com ${campanhas.length} campanha(s) ativa(s).`);
