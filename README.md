# Ficha 5.5 — Criador e Ficha de Personagem D&D 5.5e (Edição Azul Expandida)

Aplicativo web (PWA) para criação e gerenciamento de fichas de **D&D 5.5e (2024)** em português do Brasil, construído sobre a arquitetura modular da Ficha 5.5 com tema azul (`#1d4ed8`), sincronização em nuvem via **Firebase (`didfichas`)**, suporte a **Raça Personalizada** e catálogo expandido de livros oficiais adaptados para 5.5e.


### Expansões incluídas
- **43 espécies oficiais** + **Raça Personalizada** (com escolhas de perícia/instrumento)
- **38 subclasses extras** distribuídas pelas 12 classes base
- **499 magias** (391 PHB 2024 + Arcana Unleashed + Tasha + 63 Xanathar + 6 Fizban + 4 Strixhaven + 13 Wildemount/Dunamancia)
- **103 talentos** (75 PHB 2024 + 28 talentos de Origem e Gerais de Xanathar, Tasha, Fizban, Bigby, Strixhaven e Eberron)
- **32 antecedentes** (16 PHB 2024 + 16 de Theros, Bigby, Strixhaven, Ravenloft, Eberron, Costa da Espada e Wildemount)

## Conteúdo Incluído

- **Regra de Precedência**: sempre utiliza a versão oficial mais recente (5.5e / 2024 primeiro) e adapta suplementos legados da 5e para os moldes da 5.5e (subclasses no nível 3, atributos e Talento de Origem no Antecedente, Maestria de Arma, Exaustão e Descanso Longo 2024).
- **13 Classes e 80+ Subclasses**: todas as 12 classes do *Livro do Jogador (2024)* + **Artífice** (*Eberron: Forge of the Artificer 5.5e*), acrescidas de subclasses de *Arcana Unleashed (5.5e)*, *Tasha's Cauldron of Everything*, *Xanathar's Guide to Everything*, *Tesouro dos Dragões de Fizban*, *Bigby Presents: Glory of the Giants*, *Explorer's Guide to Wildemount* e *Ravenloft: Horrors Within*.
- **43 Espécies Oficiais + Raça Personalizada**:
  - Todas as 10 espécies do PHB 2024 (com **Draconato** unificando Cromático, Metálico e **Gema** de Fizban).
  - *Eberron 5.5e*: Warforged, Metamorfo, Kalashtar, Khoravar e Transmorfo.
  - *Monsters of the Multiverse*: Eladrin (4 estações), Shadar-kai, Elfo do Mar, Genasi (Ar/Água/Fogo/Terra), Aarakocra, Bugbear, Centauro, Duergar, Fada, Firbolg, Githyanki, Githzerai, Gnomo das Profundezas, Goblin, Hobgoblin, Kenku, Kobold, Lebrel (Harengon), Minotauro, Povo-Lagarto, Sátiro, Tabaxi, Tortuga, Tritão e Yuan-ti.
  - *Theros* (Leonino), *Wildemount* (Elfo Pálido) e *Ravenloft* (Renascido).
  - **✨ Raça Personalizada**: crie qualquer espécie homebrew com nome, tamanho, deslocamento, visão no escuro, perícia opcional, resistências a dano e traços livres diretamente no assistente.
- **Ficha Interativa Completa**: assistente de criação passo a passo, combate, grimório e espaços de magia, inventário e itens mágicos, subida de nível (incluindo multiclasse), rolador de dados, impressão e exportação em PDF/JSON.

## Estrutura Enxuta do Projeto

```text
.
├── .github/workflows/deploy.yml   # Deploy automático para GitHub Pages
├── dados/                         # Base JSON oficial (classes, espécies, magias, itens, expansões)
├── site/                          # Frontend PWA (index.html, css/app.css, js/, sw.js)
├── firestore.rules                # Regras de segurança do Cloud Firestore
├── index.html                     # Redirecionamento raiz para site/
└── README.md
```

## Como Rodar Localmente

Por usar módulos ES (`type="module"`) e `fetch()` dos arquivos em `dados/`, abra com qualquer servidor HTTP local na raiz do repositório:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000/site/` no navegador.

## Configuração do Firebase (`didfichas`)

As credenciais do projeto `didfichas` já estão configuradas em `site/js/auth.js`. Para ativar o login e a sincronização na nuvem:

1. **Authentication → Sign-in method**: ative o provedor **Google**.
2. **Authentication → Configurações → Domínios autorizados**: adicione seu domínio de hospedagem (ex.: `seuusuario.github.io`).
3. **Firestore Database → Regras (Rules)**: publique o conteúdo do arquivo `firestore.rules` presente na raiz deste projeto:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/personagens/{personagemId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

> Sem login, o aplicativo funciona 100% offline usando `localStorage` com exportação/importação de backup em JSON.

## Deploy no GitHub Pages

1. Suba esta pasta para um repositório no GitHub.
2. Em **Settings → Pages**, defina **Source** como **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` publica automaticamente a cada push na branch principal.

## Licença e Atribuição

Compatível com a 5ª edição (5E compatible). Inclui material do *System Reference Document 5.2.1 ("SRD 5.2.1")* da Wizards of the Coast LLC sob licença CC-BY-4.0.
