// ============================================================
// YOFI — PONTO DE ENTRADA DA APLICAÇÃO
// ============================================================
// Responsabilidades:
// - Validar a sessão uma única vez.
// - Guardar o usuário no estado global.
// - Controlar elementos compartilhados (sidebar, tema e notificações).
// - Registrar rotas e inicializar o router.
// O código financeiro específico de cada tela não fica aqui.

import {
    apiGet,
    apiDelete,
    AUTH_URL,
    escaparHTML
} from "./API.js";

import {
    estado,
    definirUsuario,
    limparEstadoUsuario
} from "./state.js";

import {
    registerRoute,
    startRouter
} from "./router.js";

const AVATAR_PADRAO = "Imagens-Audios/404/usuarioGenerico.png";
const INTERVALO_NOTIFICACOES = 100_000;

let inicializacao = null;
let controladorShell = null;
let intervaloNotificacoes = null;
let ultimaNotificacaoId = null;
let audioPermitido = false;

const somMYA = new Audio("Imagens-Audios/somMya.mp3");
somMYA.preload = "auto";

// ============================================================
// ROTAS
// ============================================================

function registrarRotas() {
    registerRoute(
        "/dashboard",
        () => import("./pages/dashboard.js"),
        {
            container: "#page-content",
            // O CSS específico será conectado quando o arquivo
            // dashboard.css for adicionado à branch.
            styles: []
        }
    );
}

// ============================================================
// AUTENTICAÇÃO INICIAL
// ============================================================

async function verificarSessaoInicial() {
    try {
        const { resposta, dados } = await apiGet("/me");

        if (!resposta.ok || !dados?.usuario_id) {
            limparEstadoUsuario();
            window.location.replace(AUTH_URL);
            return false;
        }

        definirUsuario(dados);
        return true;

    } catch (erro) {
        console.error("Erro ao verificar a sessão do YOFI:", erro);
        limparEstadoUsuario();
        window.location.replace(AUTH_URL);
        return false;
    }
}

// ============================================================
// PERFIL NA SIDEBAR
// ============================================================

function atualizarPerfilSidebar() {
    const usuario = estado.usuario;

    const nome = document.getElementById("usuarioNome");
    const email = document.getElementById("usuarioEmail");
    const imagem = document.getElementById("usuarioImagem");

    if (nome) {
        nome.textContent = usuario?.nome || "Usuário";
    }

    if (email) {
        email.textContent = usuario?.email || "";
    }

    if (imagem) {
        imagem.src = usuario?.imagem || AVATAR_PADRAO;
        imagem.alt = usuario?.nome || "Usuário";

        imagem.addEventListener("error", () => {
            imagem.src = AVATAR_PADRAO;
        }, { once: true, signal: controladorShell.signal });
    }
}

// ============================================================
// TEMA
// ============================================================

function aplicarModoSalvo() {
    try {
        const modo = localStorage.getItem("modoYofi");
        document.body.classList.toggle("modo-claro", modo === "claro");
    } catch (erro) {
        console.warn("Não foi possível recuperar o tema salvo:", erro);
    }
}

function alternarModo() {
    document.body.classList.toggle("modo-claro");

    const modoClaro = document.body.classList.contains("modo-claro");

    try {
        localStorage.setItem("modoYofi", modoClaro ? "claro" : "escuro");
    } catch (erro) {
        console.warn("Não foi possível salvar o tema:", erro);
    }
}

// ============================================================
// ÁUDIO E NOTIFICAÇÕES DO NAVEGADOR
// ============================================================

async function ativarAudio() {
    if (audioPermitido) {
        return true;
    }

    try {
        somMYA.volume = 0;
        await somMYA.play();
        somMYA.pause();
        somMYA.currentTime = 0;
        somMYA.volume = 1;
        audioPermitido = true;
        return true;
    } catch {
        audioPermitido = false;
        return false;
    }
}

async function solicitarPermissaoNotificacao() {
    if (!("Notification" in window)) {
        return false;
    }

    if (Notification.permission === "granted") {
        return true;
    }

    if (Notification.permission === "denied") {
        return false;
    }

    try {
        return await Notification.requestPermission() === "granted";
    } catch (erro) {
        console.error("Erro ao solicitar permissão de notificações:", erro);
        return false;
    }
}

function mostrarNotificacaoNavegador(notificacao) {
    if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
    }

    try {
        const nativa = new Notification(
            notificacao.titulo || "YOFI - MYA",
            {
                body: notificacao.mensagem || "Você recebeu uma nova notificação.",
                icon: "Imagens-Audios/MYA.png",
                tag: "yofi-notificacao"
            }
        );

        nativa.onclick = () => {
            window.focus();
            nativa.close();
        };
    } catch (erro) {
        console.error("Erro ao exibir notificação do navegador:", erro);
    }
}

// ============================================================
// CENTRAL DE NOTIFICAÇÕES
// ============================================================

async function carregarContadorNotificacoes() {
    try {
        const { resposta, dados } = await apiGet("/notificacoes/contador");

        if (!resposta.ok) {
            console.error("Erro no contador de notificações:", resposta.status, dados);
            return;
        }

        const contador = document.getElementById("notificationCount");
        if (contador) {
            contador.textContent = String(Number(dados?.quantidade) || 0);
        }
    } catch (erro) {
        console.error("Erro ao carregar contador de notificações:", erro);
    }
}

async function carregarNotificacoes() {
    try {
        const { resposta, dados } = await apiGet("/notificacoes");

        if (!resposta.ok) {
            console.error("Erro ao carregar notificações:", resposta.status, dados);
            return;
        }

        const notificacoes = Array.isArray(dados) ? dados : [];

        if (
            notificacoes.length > 0 &&
            ultimaNotificacaoId !== null &&
            Number(notificacoes[0].id) > Number(ultimaNotificacaoId)
        ) {
            if (audioPermitido) {
                try {
                    somMYA.currentTime = 0;
                    await somMYA.play();
                } catch (erro) {
                    console.error("Erro ao reproduzir som da MYA:", erro);
                }
            }

            mostrarNotificacaoNavegador(notificacoes[0]);
        }

        if (notificacoes.length > 0) {
            ultimaNotificacaoId = notificacoes[0].id;
        }

        const lista = document.getElementById("notificationList");
        if (!lista) {
            return;
        }

        if (!notificacoes.length) {
            lista.innerHTML = '<div class="notification-empty">Nenhuma notificação.</div>';
            return;
        }

        lista.innerHTML = notificacoes.map(notificacao => {
            const id = escaparHTML(notificacao.id);
            const titulo = escaparHTML(notificacao.titulo || "YOFI");
            const mensagem = escaparHTML(notificacao.mensagem || "");
            const data = escaparHTML(notificacao.data || "");

            return `
                <div class="notification-item" data-id="${id}">
                    <strong>${titulo}</strong>
                    <p>${mensagem}</p>
                    <small>${data}</small>
                    <button type="button" class="btn-ler-notificacao" data-id="${id}">
                        Marcar como lida
                    </button>
                </div>
            `;
        }).join("");

    } catch (erro) {
        console.error("Erro ao carregar notificações:", erro);
    }
}

async function deletarNotificacao(notificacaoId) {
    if (!notificacaoId) {
        return;
    }

    try {
        const { resposta, dados } = await apiDelete(
            `/notificacoes/${encodeURIComponent(notificacaoId)}`
        );

        if (!resposta.ok) {
            console.error("Erro ao remover notificação:", resposta.status, dados);
            return;
        }

        await Promise.all([
            carregarNotificacoes(),
            carregarContadorNotificacoes()
        ]);
    } catch (erro) {
        console.error("Erro ao remover notificação:", erro);
    }
}

// ============================================================
// ELEMENTOS E EVENTOS GLOBAIS
// ============================================================

function inicializarShell() {
    controladorShell = new AbortController();
    const signal = controladorShell.signal;

    const sidebar = document.getElementById("sidebar");
    const app = document.getElementById("app");
    const menuBtn = document.getElementById("menuBtn");
    const notificationBtn = document.getElementById("notificationBtn");
    const notificationPanel = document.getElementById("notificationPanel");
    const notificationList = document.getElementById("notificationList");
    const alterarModo = document.getElementById("alterarModo");

    atualizarPerfilSidebar();
    aplicarModoSalvo();

    menuBtn?.addEventListener("click", () => {
        if (!sidebar) {
            return;
        }

        if (window.innerWidth <= 800) {
            // No mobile, o CSS mostra a sidebar com a classe .open.
            const aberto = sidebar.classList.toggle("open");
            sidebar.classList.toggle("closed", !aberto);
            app?.classList.toggle("sidebar-closed", !aberto);
            menuBtn.setAttribute("aria-expanded", String(aberto));
            return;
        }

        // Em telas maiores, .closed recolhe a sidebar lateral.
        const fechado = sidebar.classList.toggle("closed");
        app?.classList.toggle("sidebar-closed", fechado);
        menuBtn.setAttribute("aria-expanded", String(!fechado));
    }, { signal });

    alterarModo?.addEventListener("click", alternarModo, { signal });

    // Mutations financeiras invalidam também os dados mantidos em state.js.
    window.addEventListener("yofi:api-mutacao", evento => {
        const endpoint = String(evento.detail?.endpoint || "");

        // Atualizações de notificações não alteram os dados financeiros do Dashboard.
        if (endpoint.startsWith("/notificacoes")) {
            return;
        }

        estado.dados.dashboard = {};
        estado.dados.transacoes = null;
        estado.dados.transacoesReservadas = null;
        estado.dados.custosRecorrentes = null;
    }, { signal });

    // Permite que o áudio seja desbloqueado no primeiro gesto do usuário.
    document.addEventListener("click", ativarAudio, {
        once: true,
        signal
    });

    // Fecha a sidebar móvel após selecionar uma rota SPA.
    sidebar?.addEventListener("click", evento => {
        const link = evento.target.closest?.("a[data-route]");
        if (!link || window.innerWidth > 800) {
            return;
        }

        sidebar.classList.remove("open");
        sidebar.classList.add("closed");
        app?.classList.add("sidebar-closed");
        menuBtn?.setAttribute("aria-expanded", "false");
    }, { signal });

    notificationBtn?.addEventListener("click", async () => {
        await ativarAudio();
        await solicitarPermissaoNotificacao();

        const estavaFechado = notificationPanel?.classList.contains("hidden");
        notificationPanel?.classList.toggle("hidden");

        notificationBtn.setAttribute(
            "aria-expanded",
            String(Boolean(estavaFechado))
        );

        if (estavaFechado) {
            await carregarNotificacoes();
        }
    }, { signal });

    notificationList?.addEventListener("click", evento => {
        const botao = evento.target.closest?.(".btn-ler-notificacao");
        if (!botao) {
            return;
        }

        void deletarNotificacao(botao.dataset.id);
    }, { signal });

    void carregarContadorNotificacoes();

    intervaloNotificacoes = window.setInterval(
        carregarContadorNotificacoes,
        INTERVALO_NOTIFICACOES
    );

    window.addEventListener("yofi:routechange", evento => {
        const titulos = {
            "/dashboard": "RESUMO FINANCEIRO"
        };

        const titulo = document.getElementById("page-title");
        const rota = evento.detail?.path;

        if (titulo && titulos[rota]) {
            titulo.textContent = titulos[rota];
            document.title = `YOFI | ${titulos[rota]}`;
        }
    }, { signal });
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

async function iniciarAplicacao() {
    console.log("Iniciando YOFI...");

    const autenticado = await verificarSessaoInicial();
    if (!autenticado) {
        return;
    }

    inicializarShell();
    registrarRotas();

    startRouter({
        container: "#page-content",
        defaultRoute: "/dashboard"
    });

    console.log("YOFI iniciado.");
}

export function iniciarYOFI() {
    if (!inicializacao) {
        inicializacao = iniciarAplicacao();
    }

    return inicializacao;
}

iniciarYOFI();
