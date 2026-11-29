"use strict";

/* Contatos de exemplo (troque pelos seus dados reais depois) */
const CONTATOS = [
  { nome: "Ana Carolina", email: "ana.c@email.com" },
  { nome: "Bruno Almeida", email: "bruno@email.com" },
  { nome: "Carlos Eduardo", email: "carlos@email.com" },
];

/* ---------- Sessão (somente Supabase) ---------- */
function dadosDoUsuario(user) {
  if (!user) return null;

  return {
    id: user.id,
    nome: user.user_metadata?.nome || user.email.split("@")[0],
    email: user.email,
  };
}

async function obterUsuarioAtual() {
  if (typeof supabaseClient === "undefined") {
    console.error("supabaseClient não encontrado. Verifique se supabase-config.js foi carregado antes de script.js.");
    return null;
  }

  const { data: { session } } = await supabaseClient.auth.getSession();
  return dadosDoUsuario(session?.user || null);
}

async function sair() {
  if (typeof supabaseClient !== "undefined") {
    await supabaseClient.auth.signOut();
  }
  window.location.href = "index.html";
}

/* Páginas com <body data-protegida> exigem login */
function exigirLoginNaPagina(usuario) {
  if (document.body.hasAttribute("data-protegida") && !usuario) {
    const pagina = window.location.pathname.split("/").pop() || "index.html";
    window.location.replace("login.html?next=" + encodeURIComponent(pagina));
  }
}

/* Mostra "Olá, nome" + "Sair" ou "Entrar" + "Criar conta" */
function renderizarAuth(usuario) {
  const area = document.getElementById("auth-area");
  if (!area) return;

  if (usuario) {
    area.innerHTML = "";

    const saudacao = document.createElement("span");
    saudacao.className = "auth-saudacao";
    saudacao.textContent = `Olá, ${usuario.nome}`;

    const botaoSair = document.createElement("button");
    botaoSair.type = "button";
    botaoSair.className = "btn btn--ghost";
    botaoSair.textContent = "Sair";
    botaoSair.addEventListener("click", sair);

    area.append(saudacao, botaoSair);
  } else {
    area.innerHTML = `
      <a class="btn btn--ghost" href="login.html">Entrar</a>
      <a class="btn btn--primary" href="login.html?tab=register">Criar conta</a>
    `;
  }
}

/* Traduz os erros mais comuns do Supabase para português */
function traduzirErro(error) {
  const msg = (error?.message || "").toLowerCase();

  if (msg.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (msg.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar.";
  if (msg.includes("already registered") || msg.includes("already been registered")) return "Este e-mail já está cadastrado.";
  if (msg.includes("password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (msg.includes("rate limit") || msg.includes("too many")) return "Muitas tentativas. Aguarde um pouco e tente novamente.";

  return "Ocorreu um erro: " + (error?.message || "tente novamente.");
}

/* ---------- Menu mobile ---------- */
const toggle = document.querySelector(".menu-toggle");
const overlay = document.querySelector(".overlay");

function setMenu(aberto) {
  document.body.classList.toggle("menu-open", aberto);
  if (toggle) {
    toggle.setAttribute("aria-expanded", aberto);
    toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  }
}

toggle?.addEventListener("click", () => {
  setMenu(!document.body.classList.contains("menu-open"));
});

overlay?.addEventListener("click", () => setMenu(false));

document.querySelectorAll(".site-nav a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

matchMedia("(min-width: 1121px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

/* ---------- Busca ---------- */
const searchForm = document.querySelector(".search");

function iniciarBusca(form) {
  const input = form.querySelector("input");
  const resultados = form.querySelector(".search-results");

  const normalizar = (texto) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function criarItem(titulo, detalhe) {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = titulo;
    li.append(strong);

    if (detalhe) {
      const small = document.createElement("small");
      small.textContent = detalhe;
      li.append(small);
    }
    return li;
  }

  function fecharBusca() {
    resultados.hidden = true;
  }

  function buscar(termo) {
    const consulta = normalizar(termo.trim());
    if (!consulta) return fecharBusca();

    const achados = CONTATOS.filter(({ nome, email }) =>
      normalizar(`${nome} ${email}`).includes(consulta)
    );

    const itens = achados.length
      ? achados.map(({ nome, email }) => criarItem(nome, email))
      : [criarItem("Nenhum contato encontrado")];

    resultados.replaceChildren(...itens);
    resultados.hidden = false;
  }

  input.addEventListener("input", () => buscar(input.value));
  form.addEventListener("submit", (e) => e.preventDefault());

  document.addEventListener("click", (e) => {
    if (!form.contains(e.target)) fecharBusca();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharBusca();
  });
}

if (searchForm) iniciarBusca(searchForm);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

/* ---------- Autenticação com Supabase (somente na página de login) ---------- */
function iniciarAutenticacao(usuarioAtual) {
  const formLogin = document.getElementById("form-login");
  const formRegister = document.getElementById("form-register");
  if (!formLogin || !formRegister) return;

  const params = new URLSearchParams(window.location.search);
  const destino = params.get("next") || "index.html";

  /* Já logado: mostra aviso, mas NÃO redireciona. Assim dá para trocar de conta */
  if (usuarioAtual) {
    const aviso = document.createElement("p");
    aviso.className = "auth-msg is-success";
    aviso.textContent = `Você já está logado como ${usuarioAtual.nome}. Para entrar em outra conta, preencha o formulário abaixo.`;
    document.querySelector(".auth-card").prepend(aviso);
  }

  const tabs = document.querySelectorAll(".auth-tab");
  const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  function mostrarMsg(form, texto, tipo = "error") {
    const msg = form.querySelector(".auth-msg");
    msg.textContent = texto;
    msg.className = `auth-msg is-${tipo}`;
  }

  function marcarCampo(input, invalido) {
    input.classList.toggle("is-invalid", invalido);
    input.setAttribute("aria-invalid", String(invalido));
  }

  function setCarregando(form, carregando) {
    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = carregando;
    botao.textContent = carregando ? "Aguarde..." : botao.dataset.texto;
  }

  function ativarAba(nome) {
    tabs.forEach((tab) => {
      const ativa = tab.dataset.tab === nome;
      tab.classList.toggle("is-active", ativa);
      tab.setAttribute("aria-selected", String(ativa));
    });
    formLogin.hidden = nome !== "login";
    formRegister.hidden = nome !== "register";
    mostrarMsg(formLogin, "");
    mostrarMsg(formRegister, "");
  }

  document.querySelectorAll('.auth-form button[type="submit"]').forEach((b) => {
    b.dataset.texto = b.textContent;
  });

  tabs.forEach((tab) => tab.addEventListener("click", () => ativarAba(tab.dataset.tab)));

  if (params.get("tab") === "register" || params.get("modo") === "cadastro") {
    ativarAba("register");
  }

  /* ----- Login no Supabase ----- */
  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    const emailInput = formLogin.elements.email;
    const senhaInput = formLogin.elements.senha;
    const email = emailInput.value.trim().toLowerCase();
    const senha = senhaInput.value;

    marcarCampo(emailInput, !emailValido(email));
    marcarCampo(senhaInput, !senha);

    if (!emailValido(email)) return mostrarMsg(formLogin, "Informe um e-mail válido.");
    if (!senha) return mostrarMsg(formLogin, "Informe sua senha.");

    setCarregando(formLogin, true);
    try {
      const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (error) {
        marcarCampo(emailInput, true);
        marcarCampo(senhaInput, true);
        return mostrarMsg(formLogin, traduzirErro(error));
      }

      mostrarMsg(formLogin, "Login realizado! Redirecionando...", "success");
      window.location.href = destino;
    } finally {
      setCarregando(formLogin, false);
    }
  });

  /* ----- Cadastro no Supabase ----- */
  formRegister.addEventListener("submit", async (e) => {
    e.preventDefault();

    const { nome: nomeInput, email: emailInput, senha: senhaInput, confirmar: confirmarInput } = formRegister.elements;
    const nome = nomeInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const senha = senhaInput.value;
    const confirmar = confirmarInput.value;

    const erros = [
      [nomeInput, nome.length < 2, "Informe seu nome."],
      [emailInput, !emailValido(email), "Informe um e-mail válido."],
      [senhaInput, senha.length < 8, "A senha precisa ter pelo menos 8 caracteres."],
      [confirmarInput, confirmar !== senha, "As senhas não coincidem."],
    ];

    let primeiroErro = null;
    erros.forEach(([input, invalido, msg]) => {
      marcarCampo(input, invalido);
      if (invalido && !primeiroErro) primeiroErro = msg;
    });
    if (primeiroErro) return mostrarMsg(formRegister, primeiroErro);

    setCarregando(formRegister, true);
    try {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password: senha,
        options: {
          data: { nome },
        },
      });

      if (error) {
        marcarCampo(emailInput, true);
        return mostrarMsg(formRegister, traduzirErro(error));
      }

      // Se o Supabase estiver com "Confirm email" ativado, data.session virá null
      if (!data.session) {
        mostrarMsg(formRegister, "Conta criada! Verifique seu e-mail para confirmar o cadastro.", "success");
        formRegister.reset();
        return;
      }

      mostrarMsg(formRegister, "Conta criada! Redirecionando...", "success");
      window.location.href = destino;
    } finally {
      setCarregando(formRegister, false);
    }
  });

  formLogin.addEventListener("input", (e) => marcarCampo(e.target, false));
  formRegister.addEventListener("input", (e) => marcarCampo(e.target, false));
}

/* ---------- Inicialização ---------- */
(async function init() {
  const usuario = await obterUsuarioAtual();
  exigirLoginNaPagina(usuario);
  renderizarAuth(usuario);
  iniciarAutenticacao(usuario);
})();
