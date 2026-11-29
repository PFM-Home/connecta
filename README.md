[![Publicado no GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-0e6b66?style=flat-square)](https://pfm-home.github.io/connecta/)
[![HTML5](https://img.shields.io/badge/HTML5-Sem%C3%A2ntico-14202b?style=flat-square)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Vari%C3%A1veis%20%26%20Grid-14202b?style=flat-square)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-14202b?style=flat-square)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Supabase](https://img.shields.io/badge/Auth-Supabase-3ecf8e?style=flat-square)](https://supabase.com/)

# 📇 Connecta — Agenda de Contatos e Organização

> **Acesse online:** [https://pfm-home.github.io/connecta/](https://pfm-home.github.io/connecta/)  
> **Autor:** Pedro Fernandes Macêdo

O **Connecta** é uma aplicação web responsiva desenvolvida com **HTML5, CSS3, JavaScript puro e Supabase** para centralizar contatos, compromissos, tarefas e organização do dia a dia. O projeto combina uma interface limpa (com cabeçalho responsivo, busca instantânea e menu lateral em telas menores) com autenticação real de usuários e módulos interativos de agenda e tarefas.

---

## ✨ Funcionalidades e Módulos

### ✅ Implementados
- **Página Inicial e Busca de Contatos (`index.html` & `script.js`):**
  - Apresentação do sistema com seção *hero*, *mockup* visual de contatos e cartões de destaque.
  - Busca instantânea no cabeçalho com normalização de acentos (`NFD`) e navegação por teclado (`Escape`).
  - Menu responsivo em gaveta lateral (*drawer*) para telas menores com suporte a atributos ARIA.
- **Autenticação e Controle de Sessão (`login.html`, `supabase-config.js` & `script.js`):**
  - Login e cadastro integrados ao **Supabase Auth** (`signInWithPassword`, `signUp`, `getSession`, `onAuthStateChange` e `signOut`).
  - Suporte a parâmetros na URL (como `?next=`, `?modo=cadastro` e `?tab=register`) e tradução das mensagens de erro para português.
  - Proteção de páginas internas marcadas com `data-protegida`, redirecionando visitantes não autenticados para a tela de login.
- **Agenda de Reuniões (`agenda.html`):**
  - Criação e exclusão de reuniões usando modais nativos (`<dialog>`), validação de campos e bloqueio de datas anteriores ao dia atual.
  - Reuniões **públicas** ou **privadas**, opção de aceitar pedidos de participação, envio de solicitações, aprovação/recusa pelo organizador e confirmação de presença (**Vou**, **Talvez**, **Não vou**).
  - Filtros por abas (*Todas*, *Minhas*, *Convites*, *Meus pedidos*) e por mês (`<input type="month">`), com persistência em `localStorage`.
- **Gerenciador de Tarefas (`tarefas.html`):**
  - CRUD completo (criar, editar, concluir via *checkbox*, excluir com modal de confirmação e remover concluídas em lote).
  - Campos de título, prazo, prioridade (*Baixa*, *Média*, *Alta*), status (*Pendente*, *Em andamento*, *Concluída*) e descrição.
  - Ordenação automática (concluídas ao final, depois prioridade, prazo e ordem de criação), filtros por status, busca textual e armazenamento isolado por usuário (`connecta_tarefas_<id>`).

### 🚧 Em Estruturação / Próximas Etapas
- **Grupos (`grupos.html`):** Organização de contatos por categorias (Trabalho, Família, Amigos).
- **Lembretes (`lembretes.html`):** Avisos e prazos rápidos.
- **Configurações (`configuracoes.html`):** Preferências de conta e exibição.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estruturação semântica (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`, `<dialog>`) e acessibilidade com atributos `aria-*`.
- **CSS3:** Estilização com variáveis customizadas em `:root`, **Flexbox**, **CSS Grid**, `clamp()`, estados `:focus-visible`, *media queries* e suporte a `prefers-reduced-motion`.
- **JavaScript (Vanilla ES6+):** Lógica modular em modo estrito (`"use strict"`), manipulação segura do DOM (`textContent`, `createElement`) e gerenciamento de estado no cliente.
- **Supabase (`@supabase/supabase-js`):** Autenticação de usuários e monitoramento de sessão em tempo real.
- **SVG:** Ícones vetoriais leves e escaláveis integrados diretamente no código.

---

## 📁 Estrutura do Projeto

```text
connecta/
├── assets/
│   └── logo_connecta.png    # Logotipo da aplicação
├── index.html               # Página inicial (apresentação e busca de contatos)
├── login.html               # Tela de login e cadastro com Supabase
├── agenda.html              # Módulo completo de reuniões, RSVP e pedidos
├── tarefas.html             # Módulo de tarefas com CRUD, filtros e prioridades
├── grupos.html              # Estrutura base da página de grupos
├── lembretes.html           # Estrutura base da página de lembretes
├── configuracoes.html       # Estrutura base da página de configurações
├── supabase-config.js       # Configuração e inicialização do cliente Supabase
├── script.js                # Sessão, autenticação, busca de contatos e menu mobile
├── style.css                # Folha de estilos principal do projeto
└── README.md                # Documentação do projeto
```

---

## 🚀 Como Executar Localmente

Como o projeto é composto por arquivos estáticos, você pode rodá-lo facilmente com um servidor local (como o *Live Server* do VS Code ou Python):

1. Clone o repositório:
   ```bash
   git clone https://github.com/PFM-Home/connecta.git
   ```
2. Acesse a pasta do projeto:
   ```bash
   cd connecta
   ```
3. Inicie um servidor HTTP local na raiz do projeto (exemplo com Python):
   ```bash
   python -m http.server 5500
   ```
4. Abra `http://localhost:5500` no navegador.

> **Nota:** O arquivo `supabase-config.js` utiliza a URL e a chave pública (*publishable key*) do projeto no Supabase para autenticação no front-end. Nunca exponha chaves secretas (*secret keys*) ou credenciais administrativas do banco no código do cliente.

---

## 🗺️ Roadmap Sugerido

- [ ] Migrar reuniões, tarefas e contatos para tabelas no banco PostgreSQL do Supabase com **Row Level Security (RLS)**.
- [ ] Padronizar o cabeçalho e a folha de estilos em todas as páginas internas.
- [ ] Concluir as interfaces e funcionalidades de **Grupos**, **Lembretes** e **Configurações**.
