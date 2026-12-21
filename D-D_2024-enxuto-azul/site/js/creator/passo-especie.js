// ============================================================
// Passo 2: escolha de especie
// Extraido de site/js/pages/creator.js sem alteracao de comportamento.
// ============================================================
import { PERICIAS } from '../dados-classes.js';
import { getEspecies, getTalentos } from '../db.js';
import { abrirModal, getDeslocamento, mdParaHtml, toast } from '../utils.js';
import { montarSeletor } from '../ui-opcoes.js';
import { deTalentos, rotuloPericia } from '../opcoes-dominio.js';
import { ESPECIES_TRACOS_ESCOLHA, FERRAMENTAS_TODAS, INSTRUMENTOS_MUSICAIS, configurarSelectsExclusivos, obterTruquesEspecie, periciasReservadasParaClasse, renderDescricaoTalento, renderEscolhasTalentoHtml, talentoExigeEscolhas, talentoNumEscolhas } from './comum.js';
import { _reconstruirTalentosBase } from './passo-antecedente.js';
import { dadosCache, personagem } from './wizard.js';
import { seloFonte, ligarSelosFonte } from '../fontes.js';

// Espécies cujo traço concede UMA perícia à escolha, gravada em `pericia_especie`.
const ESPECIES_PERICIA_UNICA = ['Humano', 'Elfo', 'Renascido', 'Warforged', 'Leonino', 'Centauro', 'Tortuga', 'Transmorfo', 'Khoravar'];

// Espécies de suplementos que concedem 1 perícia de uma lista específica (ou qualquer perícia se opcoes === null)
const ESPECIES_PERICIA_UNICA_EXTRA = {
  Leonino: {
    traco: 'Instintos de Caçador',
    descricao: 'O traço Instintos de Caçador concede proficiência em uma perícia entre Atletismo, Intimidação, Percepção ou Sobrevivência.',
    opcoes: ['Atletismo', 'Intimidação', 'Percepção', 'Sobrevivência'],
  },
  Centauro: {
    traco: 'Afinidade Natural',
    descricao: 'O traço Afinidade Natural concede proficiência em uma perícia entre Lidar com Animais, Medicina, Natureza ou Sobrevivência.',
    opcoes: ['Lidar com Animais', 'Medicina', 'Natureza', 'Sobrevivência'],
  },
  Tortuga: {
    traco: 'Instinto da Natureza',
    descricao: 'O traço Instinto da Natureza concede proficiência em uma perícia entre Lidar com Animais, Medicina, Natureza, Percepção, Furtividade ou Sobrevivência.',
    opcoes: ['Lidar com Animais', 'Medicina', 'Natureza', 'Percepção', 'Furtividade', 'Sobrevivência'],
  },
  Transmorfo: {
    traco: 'Instintos Bestiais',
    descricao: 'O traço Instintos Bestiais concede proficiência em uma perícia entre Acrobacia, Atletismo, Intimidação ou Sobrevivência.',
    opcoes: ['Acrobacia', 'Atletismo', 'Intimidação', 'Sobrevivência'],
  },
  Khoravar: {
    traco: 'Versatilidade Letal',
    descricao: 'O traço Versatilidade Letal concede proficiência em uma perícia à sua escolha.',
    opcoes: null,
  },
};

// Espécies de suplementos que concedem 2 perícias de uma lista específica
const ESPECIES_DUAS_PERICIAS_EXTRA = {
  Metamorfo: {
    traco: 'Instintos Metamorfos',
    descricao: 'O traço Instintos Metamorfos concede proficiência em duas perícias entre Atuação, Enganação, Intimidação, Intuição ou Persuasão.',
    opcoes: ['Atuação', 'Enganação', 'Intimidação', 'Intuição', 'Persuasão'],
  },
  'Povo-Lagarto': {
    traco: 'Conhecimento da Natureza',
    descricao: 'O traço Conhecimento da Natureza concede proficiência em duas perícias entre Lidar com Animais, Medicina, Natureza, Percepção, Furtividade ou Sobrevivência.',
    opcoes: ['Lidar com Animais', 'Medicina', 'Natureza', 'Percepção', 'Furtividade', 'Sobrevivência'],
  },
};

// ============================================================
// PASSO 2: ESPÉCIE
// ============================================================
export async function renderStepEspecie(el) {
  try {
    let especies = dadosCache.especies;

    // Fallback defensivo: se cache vier vazio, recarregar espécies
    if (!Array.isArray(especies) || especies.length === 0) {
      const especiesData = await getEspecies();
      dadosCache.especies = especiesData?.especies || [];
      especies = dadosCache.especies;
    }

    if (!Array.isArray(especies) || especies.length === 0) {
      el.innerHTML = `
        <h3 style="margin-bottom:12px">Escolha sua Espécie</h3>
        <div class="info-box warning">
          Nao foi possivel carregar as especies agora. Tente recarregar a lista.
        </div>
        <button class="btn btn-primary" id="btn-recarregar-especies">Recarregar espécies</button>
      `;

      document.getElementById('btn-recarregar-especies')?.addEventListener('click', async () => {
        const especiesData = await getEspecies();
        dadosCache.especies = especiesData?.especies || [];
        renderStepEspecie(el);
      });
      return;
    }

  // Resumo compacto se ja tem especie selecionada
  let resumoHtml = '';
  if (personagem.especie) {
    const esp = especies.find(e => e.nome === personagem.especie);
    const isCustom = !!personagem.especie_custom;
    const qtdTracos = isCustom ? (personagem.especie_custom.tracos?.length || 0) : (esp?.tracos?.length || 0);
    const tracosEsc = personagem.tracos_escolhidos?.length ? ' | ' + personagem.tracos_escolhidos.join(', ') : '';
    const customBadge = isCustom ? '<span class="selo-fonte" style="cursor:default">Personalizada</span>' : seloFonte(esp?.fonte);
    resumoHtml = `
      <div class="selecao-resumo">
        <div class="resumo-info">
          <div class="resumo-titulo">${personagem.especie}${customBadge}</div>
          <div class="resumo-detalhe">${qtdTracos} traços${tracosEsc}</div>
        </div>
        <button class="btn btn-outline btn-sm" id="btn-alterar-especie">Alterar</button>
      </div>`;
  }

  el.innerHTML = `
    <h3 style="margin-bottom:12px">Escolha sua Espécie</h3>
    <div class="opcao-grid ampla" id="grid-especies">
      <div class="opcao-card ${personagem.especie_custom ? 'selecionada' : ''}" id="card-especie-custom" style="border-style:dashed;border-color:var(--primary)">
        <span class="opcao-check"></span>
        <div class="opcao-nome">✨ ${personagem.especie_custom ? personagem.especie_custom.nome : 'Raça Personalizada'}</div>
        <div class="opcao-resumo">Crie sua própria espécie com traços, deslocamento e resistências</div>
      </div>
      ${especies.map(e => `
        <div class="opcao-card ${personagem.especie === e.nome ? 'selecionada' : ''}" data-especie="${e.nome}">
          <span class="opcao-check"></span>
          <div class="opcao-nome">${e.nome}${seloFonte(e.fonte)}</div>
          <div class="opcao-resumo">${e.tracos?.length || 0} tracos</div>
        </div>
      `).join('')}
    </div>
    ${resumoHtml}
  `;
  // Chip de origem: o clique abre o popover e não chega ao card.
  ligarSelosFonte(el);

  // Clicar num card abre popup com detalhes da especie
  el.querySelectorAll('[data-especie]').forEach(card => {
    card.addEventListener('click', () => abrirPopupEspecie(card.dataset.especie));
  });

  document.getElementById('card-especie-custom')?.addEventListener('click', () => {
    abrirPopupEspeciePersonalizada();
  });

  document.getElementById('btn-alterar-especie')?.addEventListener('click', () => {
    if (personagem.especie_custom) abrirPopupEspeciePersonalizada();
    else if (personagem.especie) abrirPopupEspecie(personagem.especie);
  });
  } catch (err) {
    console.error('Erro em renderStepEspecie:', err);
    el.innerHTML = `
      <h3 style="margin-bottom:12px">Escolha sua Espécie</h3>
      <div class="info-box warning">Erro ao carregar: ${err.message}</div>
    `;
  }
}

function abrirPopupEspecie(nome) {
  const esp = dadosCache.especies.find(e => e.nome === nome);
  if (!esp) return;

  const deslocamento = getDeslocamento(esp.texto_completo);
  const escolhaConfig = ESPECIES_TRACOS_ESCOLHA[nome];

  // Separar tracos em: fixos e selecionaveis
  let tracosFixos = esp.tracos || [];
  let tracosEscolha = [];
  let usandoOpcoes = false;

  if (escolhaConfig) {
    if (escolhaConfig.opcoes) {
      tracosEscolha = escolhaConfig.opcoes;
      usandoOpcoes = true;
      const tracosPai = ['Herança Dracônica', 'Linhagem Élfica', 'Legado Ínfero'];
      tracosFixos = tracosFixos.filter(t => !tracosPai.includes(t.nome));
    } else if (escolhaConfig.tracos) {
      tracosEscolha = tracosFixos.filter(t => escolhaConfig.tracos.includes(t.nome));
      const tracosPai = ['Ancestralidade Gigante', 'Linhagem Gnômica'];
      tracosFixos = tracosFixos.filter(t => !escolhaConfig.tracos.includes(t.nome) && !tracosPai.includes(t.nome));
    }
  }

  // Copia temporaria dos tracos selecionados (para nao salvar ate confirmar)
  let selecionadosTemp = [...(personagem.tracos_escolhidos || [])];

  // HTML dos tracos de escolha
  let escolhaHtml = '';
  if (escolhaConfig && tracosEscolha.length) {
    escolhaHtml = `
      <div class="section-divider"><span>${escolhaConfig.titulo}</span></div>
      <div class="info-box info" style="font-size:0.85rem">${escolhaConfig.descricao}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px 0" id="popup-tracos-escolha">
        ${tracosEscolha.map(t => {
          const nomeTraco = t.nome || t;
          const descTraco = t.descricao || '';
          return `
            <div class="opcao-card ${selecionadosTemp.includes(nomeTraco) ? 'selecionada' : ''}"
                 data-traco-escolha="${nomeTraco}"
                 style="flex:1;min-width:140px;max-width:180px;cursor:pointer">
              <div class="opcao-nome" style="font-size:0.85rem">${nomeTraco}</div>
              ${descTraco ? `<div class="opcao-resumo" style="font-size:0.75rem;color:var(--text-muted)">${descTraco}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      <div id="traco-escolha-detalhe"></div>
    `;
  }

  // HTML de selecao de pericia de especie (Habil / Sentidos Aguçados)
  //
  // Habil (Humano) e Memoria Kenku escolhem entre TODAS as pericias, entao
  // tambem podem esvaziar a lista curta de uma classe -- um Kenku Clerigo com
  // um antecedente que concede 2 das 5 pericias do Clerigo esgota a lista
  // sozinho. Por isso as reservadas para a classe somem daqui tambem (ver
  // periciasReservadasParaClasse). Sentidos Agucados do Elfo NAO entra: e uma
  // lista fixa de 3 opcoes, curta demais para ceder, e a conta prova que 1
  // escolha nunca inviabiliza classe nenhuma.
  const reservadasEspecie = periciasReservadasParaClasse();
  let periciaEspecieHtml = '';
  if (nome === 'Humano') {
    // Habil: qualquer pericia
    const opcsPericia = PERICIAS.filter(p => !reservadasEspecie.has(p.nome)).map(p => {
      const sel = personagem.pericia_especie === p.nome ? 'selected' : '';
      return `<option value="${p.nome}" ${sel}>${p.nome} (${p.atributo})</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>Hábil — Perícia Extra</span></div>
      <div class="info-box info" style="font-size:0.85rem">O traço Hábil concede proficiência em uma perícia a sua escolha.</div>
      <select id="select-pericia-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha uma perícia --</option>
        ${opcsPericia}
      </select>
    `;
  } else if (nome === 'Elfo') {
    // Sentidos Aguçados: Intuição, Percepção ou Sobrevivência
    const opcsElfo = ['Intuição', 'Percepção', 'Sobrevivência'].map(p => {
      const sel = personagem.pericia_especie === p ? 'selected' : '';
      return `<option value="${p}" ${sel}>${rotuloPericia(p)}</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>Sentidos Aguçados — Perícia</span></div>
      <div class="info-box info" style="font-size:0.85rem">Você tem proficiência na perícia Intuição, Percepção ou Sobrevivência.</div>
      <select id="select-pericia-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha uma perícia --</option>
        ${opcsElfo}
      </select>
    `;
  } else if (nome === 'Renascido') {
    // Conhecimento de uma Vida Passada: qualquer pericia, com a mesma reserva do Habil
    const opcsPericia = PERICIAS.filter(p => !reservadasEspecie.has(p.nome)).map(p => {
      const sel = personagem.pericia_especie === p.nome ? 'selected' : '';
      return `<option value="${p.nome}" ${sel}>${p.nome} (${p.atributo})</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>Conhecimento de uma Vida Passada — Perícia</span></div>
      <div class="info-box info" style="font-size:0.85rem">O traço Conhecimento de uma Vida Passada concede proficiência em uma perícia à sua escolha.</div>
      <select id="select-pericia-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha uma perícia --</option>
        ${opcsPericia}
      </select>
    `;
  } else if (nome === 'Warforged') {
    // Projeto Especializado: qualquer pericia (mesma reserva do Habil) e uma ferramenta ou instrumento
    const opcsPericia = PERICIAS.filter(p => !reservadasEspecie.has(p.nome)).map(p => {
      const sel = personagem.pericia_especie === p.nome ? 'selected' : '';
      return `<option value="${p.nome}" ${sel}>${p.nome} (${p.atributo})</option>`;
    }).join('');
    const opcsFerramenta = [...FERRAMENTAS_TODAS, ...INSTRUMENTOS_MUSICAIS].map(f => {
      const sel = personagem.ferramenta_especie === f ? 'selected' : '';
      return `<option value="${f}" ${sel}>${f}</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>Projeto Especializado — Perícia</span></div>
      <div class="info-box info" style="font-size:0.85rem">O traço Projeto Especializado concede proficiência em uma perícia e em uma ferramenta ou instrumento à sua escolha.</div>
      <select id="select-pericia-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha uma perícia --</option>
        ${opcsPericia}
      </select>
      <div class="section-divider"><span>Projeto Especializado — Ferramenta</span></div>
      <select id="select-ferramenta-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha uma ferramenta --</option>
        ${opcsFerramenta}
      </select>
    `;
  } else if (nome === 'Kenku') {
    // Memória Kenku: 2 perícias quaisquer à escolha
    const periciasSel = personagem.pericias_especie || [];
    // A reserva e recalculada por caixa considerando a escolha da outra: a
    // primeira pericia da lista da classe pode ser tomada, a segunda ja nao.
    const reservadasKenku1 = periciasReservadasParaClasse([periciasSel[1]].filter(Boolean));
    const reservadasKenku2 = periciasReservadasParaClasse([periciasSel[0]].filter(Boolean));
    const opcsKenku1 = PERICIAS.map(p => {
      if (periciasSel[1] === p.nome) return '';
      if (reservadasKenku1.has(p.nome) && periciasSel[0] !== p.nome) return '';
      const sel = periciasSel[0] === p.nome ? 'selected' : '';
      return `<option value="${p.nome}" ${sel}>${p.nome} (${p.atributo})</option>`;
    }).join('');
    const opcsKenku2 = PERICIAS.map(p => {
      if (periciasSel[0] === p.nome) return '';
      if (reservadasKenku2.has(p.nome) && periciasSel[1] !== p.nome) return '';
      const sel = periciasSel[1] === p.nome ? 'selected' : '';
      return `<option value="${p.nome}" ${sel}>${p.nome} (${p.atributo})</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>Memória Kenku — 2 Perícias</span></div>
      <div class="info-box info" style="font-size:0.85rem">O traço Memória Kenku concede proficiência em duas perícias de sua escolha.</div>
      <div style="display:flex;gap:8px;margin:8px 0">
        <select id="select-kenku-pericia-1" style="flex:1;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem">
          <option value="">-- 1ª perícia --</option>
          ${opcsKenku1}
        </select>
        <select id="select-kenku-pericia-2" style="flex:1;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem">
          <option value="">-- 2ª perícia --</option>
          ${opcsKenku2}
        </select>
      </div>
    `;
  } else if (ESPECIES_PERICIA_UNICA_EXTRA[nome]) {
    const cfg = ESPECIES_PERICIA_UNICA_EXTRA[nome];
    const lista = cfg.opcoes
      ? cfg.opcoes.map(p => ({ nome: p, rotulo: rotuloPericia(p) }))
      : PERICIAS.filter(p => !reservadasEspecie.has(p.nome)).map(p => ({ nome: p.nome, rotulo: `${p.nome} (${p.atributo})` }));
    const opcs = lista.map(p => {
      const sel = personagem.pericia_especie === p.nome ? 'selected' : '';
      return `<option value="${p.nome}" ${sel}>${p.rotulo}</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>${cfg.traco} — Perícia</span></div>
      <div class="info-box info" style="font-size:0.85rem">${cfg.descricao}</div>
      <select id="select-pericia-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha uma perícia --</option>
        ${opcs}
      </select>
    `;
  } else if (ESPECIES_DUAS_PERICIAS_EXTRA[nome]) {
    const cfg = ESPECIES_DUAS_PERICIAS_EXTRA[nome];
    const periciasSel = personagem.pericias_especie || [];
    const opcs1 = cfg.opcoes.map(p => `<option value="${p}" ${periciasSel[0] === p ? 'selected' : ''}>${rotuloPericia(p)}</option>`).join('');
    const opcs2 = cfg.opcoes.map(p => `<option value="${p}" ${periciasSel[1] === p ? 'selected' : ''}>${rotuloPericia(p)}</option>`).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>${cfg.traco} — 2 Perícias</span></div>
      <div class="info-box info" style="font-size:0.85rem">${cfg.descricao}</div>
      <div style="display:flex;gap:8px;margin:8px 0">
        <select id="select-extra-pericia-1" style="flex:1;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem">
          <option value="">-- 1ª perícia --</option>
          ${opcs1}
        </select>
        <select id="select-extra-pericia-2" style="flex:1;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem">
          <option value="">-- 2ª perícia --</option>
          ${opcs2}
        </select>
      </div>
    `;
  } else if (nome === 'Sátiro') {
    const opcsInst = INSTRUMENTOS_MUSICAIS.map(f => {
      const sel = personagem.ferramenta_especie === f ? 'selected' : '';
      return `<option value="${f}" ${sel}>${f}</option>`;
    }).join('');
    periciaEspecieHtml = `
      <div class="section-divider"><span>Folião — Instrumento Musical</span></div>
      <div class="info-box info" style="font-size:0.85rem">Além de Atuação e Persuasão (automáticas), você ganha proficiência em um instrumento musical à sua escolha.</div>
      <select id="select-ferramenta-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
        <option value="">-- Escolha um instrumento musical --</option>
        ${opcsInst}
      </select>
    `;
  } else if (nome === 'Kobold') {
    const opcsKob = ['Arcanismo', 'Investigação', 'Medicina', 'Prestidigitação', 'Sobrevivência'].map(p => {
      const sel = personagem.pericia_especie === p ? 'selected' : '';
      return `<option value="${p}" ${sel}>${rotuloPericia(p)}</option>`;
    }).join('');
    const mostrarAstucia = selecionadosTemp.includes('Astúcia');
    periciaEspecieHtml = `
      <div id="wrap-kobold-astucia" style="display:${mostrarAstucia ? 'block' : 'none'}">
        <div class="section-divider"><span>Legado Kobold (Astúcia) — Perícia</span></div>
        <select id="select-pericia-especie" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border);font-size:0.9rem;margin:8px 0">
          <option value="">-- Escolha uma perícia --</option>
          ${opcsKob}
        </select>
      </div>
    `;
  }

  // HTML especial para Humano: selecao de talento de origem (Versatil)
  let versatilHtml = '';
  if (nome === 'Humano') {
    versatilHtml = `
      <div class="section-divider"><span>Versátil — Talento de Origem</span></div>
      <div class="info-box info" style="font-size:0.85rem">O traço Versátil concede um talento de Origem extra. Escolha abaixo:</div>
      <div id="versatil-talento-lista"></div>
      <div id="versatil-talento-detalhe"></div>
    `;
  }

  const corpoHtml = `
    ${esp.fonte ? `<div style="margin-bottom:8px">${seloFonte(esp.fonte)}</div>` : ''}
    <p style="font-size:0.85rem;margin-bottom:12px">${esp.descricao?.split('\n')[0] || ''}</p>
    <div style="font-size:0.85rem;margin-bottom:8px"><strong>Deslocamento:</strong> ${deslocamento}</div>
    ${escolhaHtml}
    ${periciaEspecieHtml}
    ${versatilHtml}
    <div class="section-divider"><span>Traços da Espécie${escolhaConfig ? ' (Fixos)' : ''}</span></div>
    ${tracosFixos.map(t => `
      <details style="margin-bottom:6px">
        <summary style="font-weight:600;cursor:pointer;font-size:0.9rem">${t.nome}</summary>
        <div class="md-content" style="padding:6px 0;font-size:0.85rem">${mdParaHtml(t.descricao)}</div>
      </details>
    `).join('')}
  `;

  abrirModal(esp.nome, corpoHtml, `
    <button class="btn btn-secondary" onclick="fecharModal()">Cancelar</button>
    <button class="btn btn-primary" id="popup-confirmar-especie">Selecionar ${esp.nome}</button>
  `);
  ligarSelosFonte(document.getElementById('modal-corpo'));

  if (nome === 'Kenku') {
    const primeiraPericia = document.getElementById('select-kenku-pericia-1');
    const segundaPericia = document.getElementById('select-kenku-pericia-2');
    const preencherOpcoesKenku = (select, valorAtual, valorExcluido, rotulo) => {
      if (!select) return;
      select.innerHTML = `<option value="">-- ${rotulo} --</option>${PERICIAS
        .filter(pericia => pericia.nome !== valorExcluido)
        .map(pericia => `<option value="${pericia.nome}">${pericia.nome} (${pericia.atributo})</option>`)
        .join('')}`;
      select.value = valorAtual || '';
    };
    const atualizarOpcoesKenku = () => {
      const valorPrimeira = primeiraPericia?.value || '';
      const valorSegunda = segundaPericia?.value || '';
      preencherOpcoesKenku(primeiraPericia, valorPrimeira, valorSegunda, '1ª perícia');
      preencherOpcoesKenku(segundaPericia, valorSegunda, valorPrimeira, '2ª perícia');
    };
    primeiraPericia?.addEventListener('change', atualizarOpcoesKenku);
    segundaPericia?.addEventListener('change', atualizarOpcoesKenku);
    atualizarOpcoesKenku();
  }

  // Eventos de selecao de traco no popup
  if (escolhaConfig) {
    document.querySelectorAll('#popup-tracos-escolha [data-traco-escolha]').forEach(card => {
      card.addEventListener('click', () => {
        const nomeTr = card.dataset.tracoEscolha;
        const max = escolhaConfig.maxEscolhas;

        if (selecionadosTemp.includes(nomeTr)) {
          selecionadosTemp = selecionadosTemp.filter(n => n !== nomeTr);
        } else {
          if (selecionadosTemp.length >= max) selecionadosTemp = [nomeTr];
          else selecionadosTemp.push(nomeTr);
        }

        // Atualizar visual
        document.querySelectorAll('#popup-tracos-escolha [data-traco-escolha]').forEach(c => {
          c.classList.toggle('selecionada', selecionadosTemp.includes(c.dataset.tracoEscolha));
        });

        if (nome === 'Kobold') {
          const wrapKob = document.getElementById('wrap-kobold-astucia');
          if (wrapKob) wrapKob.style.display = selecionadosTemp.includes('Astúcia') ? 'block' : 'none';
        }
        // Mostrar detalhe do traco selecionado
        const detalheEl = document.getElementById('traco-escolha-detalhe');
        if (detalheEl && selecionadosTemp.length > 0) {
          const tracoSel = tracosEscolha.find(t => (t.nome || t) === selecionadosTemp[0]);
          if (tracoSel) {
            detalheEl.innerHTML = `
              <div class="info-box success" style="font-size:0.85rem">
                <strong>${tracoSel.nome || tracoSel}:</strong> ${tracoSel.descricao || ''}
              </div>`;
          }
        } else if (detalheEl) {
          detalheEl.innerHTML = '';
        }
      });
    });

    // Mostrar detalhe do traco ja selecionado
    if (selecionadosTemp.length) {
      const tracoSel = tracosEscolha.find(t => (t.nome || t) === selecionadosTemp[0]);
      const detalheEl = document.getElementById('traco-escolha-detalhe');
      if (tracoSel && detalheEl) {
        detalheEl.innerHTML = `
          <div class="info-box success" style="font-size:0.85rem">
            <strong>${tracoSel.nome || tracoSel}:</strong> ${tracoSel.descricao || ''}
          </div>`;
      }
    }
  }

  // Talento escolhido no card do Versátil (montado abaixo) -- lido só no
  // confirmar (`popup-confirmar-especie`), do mesmo jeito que
  // `talentoEscolhido` em sheet/talentos.js (achado I1 da revisão da Task
  // 13): o código antigo baseado em `<select>` só gravava
  // `personagem.talento_versatil` no clique de "Selecionar <espécie>",
  // depois de toda validação passar. Nasce com o valor já confirmado antes
  // (se o jogador está reabrindo o popup para revisar a escolha).
  let talentoVersatilEscolhido = personagem.talento_versatil || '';

  // Carregar talentos de origem para o select Versatil (Humano)
  if (nome === 'Humano') {
    (async () => {
      try {
        const talentosData = await getTalentos();
        const talentosOrigem = (talentosData?.por_categoria?.['de Origem'] || []).sort((a, b) => a.nome.localeCompare(b.nome));
        const listaEl = document.getElementById('versatil-talento-lista');
        if (listaEl) {
          // Funcao auxiliar para atualizar detalhe + escolhas do talento
          const atualizarDetalheVersatil = (nomeT) => {
            const detalheEl = document.getElementById('versatil-talento-detalhe');
            if (!detalheEl) return;
            if (!nomeT) { detalheEl.innerHTML = ''; return; }
            const td = talentosOrigem.find(t => t.nome === nomeT);
            if (!td) { detalheEl.innerHTML = ''; return; }
            let html = `<div class="info-box success" style="font-size:0.85rem">${renderDescricaoTalento(td)}</div>`;
            html += renderEscolhasTalentoHtml(nomeT, 'versatil');
            detalheEl.innerHTML = html;
            // Mesma reserva do Habilidoso do antecedente: aqui sem `extras`,
            // porque o antecedente ainda nao foi escolhido -- a reserva usa a
            // margem preventiva das duas pericias fixas que ele vai conceder.
            if (talentoExigeEscolhas(nomeT)) {
              configurarSelectsExclusivos('.escolha-talento-versatil', { reservarClasse: true });
            }
          };

          // Versátil (Humano): só talentos de Origem, então sem filtro de
          // categoria.
          //
          // CRITICAL da revisão da Task 13 (C1): `jaPossui` NÃO PODE incluir
          // o próprio `talento_versatil` já confirmado -- `personagem.talentos`
          // já contém essa escolha (via `_reconstruirTalentosBase`, chamado ao
          // confirmar a espécie), então sem este filtro o talento se bloqueia
          // sozinho ao REABRIR o popup: `deTalentos` marca `bloqueado`, o card
          // nasce sem nada marcado, e (antes desta correção) o `aoMudar`
          // automático da montagem apagava a escolha em silêncio -- 8 dos 10
          // talentos de Origem quebravam assim (escapavam só Habilidoso e
          // Iniciado em Magia, os dois Repetíveis, que o achado 3 já livra de
          // bloqueio -- por isso nem o spec nem a conferência funcional
          // anteriores, que só usaram Habilidoso, pegaram isto). Bloquear o
          // talento do ANTECEDENTE continua correto -- é a validação
          // recíproca de conflito, já feita no confirmar, mais abaixo.
          montarSeletor(listaEl, {
            opcoes: deTalentos(talentosOrigem, {
              jaPossui: new Set((personagem.talentos || []).filter(n => n !== personagem.talento_versatil)),
            }),
            densidade: 'densa', max: 1, busca: true,
            selecionadas: talentoVersatilEscolhido ? [talentoVersatilEscolhido] : [],
            // I1: só atualiza a variável local (lida no confirmar) e o
            // painel de detalhe/escolhas -- NUNCA mais grava direto em
            // `personagem` aqui. Isso também elimina a necessidade do
            // antigo guard `restaurando`/`primeiraEscolha`: como nada em
            // `personagem` é mutado neste callback, o disparo automático da
            // montagem (com o valor já confirmado) é inofensivo por
            // natureza, não só por um `if` extra.
            aoMudar: (sel) => {
              talentoVersatilEscolhido = sel[0] || '';
              atualizarDetalheVersatil(talentoVersatilEscolhido);
            },
          });
        }
      } catch (e) { console.error('Erro ao carregar talentos de Origem:', e); }
    })();
  }

  // Botao de confirmacao (com validação de traços obrigatórios)
  document.getElementById('popup-confirmar-especie')?.addEventListener('click', () => {
    // Validar seleção de traços obrigatórios
    if (escolhaConfig) {
      if (selecionadosTemp.length < escolhaConfig.maxEscolhas) {
        toast(`Selecione ${escolhaConfig.maxEscolhas} opção(ões) de ${escolhaConfig.titulo}`, 'error');
        return;
      }
    }
    // Validar pericia de especie (Habil / Sentidos Aguçados / Conhecimento de uma Vida Passada)
    if (ESPECIES_PERICIA_UNICA.includes(nome)) {
      const selectPericia = document.getElementById('select-pericia-especie');
      if (!selectPericia?.value) {
        const traco = ({ Humano: 'Hábil', Elfo: 'Sentidos Aguçados', Renascido: 'Conhecimento de uma Vida Passada', Warforged: 'Projeto Especializado' }[nome]) || ESPECIES_PERICIA_UNICA_EXTRA[nome]?.traco || nome;
        toast(`Selecione a perícia de ${traco}`, 'error');
        return;
      }
      if (nome === 'Warforged') {
        const selectFerramenta = document.getElementById('select-ferramenta-especie');
        if (!selectFerramenta?.value) {
          toast('Selecione a ferramenta de Projeto Especializado', 'error');
          return;
        }
        personagem.ferramenta_especie = selectFerramenta.value;
      }
      personagem.pericia_especie = selectPericia.value;
    }
    // Validar pericias de especie Kenku (Memória Kenku: 2 perícias)
    if (nome === 'Kenku') {
      const sel1 = document.getElementById('select-kenku-pericia-1')?.value;
      const sel2 = document.getElementById('select-kenku-pericia-2')?.value;
      if (!sel1 || !sel2) {
        toast('Selecione as 2 perícias de Memória Kenku', 'error');
        return;
      }
      if (sel1 === sel2) {
        toast('Escolha perícias diferentes para Memória Kenku', 'error');
        return;
      }
      personagem.pericias_especie = [sel1, sel2];
    }
    // Validar 2 perícias para Metamorfo / Povo-Lagarto
    if (ESPECIES_DUAS_PERICIAS_EXTRA[nome]) {
      const cfg = ESPECIES_DUAS_PERICIAS_EXTRA[nome];
      const sel1 = document.getElementById('select-extra-pericia-1')?.value;
      const sel2 = document.getElementById('select-extra-pericia-2')?.value;
      if (!sel1 || !sel2) {
        toast(`Selecione as 2 perícias de ${cfg.traco}`, 'error');
        return;
      }
      if (sel1 === sel2) {
        toast(`Escolha perícias diferentes para ${cfg.traco}`, 'error');
        return;
      }
      personagem.pericias_especie = [sel1, sel2];
    }
    // Validar instrumento musical do Sátiro
    if (nome === 'Sátiro') {
      const selectInst = document.getElementById('select-ferramenta-especie');
      if (!selectInst?.value) {
        toast('Selecione o instrumento musical de Folião', 'error');
        return;
      }
      personagem.ferramenta_especie = selectInst.value;
    }
    // Validar perícia do Kobold quando escolhe Astúcia
    if (nome === 'Kobold') {
      if (selecionadosTemp.includes('Astúcia')) {
        const selKob = document.getElementById('select-pericia-especie')?.value;
        if (!selKob) {
          toast('Selecione a perícia de Legado Kobold (Astúcia)', 'error');
          return;
        }
        personagem.pericia_especie = selKob;
      } else {
        delete personagem.pericia_especie;
      }
    }
    // Validar talento Versatil para Humano
    if (nome === 'Humano') {
      // I1: lê da variável local (preenchida pelo `aoMudar` de
      // montarSeletor, acima) -- `personagem.talento_versatil` só é gravado
      // no FINAL desta validação, depois de tudo passar. Gravar antes (como
      // o `aoMudar` fazia até a revisão anterior) mutava o personagem no
      // CLIQUE do card: sair por "Cancelar" já deixava a escolha
      // materializada (via `_reconstruirTalentosBase`, chamado depois), e um
      // conflito com o talento do antecedente (validado abaixo) rejeitava a
      // confirmação com o valor conflitante JÁ no modelo -- exatamente a
      // duplicata que esta validação existe para impedir.
      const talentoVersatil = talentoVersatilEscolhido;
      if (!talentoVersatil) {
        toast('Selecione um Talento de Origem (Versátil)', 'error');
        return;
      }
      // Verificar conflito: mesmo talento não-repetível já escolhido no antecedente
      const _talentosOrigemRepetiveisEsp = ['Habilidoso', 'Iniciado em Magia'];
      if (personagem.talento_antecedente && personagem.talento_antecedente === talentoVersatil && !_talentosOrigemRepetiveisEsp.includes(talentoVersatil)) {
        toast(`O talento "${talentoVersatil}" já está selecionado no Antecedente e não é repetível. Escolha outro talento aqui.`, 'error');
        return;
      }

      // Validar as escolhas do talento Versatil (Habilidoso, Artifista,
      // Musico) ANTES de gravar qualquer coisa em `personagem` -- só grava
      // (talento_versatil + escolhas) depois que TUDO validou, mesmo motivo
      // do comentário acima.
      const numEscolhas = talentoNumEscolhas(talentoVersatil);
      let escolhasVersatil = null;
      if (numEscolhas > 0) {
        const selects = document.querySelectorAll('.escolha-talento-versatil');
        const vals = [...selects].map(s => s.value).filter(Boolean);
        if (vals.length < numEscolhas) {
          toast(`Selecione todas as ${numEscolhas} escolhas de ${talentoVersatil}`, 'error');
          return;
        }
        // Verificar duplicatas
        if (new Set(vals).size < vals.length) {
          toast('Não repita opções nas escolhas do talento', 'error');
          return;
        }
        escolhasVersatil = vals;
      }

      // Tudo validado -- agora sim grava.
      personagem.talento_versatil = talentoVersatil;
      if (!personagem.escolhas_talento) personagem.escolhas_talento = {};
      if (escolhasVersatil) personagem.escolhas_talento.versatil = escolhasVersatil;
      else delete personagem.escolhas_talento.versatil;
    }
    // Limpar tracos se mudou de especie
    if (personagem.especie !== nome) {
      personagem.tracos_escolhidos = [];
      // Limpar talento versatil se mudou de especie
      if (nome !== 'Humano') delete personagem.talento_versatil;
      // Limpar pericia de especie se mudou para especie sem essa escolha
      if (!ESPECIES_PERICIA_UNICA.includes(nome) && nome !== 'Kobold') delete personagem.pericia_especie;
      // Limpar ferramenta de especie se mudou para especie sem essa escolha
      if (nome !== 'Warforged' && nome !== 'Sátiro') delete personagem.ferramenta_especie;
      // Limpar pericias de especie (Kenku) se mudou para especie sem essa escolha
      if (nome !== 'Kenku' && !ESPECIES_DUAS_PERICIAS_EXTRA[nome]) delete personagem.pericias_especie;
    }
    delete personagem.especie_custom;
    personagem.especie = nome;
    personagem.tracos_escolhidos = [...selecionadosTemp];
    // Purga truques escolhidos manualmente na etapa de Magias que passam a ser
    // concedidos de graça pela nova espécie/legado (ex.: escolher "Rajada de Veneno"
    // como truque normal, voltar e trocar o legado para Abissal, que já concede o
    // mesmo truque) — evita desperdiçar o pick que a concessão automática deveria
    // liberar (Minor 4 da revisão final).
    const novosTruquesEspecie = obterTruquesEspecie(personagem.especie, personagem.tracos_escolhidos);
    if (novosTruquesEspecie.length > 0 && Array.isArray(personagem.magias_conhecidas)) {
      personagem.magias_conhecidas = personagem.magias_conhecidas.filter(m =>
        !(m.circulo === 0 && m.origem !== 'especie' && novosTruquesEspecie.includes(m.nome))
      );
    }
    // Sincronizar personagem.talentos com o estado atual de talento_versatil
    // (cobre tanto a seleção quanto a limpeza ao trocar de espécie)
    _reconstruirTalentosBase();
    window.fecharModal();
    // Re-renderizar o passo com o resumo
    const wizContent = document.getElementById('wizard-content');
    if (wizContent) renderStepEspecie(wizContent);
  });
}


const TIPOS_DANO_CUSTOM = [
  'Ácido', 'Contundente', 'Cortante', 'Elétrico', 'Energia', 'Gélido',
  'Ígneo', 'Necrótico', 'Perfurante', 'Psíquico', 'Radiante', 'Trovejante', 'Venenoso'
];

function abrirPopupEspeciePersonalizada() {
  const atual = personagem.especie_custom || {
    nome: '',
    tamanho: 'Médio',
    deslocamento: '9 metros',
    visao_escuro: 'Nenhuma',
    resistencias: [],
    tracos: [{ nome: '', descricao: '' }],
  };
  let resistenciasTemp = [...(atual.resistencias || [])];
  let tracosTemp = (atual.tracos && atual.tracos.length)
    ? atual.tracos.map(t => ({ nome: t.nome || '', descricao: t.descricao || '' }))
    : [{ nome: '', descricao: '' }];

  const renderTracosInputs = () => tracosTemp.map((t, idx) => `
    <div class="custom-traco-row" data-idx="${idx}" style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:8px;margin-bottom:8px;background:var(--bg-input)">
      <div style="display:flex;gap:6px;margin-bottom:6px">
        <input type="text" class="custom-traco-nome" data-idx="${idx}" value="${(t.nome || '').replace(/"/g, '&quot;')}" placeholder="Nome do traço (ex: Asas Dracônicas)" style="flex:1;padding:6px 8px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.85rem;background:#fff">
        ${tracosTemp.length > 1 ? `<button type="button" class="btn btn-outline btn-sm btn-rem-traco" data-idx="${idx}" style="padding:4px 8px">✕</button>` : ''}
      </div>
      <textarea class="custom-traco-desc" data-idx="${idx}" rows="2" placeholder="Descrição mecânica do traço..." style="width:100%;padding:6px 8px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.82rem;background:#fff;resize:vertical">${t.descricao || ''}</textarea>
    </div>
  `).join('');

  const opcsPericia = PERICIAS.map(p => {
    const sel = personagem.pericia_especie === p.nome ? 'selected' : '';
    return `<option value="${p.nome}" ${sel}>${p.nome} (${p.atributo})</option>`;
  }).join('');

  const corpoHtml = `
    <div style="display:flex;flex-direction:column;gap:10px">
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px">Nome da Raça / Espécie *</label>
        <input type="text" id="custom-esp-nome" value="${(atual.nome || '').replace(/"/g, '&quot;')}" placeholder="Ex: Meio-Dragão, Vampiro, Forjado Arcano..." style="width:100%;padding:8px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.9rem">
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
        <div>
          <label style="display:block;font-size:0.78rem;font-weight:600;margin-bottom:4px">Tamanho</label>
          <select id="custom-esp-tamanho" style="width:100%;padding:7px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.85rem">
            ${['Pequeno', 'Médio', 'Grande'].map(t => `<option value="${t}" ${atual.tamanho === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="display:block;font-size:0.78rem;font-weight:600;margin-bottom:4px">Deslocamento</label>
          <select id="custom-esp-desloc" style="width:100%;padding:7px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.85rem">
            ${['7,5 metros', '9 metros', '10,5 metros', '12 metros'].map(d => `<option value="${d}" ${atual.deslocamento === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="display:block;font-size:0.78rem;font-weight:600;margin-bottom:4px">Visão no Escuro</label>
          <select id="custom-esp-visao" style="width:100%;padding:7px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.85rem">
            ${['Nenhuma', '18 metros', '36 metros'].map(v => `<option value="${v}" ${atual.visao_escuro === v ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px">Perícia Bônus (opcional)</label>
        <select id="custom-esp-pericia" style="width:100%;padding:7px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.85rem">
          <option value="">-- Nenhuma --</option>
          ${opcsPericia}
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:6px">Resistências a Dano (opcional)</label>
        <div id="custom-esp-resistencias" style="display:flex;flex-wrap:wrap;gap:5px">
          ${TIPOS_DANO_CUSTOM.map(d => `
            <button type="button" class="btn btn-sm custom-res-chip ${resistenciasTemp.includes(d) ? 'btn-primary' : 'btn-outline'}" data-dano="${d}" style="padding:3px 8px;font-size:0.78rem">${d}</button>
          `).join('')}
        </div>
      </div>
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
          <label style="font-size:0.82rem;font-weight:600">Traços Raciais</label>
          <button type="button" class="btn btn-outline btn-sm" id="btn-add-custom-traco">+ Adicionar Traço</button>
        </div>
        <div id="custom-esp-tracos-lista">${renderTracosInputs()}</div>
      </div>
    </div>
  `;

  abrirModal('Criar Raça Personalizada', corpoHtml, `
    <button class="btn btn-secondary" onclick="fecharModal()">Cancelar</button>
    <button class="btn btn-primary" id="btn-salvar-esp-custom">Salvar Espécie</button>
  `);

  const syncTracosDom = () => {
    document.querySelectorAll('.custom-traco-nome').forEach(inp => {
      const i = Number(inp.dataset.idx);
      if (tracosTemp[i]) tracosTemp[i].nome = inp.value;
    });
    document.querySelectorAll('.custom-traco-desc').forEach(ta => {
      const i = Number(ta.dataset.idx);
      if (tracosTemp[i]) tracosTemp[i].descricao = ta.value;
    });
  };

  const bindTracoListeners = () => {
    document.querySelectorAll('.btn-rem-traco').forEach(btn => {
      btn.addEventListener('click', () => {
        syncTracosDom();
        tracosTemp.splice(Number(btn.dataset.idx), 1);
        document.getElementById('custom-esp-tracos-lista').innerHTML = renderTracosInputs();
        bindTracoListeners();
      });
    });
  };
  bindTracoListeners();

  document.getElementById('btn-add-custom-traco')?.addEventListener('click', () => {
    syncTracosDom();
    tracosTemp.push({ nome: '', descricao: '' });
    document.getElementById('custom-esp-tracos-lista').innerHTML = renderTracosInputs();
    bindTracoListeners();
  });

  document.querySelectorAll('.custom-res-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = btn.dataset.dano;
      if (resistenciasTemp.includes(d)) resistenciasTemp = resistenciasTemp.filter(x => x !== d);
      else resistenciasTemp.push(d);
      btn.classList.toggle('btn-primary', resistenciasTemp.includes(d));
      btn.classList.toggle('btn-outline', !resistenciasTemp.includes(d));
    });
  });

  document.getElementById('btn-salvar-esp-custom')?.addEventListener('click', () => {
    syncTracosDom();
    const nome = (document.getElementById('custom-esp-nome')?.value || '').trim();
    if (!nome) {
      toast('Informe o nome da sua raça personalizada', 'error');
      return;
    }
    const tamanho = document.getElementById('custom-esp-tamanho')?.value || 'Médio';
    const deslocamento = document.getElementById('custom-esp-desloc')?.value || '9 metros';
    const visao_escuro = document.getElementById('custom-esp-visao')?.value || 'Nenhuma';
    const pericia = document.getElementById('custom-esp-pericia')?.value || '';
    const tracosLimpos = tracosTemp.filter(t => t.nome.trim() || t.descricao.trim()).map(t => ({
      nome: t.nome.trim() || 'Traço Racial',
      descricao: t.descricao.trim() || 'Traço personalizado da espécie.',
    }));
    if (visao_escuro !== 'Nenhuma' && !tracosLimpos.some(t => t.nome.toLowerCase().includes('visão no escuro'))) {
      tracosLimpos.unshift({ nome: 'Visão no Escuro', descricao: `Você tem Visão no Escuro com alcance de ${visao_escuro}.` });
    }

    personagem.especie = nome;
    personagem.tamanho = tamanho;
    personagem.tracos_escolhidos = [];
    personagem.especie_custom = {
      nome,
      tamanho,
      deslocamento,
      visao_escuro,
      resistencias: [...resistenciasTemp],
      tracos: tracosLimpos,
    };
    if (pericia) personagem.pericia_especie = pericia;
    else delete personagem.pericia_especie;
    delete personagem.talento_versatil;
    delete personagem.ferramenta_especie;
    delete personagem.pericias_especie;
    _reconstruirTalentosBase();
    window.fecharModal();
    const wizContent = document.getElementById('wizard-content');
    if (wizContent) renderStepEspecie(wizContent);
  });
}
