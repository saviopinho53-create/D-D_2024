// ============================================================
// Recursos e escolhas interativas de SUBCLASSE na ficha.
//
// Catálogo declarativo seguindo o mesmo padrão de regras-subclasse-escolhas.js:
// - Contadores com recarga automática em Descanso Curto ou Longo
// - Escolhas únicas (ex.: Tipo de Gênio, Forma Estrelada, Fase Lunar, Aura)
// - Listas de escolhas (ex.: Runas do Cavaleiro Rúnico, Disparos Arcanos,
//   Armas Kensei) com opção de escolher/trocar direto pela ficha e, quando
//   `usoIndividual: true`, controle de uso individual por item escolhido.
// ============================================================
import { atributoEfetivo } from './regras-atributos.js';
import { calcMod, bonusProficiencia, semAcento } from './utils.js';

// ---------- Catálogos descritivos para escolhas de subclasse ----------

export const RUNAS_CAVALEIRO_RUNICO = [
  { nome: 'Runa da Nuvem', nivelMin: 3, resumo: 'Vantagem em Prestidigitação e Enganação. Reação (1x/Descanso Curto): redireciona um ataque contra outra criatura a até 9 m.' },
  { nome: 'Runa do Fogo', nivelMin: 3, resumo: 'Proficiência dobrada em ferramentas. Ao acertar ataque (1x/Descanso Curto): +2d6 Ígneo e algemas flamejantes (SG FOR ou Impedido por 1 min, 2d6/turno).' },
  { nome: 'Runa da Geada', nivelMin: 3, resumo: 'Vantagem em Adestrar Animais e Intimidação. Ação Bônus (1x/Descanso Curto): +2 em testes e salvaguardas de FOR e CON por 10 min.' },
  { nome: 'Runa da Pedra', nivelMin: 3, resumo: 'Vantagem em Intuição e Visão no Escuro 36 m. Reação (1x/Descanso Curto): SG SAB ou criatura a até 9 m fica Enfeitiçada e Incapacitada por 1 min.' },
  { nome: 'Runa da Colina', nivelMin: 7, resumo: 'Vantagem em SG contra envenenamento e Resistência a Venenoso. Ação Bônus (1x/Descanso Curto): Resistência a Contundente, Cortante e Perfurante por 1 min.' },
  { nome: 'Runa da Tempestade', nivelMin: 7, resumo: 'Vantagem em Arcanismo e não pode ser Surpreendido. Ação Bônus (1x/Descanso Curto): por 1 min, usa Reação para dar Vantagem ou Desvantagem em jogada a até 18 m.' },
];

export const DISPAROS_ARQUEIRO_ARCANO = [
  { nome: 'Flecha Banidora', resumo: 'SG CAR ou alvo é banido para a Agrestia das Fadas até o fim do seu próximo turno (+2d6 Energético no nv 18).' },
  { nome: 'Flecha Sedutora', resumo: '+2d6 Psíquico e SG SAB ou fica Enfeitiçado por um aliado à sua escolha até o início do seu próximo turno.' },
  { nome: 'Flecha Explosiva', resumo: '+2d6 Energético ao alvo e a cada criatura a até 3 m dele.' },
  { nome: 'Flecha Debilitante', resumo: '+2d6 Necrótico e SG CON ou causa metade do dano com ataques de arma até o início do seu próximo turno.' },
  { nome: 'Flecha Agarradora', resumo: '+2d6 Venenoso, -3 m de deslocamento e 2d6 Cortante na primeira vez que se mover por turno (Ação Atletismo para soltar).' },
  { nome: 'Flecha Perfurante', resumo: 'Linha de 9 m × 1,5 m ignorando cobertura; SG DES para metade do dano da arma + 1d6 Perfurante.' },
  { nome: 'Flecha Teleguiada', resumo: 'Ignora cobertura e camuflagem; SG DES para metade do dano da arma + 1d6 Energético.' },
  { nome: 'Flecha Sombria', resumo: '+2d6 Psíquico e SG SAB ou visão limitada a 1,5 m até o início do seu próximo turno.' },
];

export const ARMAS_KENSEI_OPCOES = [
  { nome: 'Espada Longa', resumo: 'Corpo a corpo · 1d8 (Versátil 1d10) Cortante' },
  { nome: 'Machado de Batalha', resumo: 'Corpo a corpo · 1d8 (Versátil 1d10) Cortante' },
  { nome: 'Martelo de Guerra', resumo: 'Corpo a corpo · 1d8 (Versátil 1d10) Contundente' },
  { nome: 'Rapieira', resumo: 'Corpo a corpo · 1d8 Perfurante (Acuidade)' },
  { nome: 'Cimitarra', resumo: 'Corpo a corpo · 1d6 Cortante (Acuidade, Leve)' },
  { nome: 'Espada Curta', resumo: 'Corpo a corpo · 1d6 Perfurante (Acuidade, Leve)' },
  { nome: 'Chicote', resumo: 'Corpo a corpo · 1d4 Cortante (Acuidade, Alcance)' },
  { nome: 'Mangual', resumo: 'Corpo a corpo · 1d8 Contundente' },
  { nome: 'Maça Estrela', resumo: 'Corpo a corpo · 1d8 Perfurante' },
  { nome: 'Tridente', resumo: 'Corpo a corpo · 1d8 (Versátil 1d10) Perfurante' },
  { nome: 'Arco Longo', resumo: 'À distância · 1d8 Perfurante (permitido pelo Kensei apesar de Pesada)' },
  { nome: 'Arco Curto', resumo: 'À distância · 1d6 Perfurante' },
  { nome: 'Besta de Mão', resumo: 'À distância · 1d6 Perfurante (Leve)' },
  { nome: 'Besta Leve', resumo: 'À distância · 1d8 Perfurante' },
  { nome: 'Dardo', resumo: 'À distância · 1d4 Perfurante (Acuidade, Arremesso)' },
  { nome: 'Funda', resumo: 'À distância · 1d4 Contundente' },
  { nome: 'Zarabatana', resumo: 'À distância · 1 Perfurante' },
];

export const TIPOS_GENIO = [
  { nome: 'Dao (Terra)', resumo: 'Dano Contundente na Ira do Gênio · Magias: Santuário, Crescer Espinhos, Moldar Pedras, Muralha de Pedra.' },
  { nome: 'Djinni (Ar)', resumo: 'Dano Trovejante na Ira do Gênio · Magias: Onda Trovejante, Lufada de Vento, Muralha de Vento, Forma Gasosa.' },
  { nome: 'Efreeti (Fogo)', resumo: 'Dano Ígneo na Ira do Gênio · Magias: Mãos Flamejantes, Raio Ardente, Bola de Fogo, Escudo de Fogo.' },
  { nome: 'Marid (Água)', resumo: 'Dano Gélido na Ira do Gênio · Magias: Névoa Obscurecente, Nublar, Nevasca, Controlar Água.' },
];

export const AURAS_TEMPESTADE = [
  { nome: 'Deserto', resumo: 'Aura flamejante: criaturas a até 3 m sofrem dano Ígneo (2/3/4/5/6 conforme nível) como Ação Bônus.' },
  { nome: 'Mar', resumo: 'Raio da tempestade: 1 criatura a até 3 m faz SG DES ou sofre 1d6–4d6 Elétrico (metade no sucesso).' },
  { nome: 'Tundra', resumo: 'Aura gélida: aliados a até 3 m ganham PV Temporários (2/3/4/5/6 conforme nível) como Ação Bônus.' },
];

export const AFINIDADES_ALMA_DIVINA = [
  { nome: 'Bem (Curar Ferimentos)', resumo: 'Concede a magia Curar Ferimentos sempre preparada.' },
  { nome: 'Mal (Infligir Ferimentos)', resumo: 'Concede a magia Infligir Ferimentos sempre preparada.' },
  { nome: 'Ordem (Bênção)', resumo: 'Concede a magia Bênção sempre preparada.' },
  { nome: 'Caos (Perdição)', resumo: 'Concede a magia Perdição sempre preparada.' },
  { nome: 'Neutralidade (Proteção contra o Bem e Mal)', resumo: 'Concede Proteção contra o Bem e Mal sempre preparada.' },
];

export const ELEMENTOS_DRACONICOS = [
  { nome: 'Ácido', resumo: 'Dragão Negro ou Cobre · Dano e resistência a Ácido.' },
  { nome: 'Elétrico', resumo: 'Dragão Azul ou Bronze · Dano e resistência a Elétrico.' },
  { nome: 'Gélido', resumo: 'Dragão Branco ou Prata · Dano e resistência a Gélido.' },
  { nome: 'Ígneo', resumo: 'Dragão Vermelho, Ouro ou Latão · Dano e resistência a Ígneo.' },
  { nome: 'Venenoso', resumo: 'Dragão Verde · Dano e resistência a Venenoso.' },
];

export const FORMAS_ESTRELADAS = [
  { nome: 'Arqueiro', resumo: 'Ação Bônus: ataque mágico à distância (18 m) causando 1d8 + Sab Radiante (2d8 no nv 10).' },
  { nome: 'Cálice', resumo: 'Ao conjurar magia de cura com espaço, cure 1d8 + Sab PV extras a você ou criatura a até 9 m (2d8 no nv 10).' },
  { nome: 'Dragão', resumo: 'Trate 1–9 como 10 em testes de INT, SAB e salvaguardas de CON para Concentração (voo 6 m no nv 10).' },
];

export const TOTENS_PASTOR = [
  { nome: 'Totem do Urso', resumo: 'Aliados na aura (9 m) ganham 5 + nv Druida PV Temporários e vantagem em testes/SG de FOR.' },
  { nome: 'Totem do Falcão', resumo: 'Reação: concede Vantagem num ataque contra criatura na aura; vantagem em Percepção.' },
  { nome: 'Totem do Unicórnio', resumo: 'Vantagem para detectar criaturas na aura; ao curar com espaço, todos os aliados na aura curam PV = nv Druida.' },
];

export const FASES_LUNARES = [
  { nome: 'Lua Cheia', resumo: 'Magias de Abjuração e Adivinhação · Redução de custo em Metamagia no nv 6.' },
  { nome: 'Lua Nova', resumo: 'Magias de Encantamento e Necromancia · Redução de custo em Metamagia no nv 6.' },
  { nome: 'Lua Crescente', resumo: 'Magias de Ilusão e Transmutação · Redução de custo em Metamagia no nv 6.' },
];

export const FORMAS_FERA = [
  { nome: 'Presas', resumo: '1d8 Perfurante; 1x/turno ao acertar com menos da metade dos PV, recupera PV = BP.' },
  { nome: 'Garras', resumo: '1d6 Cortante; ao atacar com garras, faz 1 ataque extra de garra na mesma Ação de Ataque.' },
  { nome: 'Cauda', resumo: '1d8 Perfurante (Alcance 3 m); Reação ao ser atingido: rola 1d8 e soma à CA contra o ataque.' },
];

export const CUTELO_ELEMENTAL_OPCOES = [
  { nome: 'Ácido', resumo: 'A arma causa dano Ácido (+1d6 extra, 2d6 no nv 14) e ganha Arremesso 6/18 m com retorno.' },
  { nome: 'Elétrico', resumo: 'A arma causa dano Elétrico (+1d6 extra, 2d6 no nv 14) e ganha Arremesso 6/18 m com retorno.' },
  { nome: 'Gélido', resumo: 'A arma causa dano Gélido (+1d6 extra, 2d6 no nv 14) e ganha Arremesso 6/18 m com retorno.' },
  { nome: 'Ígneo', resumo: 'A arma causa dano Ígneo (+1d6 extra, 2d6 no nv 14) e ganha Arremesso 6/18 m com retorno.' },
  { nome: 'Trovejante', resumo: 'A arma causa dano Trovejante (+1d6 extra, 2d6 no nv 14) e ganha Arremesso 6/18 m com retorno.' },
];

export const PEDRA_TRANSMUTADOR_OPCOES = [
  { nome: 'Visão no Escuro (18 m)', resumo: 'Concede Visão no Escuro de 18 m ao portador da pedra.' },
  { nome: 'Deslocamento (+3 m)', resumo: 'Aumenta o deslocamento do portador em +3 m enquanto sem sobrecarga.' },
  { nome: 'Proficiência em SG de Constituição', resumo: 'Concede proficiência em salvaguardas de Constituição.' },
  { nome: 'Resistência Elemental', resumo: 'Resistência a Ácido, Elétrico, Gélido, Ígneo ou Trovejante (escolha ao criar).' },
];

export const TERRENOS_TERRA_OPCOES = [
  { nome: 'Árido', resumo: 'Magias de terreno Árido (Mãos Flamejantes, Nublar, Bola de Fogo, etc.).' },
  { nome: 'Polar', resumo: 'Magias de terreno Polar (Nuvem de Névoa, Imobilizar Pessoa, Nevasca, etc.).' },
  { nome: 'Temperado', resumo: 'Magias de terreno Temperado (Sono, Passo Nebuloso, Relâmpago, etc.).' },
  { nome: 'Tropical', resumo: 'Magias de terreno Tropical (Raio de Ácido, Teia, Nuvem Fétida, etc.).' },
];

// ---------- Definições declarativas de recursos por subclasse ----------

export const RECURSOS_SUBCLASSE = [
  // ==================== GUERREIRO ====================
  {
    subclasse: 'Cavaleiro Rúnico', classe: 'Guerreiro', id: 'cr-runas',
    nome: 'Runas Gravadas', tipo: 'lista-escolhas', nivelMin: 3,
    campoEscolha: 'cavaleiro_runico_runas',
    esperadas: (c) => c.nivel >= 15 ? 5 : c.nivel >= 10 ? 4 : c.nivel >= 7 ? 3 : 2,
    opcoes: RUNAS_CAVALEIRO_RUNICO,
    usoIndividual: true, recarga: 'curto', larga: true,
    caracteristica: ['Entalhador de Runas'],
    resumo: 'Cada runa gravada concede um benefício passivo e um poder ativo (1x por Descanso Curto ou Longo cada). CD das runas = 8 + BP + mod. CON.',
  },
  {
    subclasse: 'Cavaleiro Rúnico', classe: 'Guerreiro', id: 'cr-poder-gigante',
    nome: 'Poder do Gigante', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    dado: (c) => c.nivel >= 18 ? '1d10' : c.nivel >= 10 ? '1d8' : '1d6',
    caracteristica: ['Poder do Gigante'],
    resumo: 'Ação Bônus: torna-se Grande (Enorme no nv 18) por 1 min, vantagem em FOR e +dano extra 1x/turno.',
  },
  {
    subclasse: 'Cavaleiro Rúnico', classe: 'Guerreiro', id: 'cr-escudo-runico',
    nome: 'Escudo Rúnico', nivelMin: 7,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Escudo Rúnico'],
    resumo: 'Reação: força um atacante a rerrolar um ataque que atingiu um aliado a até 18 m.',
  },
  {
    subclasse: 'Arqueiro Arcano', classe: 'Guerreiro', id: 'aa-disparos-lista',
    nome: 'Disparos Arcanos Conhecidos', tipo: 'lista-escolhas', nivelMin: 3,
    campoEscolha: 'arqueiro_arcano_disparos',
    esperadas: (c) => c.nivel >= 18 ? 6 : c.nivel >= 15 ? 5 : c.nivel >= 10 ? 4 : c.nivel >= 7 ? 3 : 2,
    opcoes: DISPAROS_ARQUEIRO_ARCANO, larga: true,
    caracteristica: ['Disparo Arcano'],
    resumo: 'Opções de Disparo Arcano aprendidas. CD = 8 + BP + mod. INT.',
  },
  {
    subclasse: 'Arqueiro Arcano', classe: 'Guerreiro', id: 'aa-usos',
    nome: 'Usos de Disparo Arcano', nivelMin: 3,
    max: (c) => Math.max(2, c.modInt), recarga: 'curto',
    caracteristica: ['Disparo Arcano'],
    resumo: 'Aplica um Disparo Arcano ao acertar com arco (recupera em Descanso Curto ou Longo).',
  },
  {
    subclasse: 'Samurai', classe: 'Guerreiro', id: 'sam-espirito',
    nome: 'Espírito de Luta', nivelMin: 3,
    max: () => 3, recarga: 'longo',
    detalheTexto: (c) => `PV Temp: ${c.nivel >= 15 ? 15 : c.nivel >= 10 ? 10 : 5}`,
    caracteristica: ['Espírito de Luta'],
    resumo: 'Ação Bônus: Vantagem nos ataques de arma até o fim do turno + PV Temporários.',
  },
  {
    subclasse: 'Cavaleiro do Eco', classe: 'Guerreiro', id: 'eco-desencadear',
    nome: 'Desencadear Encarnação', nivelMin: 3,
    max: (c) => Math.max(1, c.modCon), recarga: 'longo',
    caracteristica: ['Desencadear Encarnação'],
    resumo: 'Ao usar a Ação de Ataque, realiza 1 ataque corpo a corpo adicional a partir da posição do seu Eco.',
  },
  {
    subclasse: 'Cavaleiro do Eco', classe: 'Guerreiro', id: 'eco-martir',
    nome: 'Mártir Sombrio', nivelMin: 10,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Mártir Sombrio'],
    resumo: 'Reação: teleporta o Eco para interceptar um ataque destinado a outra criatura.',
  },
  {
    subclasse: 'Cavaleiro', classe: 'Guerreiro', id: 'cav-marca',
    nome: 'Marca Inabalável (Ataque Especial)', nivelMin: 3,
    max: (c) => Math.max(1, c.modFor), recarga: 'longo',
    caracteristica: ['Marca Inabalável'],
    resumo: 'Ação Bônus com vantagem e dano extra contra alvo marcado que atacou outro aliado.',
  },
  {
    subclasse: 'Cavaleiro', classe: 'Guerreiro', id: 'cav-manobra-protetora',
    nome: 'Manobra Protetora', nivelMin: 7,
    max: (c) => Math.max(1, c.modCon), recarga: 'longo',
    caracteristica: ['Manobra Protetora'],
    resumo: 'Reação: +1d8 na CA de um aliado adjacente e resistência ao dano caso o ataque acerte.',
  },

  // ==================== DRUIDA ====================
  {
    subclasse: 'Círculo das Estrelas', classe: 'Druida', id: 'est-forma',
    nome: 'Forma Estrelada', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'estrelas_forma_ativa', opcoes: FORMAS_ESTRELADAS,
    caracteristica: ['Forma Estrelada'],
    resumo: 'Gasta 1 uso de Forma Selvagem como Ação Bônus para assumir constelação (Arqueiro, Cálice ou Dragão).',
  },
  {
    subclasse: 'Círculo das Estrelas', classe: 'Druida', id: 'est-raio-guiador',
    nome: 'Mapa Estelar (Raio Guiador)', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Mapa Estelar'],
    resumo: 'Conjura Raio Guiador sem gastar espaço de magia (BP usos por Descanso Longo).',
  },
  {
    subclasse: 'Círculo das Estrelas', classe: 'Druida', id: 'est-pressagio',
    nome: 'Presságio Cósmico', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Presságio Cósmico'],
    resumo: 'Reação: soma (Fortuna) ou subtrai (Desgraça) 1d6 de uma jogada a até 9 m.',
  },
  {
    subclasse: 'Círculo da Lua', classe: 'Druida', id: 'lua-teleporte',
    nome: 'Teleporte ao Luar', nivelMin: 10,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Passos ao Luar'],
    resumo: 'Ação Bônus: teleporta até 9 m e ganha Vantagem no próximo ataque antes do fim do turno.',
  },
  {
    subclasse: 'Círculo da Terra', classe: 'Druida', id: 'terra-terreno',
    nome: 'Terreno do Círculo', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'circulo_terra_terreno', opcoes: TERRENOS_TERRA_OPCOES,
    caracteristica: ['Magias do Círculo da Terra'],
    resumo: 'Define as magias sempre preparadas do Círculo da Terra (pode ser trocado após Descanso Longo).',
  },
  {
    subclasse: 'Círculo dos Sonhos', classe: 'Druida', id: 'sonhos-balsamo',
    nome: 'Bálsamo da Corte do Verão', nivelMin: 3,
    max: (c) => c.nivel, recarga: 'longo', dado: () => 'd6',
    caracteristica: ['Bálsamo da Corte do Verão'],
    resumo: 'Ação Bônus: gasta até metade do nível em d6 para curar aliado a até 36 m (+1 PV Temp por dado).',
  },
  {
    subclasse: 'Círculo dos Sonhos', classe: 'Druida', id: 'sonhos-caminhos',
    nome: 'Caminhos Ocultos', nivelMin: 10,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Caminhos Ocultos'],
    resumo: 'Ação Bônus: teleporta-se até 18 m (ou Ação para teleportar aliado voluntário até 9 m).',
  },
  {
    subclasse: 'Círculo do Pastor', classe: 'Druida', id: 'pastor-totem-tipo',
    nome: 'Totem Espiritual (Tipo)', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'pastor_totem_tipo', opcoes: TOTENS_PASTOR,
    caracteristica: ['Totem Espiritual'],
    resumo: 'Escolha o espírito invocado (Urso, Falcão ou Unicórnio).',
  },
  {
    subclasse: 'Círculo do Pastor', classe: 'Druida', id: 'pastor-totem-uso',
    nome: 'Invocar Totem Espiritual', nivelMin: 3,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Totem Espiritual'],
    resumo: 'Ação Bônus: cria aura de 9 m por 1 minuto (1x por Descanso Curto ou Longo).',
  },
  {
    subclasse: 'Círculo dos Esporos', classe: 'Druida', id: 'esporos-infestacao',
    nome: 'Infestação Fúngica', nivelMin: 6,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Infestação Fúngica'],
    resumo: 'Reação: anima uma besta ou humanoide recém-morto a até 3 m como zumbi com 1 PV por 1 hora.',
  },
  {
    subclasse: 'Círculo do Fogo Selvagem', classe: 'Druida', id: 'fogo-cauterizante',
    nome: 'Chamas Cauterizantes', nivelMin: 10,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Chamas Cauterizantes'],
    resumo: 'Cria chama espectral onde uma criatura morreu (2d10 + Sab de dano Ígneo ou cura).',
  },
  {
    subclasse: 'Círculo dos Corrompidos', classe: 'Druida', id: 'corr-profanar',
    nome: 'Solo Profanado', nivelMin: 3,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Solo Profanado', 'Defile Ground'],
    resumo: 'Ação Bônus: corrompe área de 3 m de raio por 1 minuto (dano necrótico extra e terreno difícil).',
  },
  {
    subclasse: 'Círculo dos Corrompidos', classe: 'Druida', id: 'corr-crescimento',
    nome: 'Crescimento Impuro', nivelMin: 10,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Crescimento Impuro'],
    resumo: 'Imobiliza e drena inimigos com raízes corrompidas (BP usos por Descanso Longo).',
  },

  // ==================== MAGO ====================
  {
    subclasse: 'Adivinhador', classe: 'Mago', id: 'adiv-portento',
    nome: 'Dados de Portento', nivelMin: 3,
    max: (c) => c.nivel >= 14 ? 3 : 2, recarga: 'longo', dado: () => 'd20',
    caracteristica: ['Portento'],
    resumo: 'Role 2d20 (3d20 no nv 14) após Descanso Longo e substitua qualquer teste d20 visível antes da rolagem.',
  },
  {
    subclasse: 'Adivinhador', classe: 'Mago', id: 'adiv-terceiro-olho',
    nome: 'O Terceiro Olho', nivelMin: 10,
    max: () => 1, recarga: 'curto',
    caracteristica: ['O Terceiro Olho'],
    resumo: 'Ação Bônus: ganha Visão no Escuro, Visão Etérea, Compreensão Maior ou Ver o Invisível.',
  },
  {
    subclasse: 'Abjurador', classe: 'Mago', id: 'abj-protecao',
    nome: 'Proteção Arcana (PV)', nivelMin: 3,
    max: (c) => (c.nivel * 2) + Math.max(0, c.modInt), recarga: 'longo',
    caracteristica: ['Proteção Arcana'],
    resumo: 'Barreira mágica com PV = 2×nível de Mago + mod. INT. Absorve dano antes dos seus PV.',
  },
  {
    subclasse: 'Evocador', classe: 'Mago', id: 'evoc-sobrecarga',
    nome: 'Sobrecarga (1º uso seguro)', nivelMin: 14,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Sobrecarga'],
    resumo: 'Maximiza o dano de uma magia de Mago de 1º–5º círculo (1º uso por Descanso Longo sem dano necrótico).',
  },
  {
    subclasse: 'Magia de Cronurgia', classe: 'Mago', id: 'crono-deslocamento',
    nome: 'Deslocamento Cronal', nivelMin: 3,
    max: () => 2, recarga: 'longo',
    caracteristica: ['Deslocamento Cronal'],
    resumo: 'Reação: força uma criatura a até 9 m a rerrolar um ataque, teste de atributo ou salvaguarda.',
  },
  {
    subclasse: 'Magia de Cronurgia', classe: 'Mago', id: 'crono-estase',
    nome: 'Estase Momentânea', nivelMin: 6,
    max: (c) => Math.max(1, c.modInt), recarga: 'longo',
    caracteristica: ['Estase Momentânea'],
    resumo: 'Ação: SG CON ou alvo fica Incapacitado e com deslocamento 0 até o fim do seu próximo turno.',
  },
  {
    subclasse: 'Magia de Cronurgia', classe: 'Mago', id: 'crono-abjuracao',
    nome: 'Abjuração Arcana', nivelMin: 10,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Abjuração Arcana'],
    resumo: 'Armazena uma magia de até 4º círculo numa conta temporal por 1 hora para ser liberada depois.',
  },
  {
    subclasse: 'Magia de Graviturgia', classe: 'Mago', id: 'grav-horizonte',
    nome: 'Evento do Horizonte', nivelMin: 14,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Evento do Horizonte'],
    resumo: 'Ação: campo gravitacional de 9 m por 1 min (2d10 Energético e deslocamento 0 em falha na SG FOR).',
  },
  {
    subclasse: 'Ordem dos Escribas', classe: 'Mago', id: 'esc-mente',
    nome: 'Mente Manifesta (Conjurar)', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Mente Manifesta'],
    resumo: 'Conjura magias a partir do espaço do seu grimório espectral (BP vezes por Descanso Longo).',
  },
  {
    subclasse: 'Magia de Guerra', classe: 'Mago', id: 'guerra-onda',
    nome: 'Onda de Poder', nivelMin: 6,
    max: (c) => Math.max(1, c.modInt), recarga: 'longo',
    caracteristica: ['Onda de Poder'],
    resumo: 'Adiciona metade do seu nível de Mago como dano Energético extra ao causar dano com magia.',
  },
  {
    subclasse: 'Conjurador', classe: 'Mago', id: 'conj-transposicao',
    nome: 'Transposição Benigna', nivelMin: 6,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Transposição Benigna'],
    resumo: 'Teleporta até 9 m ou troca de lugar com aliado voluntário (recarrega ao conjurar Conjuração de 1º+).',
  },
  {
    subclasse: 'Encantador', classe: 'Mago', id: 'enc-encanto',
    nome: 'Encanto Instintivo / Olhar Hipnótico', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Encanto Instintivo', 'Olhar Hipnótico'],
    resumo: 'Desvia ataques ou hipnotiza inimigos usando magia de Encantamento.',
  },
  {
    subclasse: 'Transmutador', classe: 'Mago', id: 'trans-pedra',
    nome: 'Pedra do Transmutador', tipo: 'escolha-unica', nivelMin: 6,
    campoEscolha: 'transmutador_pedra', opcoes: PEDRA_TRANSMUTADOR_OPCOES,
    caracteristica: ['Pedra do Transmutador'],
    resumo: 'Escolha o benefício ativo da sua Pedra do Transmutador.',
  },
  {
    subclasse: 'Magia de Sangue', classe: 'Mago', id: 'msangue-canalizacao',
    nome: 'Canalização Sanguínea', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Canalização Sanguínea', 'Canalização de Sangue'],
    resumo: 'Usa vitalidade própria para potencializar magias e substituir componentes materiais.',
  },
  {
    subclasse: 'Magia de Sangue', classe: 'Mago', id: 'msangue-vinculo',
    nome: 'Vínculo Sanguíneo', nivelMin: 6,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Vínculo Sanguíneo'],
    resumo: 'Liga-se a uma criatura por 1 hora para rastreamento e dano necrótico compartilhado.',
  },

  // ==================== BRUXO ====================
  {
    subclasse: 'Patrono Arquifada', classe: 'Bruxo', id: 'fada-passos',
    nome: 'Passos da Fada', nivelMin: 3,
    max: (c) => Math.max(1, c.modCar), recarga: 'longo',
    caracteristica: ['Passos da Fada'],
    resumo: 'Conjura Passo Nebuloso sem gastar espaço de magia (mod. CAR usos por Descanso Longo) com efeitos feéricos.',
  },
  {
    subclasse: 'Patrono Celestial', classe: 'Bruxo', id: 'cel-luz',
    nome: 'Luz Curativa', nivelMin: 3,
    max: (c) => c.nivel + 1, recarga: 'longo', dado: () => 'd6',
    caracteristica: ['Luz Curativa'],
    resumo: 'Ação Bônus: gasta até mod. CAR dados d6 para curar criatura a até 18 m.',
  },
  {
    subclasse: 'Patrono Ínfero', classe: 'Bruxo', id: 'inf-sorte',
    nome: 'Sorte do Próprio Obscuro', nivelMin: 6,
    max: (c) => Math.max(1, c.modCar), recarga: 'longo',
    caracteristica: ['Sorte do Próprio Obscuro'],
    resumo: 'Soma 1d10 a um teste de atributo ou salvaguarda após ver a rolagem.',
  },
  {
    subclasse: 'Patrono Ínfero', classe: 'Bruxo', id: 'inf-inferno',
    nome: 'Lançar no Inferno', nivelMin: 14,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Lançar no Inferno'],
    resumo: 'Ao acertar ataque, envia o alvo aos Planos Inferiores (8d10 Psíquico e Incapacitado até o fim do próximo turno).',
  },
  {
    subclasse: 'O Gênio', classe: 'Bruxo', id: 'genio-tipo',
    nome: 'Patrono Gênio (Elemento)', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'genio_tipo', opcoes: TIPOS_GENIO,
    caracteristica: ['Receptáculo do Gênio'],
    resumo: 'Define o tipo de dano da Ira do Gênio, a resistência de nível 6 e a lista de magias expandida.',
  },
  {
    subclasse: 'O Gênio', classe: 'Bruxo', id: 'genio-receptaculo',
    nome: 'Descanso no Receptáculo', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Receptáculo do Gênio'],
    resumo: 'Entra no espaço extradimensional do seu receptáculo por até 2×BP horas (1x por Descanso Longo).',
  },
  {
    subclasse: 'O Gênio', classe: 'Bruxo', id: 'genio-voo',
    nome: 'Dádiva Elemental (Voo)', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Dádiva Elemental'],
    resumo: 'Ação Bônus: deslocamento de voo 9 m com pairar por 10 minutos (BP usos por Descanso Longo).',
  },
  {
    subclasse: 'O Insondável', classe: 'Bruxo', id: 'ins-tentaculo',
    nome: 'Tentáculo das Profundezas', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    dado: (c) => c.nivel >= 10 ? '2d8' : '1d8',
    caracteristica: ['Tentáculo das Profundezas'],
    resumo: 'Ação Bônus: invoca tentáculo espectral (ataque mágico Gélido + reduz deslocamento em 3 m).',
  },
  {
    subclasse: 'O Morto-Vivo', classe: 'Bruxo', id: 'mv-forma-pavor',
    nome: 'Forma de Pavor', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Forma de Pavor'],
    resumo: 'Ação Bônus: 1d10 + nv Bruxo PV Temp, imune a Amedrontado e pode amedrontar 1x/turno ao acertar.',
  },
  {
    subclasse: 'O Imortal', classe: 'Bruxo', id: 'imo-desafiar',
    nome: 'Desafiar a Morte', nivelMin: 6,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Desafiar a Morte'],
    resumo: 'Recupera 1d8 + mod. CON PV ao passar em SG contra a Morte ou estabilizar com Poupar os Moribundos.',
  },
  {
    subclasse: 'Patrono Vestígio', classe: 'Bruxo', id: 'vest-invocar',
    nome: 'Invocar Vestígio', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Invocar Vestígio', 'Companheiro Vestígio'],
    resumo: 'Manifesta o poder do seu vestígio ancestral (BP usos por Descanso Longo).',
  },

  // ==================== CLÉRIGO ====================
  {
    subclasse: 'Domínio da Paz', classe: 'Clérigo', id: 'paz-vinculo',
    nome: 'Vínculo Encorajador', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Vínculo Encorajador'],
    resumo: 'Liga até BP criaturas por 10 min (+1d4 1x/turno em ataque, teste ou SG enquanto a até 9 m entre si).',
  },
  {
    subclasse: 'Domínio do Crepúsculo', classe: 'Clérigo', id: 'crep-olhos',
    nome: 'Olhos da Noite (Compartilhar)', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Olhos da Noite'],
    resumo: 'Compartilha Visão no Escuro de 90 m com até mod. SAB criaturas por 1 hora (1x grátis/Descanso Longo).',
  },
  {
    subclasse: 'Domínio do Crepúsculo', classe: 'Clérigo', id: 'crep-passos',
    nome: 'Passos da Noite (Voo)', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Passos da Noite'],
    resumo: 'Ação Bônus na penumbra/escuridão: voo igual ao seu deslocamento por 1 minuto.',
  },
  {
    subclasse: 'Domínio da Forja', classe: 'Clérigo', id: 'forja-bencao',
    nome: 'Bênção da Forja', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Bênção da Forja'],
    resumo: 'Imbui 1 arma ou armadura não-mágica com bônus +1 até o próximo Descanso Longo.',
  },
  {
    subclasse: 'Domínio da Tempestade', classe: 'Clérigo', id: 'temp-ira',
    nome: 'Ira da Tempestade', nivelMin: 3,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Ira da Tempestade'],
    resumo: 'Reação ao ser atingido corpo a corpo: SG DES ou 2d8 Elétrico/Trovejante (metade no sucesso).',
  },
  {
    subclasse: 'Domínio da Sepultura', classe: 'Clérigo', id: 'sep-olhos',
    nome: 'Olhos da Sepultura', nivelMin: 3,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Olhos da Sepultura'],
    resumo: 'Detecta mortos-vivos a até 18 m que não estejam atrás de cobertura total.',
  },
  {
    subclasse: 'Domínio da Sepultura', classe: 'Clérigo', id: 'sep-sentinela',
    nome: 'Sentinela à Porta da Morte', nivelMin: 6,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Sentinela à Porta da Morte'],
    resumo: 'Reação: transforma um acerto crítico contra você ou aliado a até 9 m em acerto normal.',
  },
  {
    subclasse: 'Domínio da Ordem', classe: 'Clérigo', id: 'ord-lei',
    nome: 'Incorporação da Lei', nivelMin: 6,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Incorporação da Lei'],
    resumo: 'Conjura magias de Encantamento de 1º+ como Ação Bônus (mod. SAB vezes por Descanso Longo).',
  },
  {
    subclasse: 'Domínio da Lua', classe: 'Clérigo', id: 'dlua-bencao',
    nome: 'Bênção da Lua Vigilante', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Bênção da Lua Vigilante'],
    resumo: 'Concede Vantagem em Furtividade ou Percepção à luz da lua/penumbra.',
  },

  // ==================== FEITICEIRO ====================
  {
    subclasse: 'Alma Divina', classe: 'Feiticeiro', id: 'div-afinidade',
    nome: 'Afinidade Divina', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'alma_divina_afinidade', opcoes: AFINIDADES_ALMA_DIVINA,
    caracteristica: ['Magia Divina'],
    resumo: 'Magia bônus concedida pela sua afinidade divina.',
  },
  {
    subclasse: 'Alma Divina', classe: 'Feiticeiro', id: 'div-favorecido',
    nome: 'Favorecido pelos Deuses', nivelMin: 3,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Favorecido pelos Deuses'],
    resumo: 'Soma 2d4 a uma salvaguarda ou ataque que falhou (1x por Descanso Curto ou Longo).',
  },
  {
    subclasse: 'Feitiçaria das Sombras', classe: 'Feiticeiro', id: 'somb-sepultura',
    nome: 'Força da Sepultura', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Força da Sepultura'],
    resumo: 'Ao cair a 0 PV, faz SG CAR (CD 5 + dano) para permanecer com 1 PV.',
  },
  {
    subclasse: 'Feitiçaria Lunar', classe: 'Feiticeiro', id: 'lunar-fase',
    nome: 'Fase Lunar Ativa', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'feiticaria_lunar_fase', opcoes: FASES_LUNARES,
    caracteristica: ['Encarnação Lunar'],
    resumo: 'Troque sua Fase Lunar após Descanso Longo ou gastando 1 Ponto de Feitiçaria (Ação Bônus).',
  },
  {
    subclasse: 'Filho das Runas', classe: 'Feiticeiro', id: 'fr-essencia',
    nome: 'Essência Rúnica', nivelMin: 3,
    max: (c) => c.nivel, recarga: 'longo',
    caracteristica: ['Essência Rúnica'],
    resumo: 'Runas carregadas ao gastar Pontos de Feitiçaria (gaste para reduzir dano, dar vantagem ou resistir).',
  },

  // ==================== BÁRBARO ====================
  {
    subclasse: 'Caminho da Fera', classe: 'Bárbaro', id: 'fera-forma',
    nome: 'Forma da Fera (Fúria)', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'fera_forma_ativa', opcoes: FORMAS_FERA,
    caracteristica: ['Forma da Fera'],
    resumo: 'Arma natural manifestada ao entrar em Fúria (Presas, Garras ou Cauda).',
  },
  {
    subclasse: 'Caminho do Gigante', classe: 'Bárbaro', id: 'gig-cutelo',
    nome: 'Cutelo Elemental', tipo: 'escolha-unica', nivelMin: 6,
    campoEscolha: 'gigante_cutelo_elemento', opcoes: CUTELO_ELEMENTAL_OPCOES,
    caracteristica: ['Cutelo Elemental'],
    resumo: 'Tipo de dano elemental imbuído na sua arma durante a Fúria (+1d6, ou +2d6 no nv 14).',
  },
  {
    subclasse: 'Trilha do Arauto da Tempestade', classe: 'Bárbaro', id: 'arauto-aura',
    nome: 'Aura da Tempestade', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'arauto_tempestade_aura', opcoes: AURAS_TEMPESTADE,
    caracteristica: ['Aura da Tempestade'],
    resumo: 'Ambiente da sua Aura da Tempestade (Deserto, Mar ou Tundra).',
  },
  {
    subclasse: 'Caminho da Magia Selvagem', classe: 'Bárbaro', id: 'ms-consciencia',
    nome: 'Consciência Mágica', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Consciência Mágica'],
    resumo: 'Detecta magias e itens mágicos a até 18 m até o fim do seu próximo turno.',
  },
  {
    subclasse: 'Caminho da Magia Selvagem', classe: 'Bárbaro', id: 'ms-revigorante',
    nome: 'Magia Revigorante', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Magia Revigorante'],
    resumo: 'Concede +1d3 em ataques/testes por 10 min ou restaura espaço de magia (1d3) de um aliado.',
  },

  // ==================== BARDO ====================
  {
    subclasse: 'Colégio da Criação', classe: 'Bardo', id: 'cria-performance',
    nome: 'Performance da Criação', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Performance da Criação'],
    resumo: 'Cria um item não-mágico de valor até 20×nível PO (1x grátis/Descanso Longo).',
  },
  {
    subclasse: 'Colégio dos Sussurros', classe: 'Bardo', id: 'suss-terror',
    nome: 'Palavras de Terror', nivelMin: 3,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Palavras de Terror'],
    resumo: 'Conversa por 1 min: SG SAB ou alvo fica Amedrontado por 1 hora.',
  },
  {
    subclasse: 'Colégio dos Espíritos', classe: 'Bardo', id: 'esp-sessao',
    nome: 'Sessão Espírita', nivelMin: 6,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Sessão Espírita'],
    resumo: 'Ritual de 1 hora que prepara 1 magia de Adivinhação ou Necromancia de qualquer classe.',
  },
  {
    subclasse: 'Colégio da Tragédia', classe: 'Bardo', id: 'trag-conto',
    nome: 'Conto de Arrependimento', nivelMin: 6,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Conto de Arrependimento'],
    resumo: 'Reação ao derrotar inimigo: aplica penalidade de Inspiração de Bardo em outro alvo.',
  },

  // ==================== GUARDIÃO ====================
  {
    subclasse: 'Protetor Dracônico', classe: 'Guardião', id: 'pdrac-elemento',
    nome: 'Elemento Dracônico', tipo: 'escolha-unica', nivelMin: 3,
    campoEscolha: 'protetor_draconico_elemento', opcoes: ELEMENTOS_DRACONICOS,
    caracteristica: ['Companheiro Dracônico'],
    resumo: 'Define o dano elemental do seu Companheiro Dracônico e do Sopro.',
  },
  {
    subclasse: 'Protetor Dracônico', classe: 'Guardião', id: 'pdrac-invocar',
    nome: 'Invocar Dragão (Grátis)', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Companheiro Dracônico'],
    resumo: 'Invoca o Companheiro Dracônico 1x grátis por Descanso Longo (ou gastando espaço de 1º+).',
  },
  {
    subclasse: 'Protetor Dracônico', classe: 'Guardião', id: 'pdrac-sopro',
    nome: 'Sopro do Dragão (Grátis)', nivelMin: 11,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Sopro do Dragão'],
    resumo: 'Cone de 9 m causando 8d6 do elemento escolhido (10d6 no nv 15).',
  },
  {
    subclasse: 'Andarilho do Horizonte', classe: 'Guardião', id: 'horiz-portal',
    nome: 'Detectar Portal', nivelMin: 3,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Detectar Portal'],
    resumo: 'Sente a distância e direção do portal planar mais próximo a até 1,5 km.',
  },
  {
    subclasse: 'Andarilho do Horizonte', classe: 'Guardião', id: 'horiz-etereo',
    nome: 'Passo Etéreo', nivelMin: 7,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Passo Etéreo'],
    resumo: 'Ação Bônus: conjura Forma Etérea até o fim do turno atual.',
  },
  {
    subclasse: 'Exterminador de Monstros', classe: 'Guardião', id: 'ext-sentido',
    nome: 'Sentido do Caçador', nivelMin: 3,
    max: (c) => Math.max(1, c.modSab), recarga: 'longo',
    caracteristica: ['Sentido do Caçador'],
    resumo: 'Ação: descobre imunidades, resistências e vulnerabilidades de 1 criatura a até 18 m.',
  },
  {
    subclasse: 'Exterminador de Monstros', classe: 'Guardião', id: 'ext-nemesis',
    nome: 'Nêmesis do Conjurador', nivelMin: 11,
    max: () => 1, recarga: 'curto',
    caracteristica: ['Nêmesis do Conjurador'],
    resumo: 'Reação: tenta frustrar a conjuração ou teleporte de uma criatura a até 18 m (SG SAB).',
  },
  {
    subclasse: 'Guardião Oco', classe: 'Guardião', id: 'oco-aura',
    nome: 'Aura de Pavor', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Aura de Pavor', 'Ira do Oco'],
    resumo: 'Manifesta a presença aterradora do Guardião Oco em combate.',
  },

  // ==================== MONGE ====================
  {
    subclasse: 'Caminho do Kensei', classe: 'Monge', id: 'kensei-armas',
    nome: 'Armas Kensei', tipo: 'lista-escolhas', nivelMin: 3,
    campoEscolha: 'kensei_armas',
    esperadas: (c) => c.nivel >= 17 ? 5 : c.nivel >= 11 ? 4 : c.nivel >= 6 ? 3 : 2,
    opcoes: ARMAS_KENSEI_OPCOES, larga: true,
    caracteristica: ['Caminho do Kensei'],
    resumo: 'Suas armas Kensei contam como armas de monge e se beneficiam de Aparar Ágil e Tiro Kensei.',
  },
  {
    subclasse: 'Caminho do Dragão Ascendente', classe: 'Monge', id: 'drac-sopro',
    nome: 'Sopro do Dragão', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Sopro do Dragão'],
    resumo: 'Substitui 1 ataque por cone de 6 m ou linha de 9 m causando 2× dado de Artes Marciais (3× no nv 11).',
  },
  {
    subclasse: 'Caminho do Dragão Ascendente', classe: 'Monge', id: 'drac-asas',
    nome: 'Asas Desdobradas', nivelMin: 6,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Asas Desdobradas'],
    resumo: 'Ao usar Passo do Vento, ganha deslocamento de voo igual ao seu deslocamento até o fim do turno.',
  },

  // ==================== LADINO ====================
  {
    subclasse: 'Fantasma', classe: 'Ladino', id: 'fant-gemidos',
    nome: 'Gemidos da Sepultura', nivelMin: 3,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Gemidos da Sepultura'],
    resumo: 'Ao acertar Ataque Furtivo, causa metade dos dados de Furtivo como Necrótico em 2ª criatura a até 9 m.',
  },
  {
    subclasse: 'Fantasma', classe: 'Ladino', id: 'fant-simbolos',
    nome: 'Símbolos dos Partidos', nivelMin: 9,
    max: (c) => c.bp, recarga: 'longo',
    caracteristica: ['Símbolos dos Partidos'],
    resumo: 'Amuletos espirituais capturados de criaturas mortas (até BP ativos).',
  },

  // ==================== ARTÍFICE ====================
  {
    subclasse: 'Reanimador', classe: 'Artífice', id: 'reanim-companheiro',
    nome: 'Companheiro Reanimado (Grátis)', nivelMin: 3,
    max: () => 1, recarga: 'longo',
    caracteristica: ['Companheiro Reanimado'],
    resumo: 'Reanima seu constructo/companheiro 1x grátis por Descanso Longo (ou gastando espaço de magia).',
  },
  {
    subclasse: 'Reanimador', classe: 'Artífice', id: 'reanim-descarga',
    nome: 'Descarga Voltaica', nivelMin: 5,
    max: (c) => Math.max(1, c.modInt), recarga: 'longo',
    caracteristica: ['Descarga Voltaica', 'Surto Galvânico'],
    resumo: 'Impulsiona ataques ou cura o Companheiro Reanimado com energia elétrica/necrótica.',
  },
];

// ---------- Helpers de estado e cálculos ----------

export function contextoRecursoSubclasse(char, classe, nivel) {
  return {
    char,
    classe,
    nivel: nivel || 1,
    bp: bonusProficiencia(char?.nivel || 1),
    modFor: calcMod(atributoEfetivo(char, 'forca')),
    modDes: calcMod(atributoEfetivo(char, 'destreza')),
    modCon: calcMod(atributoEfetivo(char, 'constituicao')),
    modInt: calcMod(atributoEfetivo(char, 'inteligencia')),
    modSab: calcMod(atributoEfetivo(char, 'sabedoria')),
    modCar: calcMod(atributoEfetivo(char, 'carisma')),
  };
}

export function recursosDaSubclasse(classe, subclasse, nivel) {
  if (!subclasse) return [];
  const subNorm = semAcento(subclasse);
  return RECURSOS_SUBCLASSE.filter((r) =>
    r.classe === classe
    && semAcento(r.subclasse) === subNorm
    && (nivel || 1) >= (r.nivelMin || 1)
  );
}

export function garantirStoreRecursosSubclasse(char) {
  if (!char.recursos) char.recursos = {};
  if (!char.recursos.subclasse_recursos || typeof char.recursos.subclasse_recursos !== 'object') {
    char.recursos.subclasse_recursos = {};
  }
  return char.recursos.subclasse_recursos;
}

export function getGastosRecursoSubclasse(char, id) {
  const store = garantirStoreRecursosSubclasse(char);
  return Math.max(0, Number(store[id]) || 0);
}

export function setGastosRecursoSubclasse(char, id, valor) {
  const store = garantirStoreRecursosSubclasse(char);
  store[id] = Math.max(0, Number(valor) || 0);
}

export function getUsosIndividuais(char, id) {
  const store = garantirStoreRecursosSubclasse(char);
  const chave = `${id}__itens`;
  if (!store[chave] || typeof store[chave] !== 'object') store[chave] = {};
  return store[chave];
}

export function lerEscolhaSubclasseFicha(char, campo) {
  return char?.escolhas_classe?.[campo];
}

export function gravarEscolhaSubclasseFicha(char, campo, valor) {
  if (!char.escolhas_classe) char.escolhas_classe = {};
  char.escolhas_classe[campo] = valor;
}

/** Restaura recursos de subclasse que recarregam em Descanso Curto. */
export function descansoCurtoSubclasses(char) {
  const store = char?.recursos?.subclasse_recursos;
  if (!store) return;
  for (const r of RECURSOS_SUBCLASSE) {
    if (r.recarga !== 'curto') continue;
    if (r.usoIndividual) {
      store[`${r.id}__itens`] = {};
    } else if (typeof store[r.id] === 'number') {
      store[r.id] = 0;
    }
  }
}

/** Restaura todos os recursos de subclasse (Descanso Longo). */
export function descansoLongoSubclasses(char) {
  const store = char?.recursos?.subclasse_recursos;
  if (!store) return;
  for (const r of RECURSOS_SUBCLASSE) {
    if (r.usoIndividual) {
      store[`${r.id}__itens`] = {};
    } else if (typeof store[r.id] === 'number') {
      store[r.id] = 0;
    }
  }
}
