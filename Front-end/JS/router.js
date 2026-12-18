// ============================================================
// ROUTER DO YOFI
// ============================================================
//
// Navegação SPA com hash routing, compatível com GitHub Pages.
// Os links antigos continuam funcionando normalmente: o router
// só intercepta links que possuem o atributo data-route.
//
// Exemplo de registro (em app.js):
// registerRoute("/dashboard", () => import("./pages/dashboard.js"));
//
// Exemplo de link:
// <a href="#/dashboard" data-route="/dashboard">Resumo</a>
//
// Cada módulo de página deve exportar:
//   export async function mount({ container, path, query }) {}
//   export async function unmount({ container }) {} // opcional
//
// O router não faz chamadas à API. Cada página utiliza API.js.

const rotas = new Map();

let routerIniciado = false;
let rotaAtiva = null;
let carregamentoAtual = 0;
let filaTransicoes = Promise.resolve();

let seletorLinks = "a[data-route]";
let containerPadrao = ".main-content";

function normalizarRota(caminho) {
    if (typeof caminho !== "string" || !caminho.trim()) {
        throw new Error("A rota precisa ser uma string válida.");
    }

    let rota = caminho.trim();

    if (rota.startsWith("#")) {
        rota = rota.slice(1);
    }

    if (!rota.startsWith("/")) {
        rota = `/${rota}`;
    }

    if (rota.length > 1) {
        rota = rota.replace(/\/+$/, "");
    }

    return rota;
}

function obterRotaDaURL() {
    const hash = window.location.hash;

    // Ignora âncoras antigas que não representam rotas.
    if (!hash.startsWith("#/")) {
        return null;
    }

    try {
        return normalizarRota(decodeURIComponent(hash.slice(1)));
    } catch (erro) {
        console.error("Não foi possível interpretar a rota atual:", erro);
        return null;
    }
}

function obterContainer(seletor) {
    const elemento = document.querySelector(seletor || containerPadrao);

    if (!elemento) {
        throw new Error(
            `O container da rota não foi encontrado: ${seletor || containerPadrao}`
        );
    }

    return elemento;
}

// ============================================================
// REGISTRO DE ROTAS
// ============================================================

export function registerRoute(caminho, loader, opcoes = {}) {
    const rota = normalizarRota(caminho);

    if (typeof loader !== "function") {
        throw new TypeError(
            `O loader da rota "${rota}" precisa ser uma função dinâmica.`
        );
    }

    rotas.set(rota, {
        path: rota,
        loader,
        container: opcoes.container || containerPadrao,
        styles: Array.isArray(opcoes.styles) ? opcoes.styles : []
    });

    return () => {
        rotas.delete(rota);
    };
}

// ============================================================
// CSS SOB DEMANDA
// ============================================================

async function carregarEstilosDaRota(rota) {
    // Remove apenas os estilos específicos da rota anterior.
    document.querySelectorAll("link[data-router-style]").forEach(link => {
        link.remove();
    });

    const tarefas = rota.styles.map(href => {
        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = href;
        link.dataset.routerStyle = rota.path;

        const carregamento = new Promise(resolve => {
            link.onload = resolve;

            link.onerror = () => {
                console.error("Erro ao carregar CSS da rota:", href);
                resolve();
            };
        });

        document.head.appendChild(link);

        return carregamento;
    });

    await Promise.all(tarefas);
}

// ============================================================
// CICLO DE VIDA DAS PÁGINAS
// ============================================================

async function desmontarRotaAtiva() {
    if (!rotaAtiva) {
        return;
    }

    const atual = rotaAtiva;
    rotaAtiva = null;

    try {
        if (typeof atual.limpeza === "function") {
            await atual.limpeza();
        } else if (typeof atual.modulo.unmount === "function") {
            await atual.modulo.unmount({
                container: atual.container,
                path: atual.path
            });
        }
    } catch (erro) {
        console.error(`Erro ao desmontar a rota "${atual.path}":`, erro);
    } finally {
        // O container é compartilhado por todas as rotas.
        atual.container.replaceChildren();
    }
}

async function limparModuloRecemMontado(modulo, container, path, limpeza) {
    try {
        if (typeof limpeza === "function") {
            await limpeza();
        } else if (typeof modulo.unmount === "function") {
            await modulo.unmount({ container, path });
        }
    } catch (erro) {
        console.error(`Erro ao limpar montagem obsoleta da rota "${path}":`, erro);
    } finally {
        container.replaceChildren();
    }
}

async function executarCarregamentoRota(caminho, identificadorCarregamento) {
    if (identificadorCarregamento !== carregamentoAtual) {
        return false;
    }

    const rota = rotas.get(normalizarRota(caminho));

    if (!rota) {
        return false;
    }

    try {
        // Importação sob demanda: o módulo só é baixado quando a rota abre.
        const modulo = await rota.loader();

        if (identificadorCarregamento !== carregamentoAtual) {
            return false;
        }

        const container = obterContainer(rota.container);
        const montar = modulo.mount || modulo.default;

        if (typeof montar !== "function") {
            throw new Error(
                `O módulo da rota "${rota.path}" precisa exportar mount().`
            );
        }

        // Desmonta e limpa a página anterior antes de trocar o CSS.
        await desmontarRotaAtiva();

        if (identificadorCarregamento !== carregamentoAtual) {
            return false;
        }

        await carregarEstilosDaRota(rota);

        if (identificadorCarregamento !== carregamentoAtual) {
            return false;
        }

        container.replaceChildren();

        let limpeza = null;

        try {
            limpeza = await montar({
                container,
                path: rota.path,
                query: new URLSearchParams(window.location.search)
            });
        } catch (erroMontagem) {
            container.replaceChildren();
            throw erroMontagem;
        }

        // Uma navegação mais recente pode ter começado enquanto mount() aguardava.
        if (identificadorCarregamento !== carregamentoAtual) {
            await limparModuloRecemMontado(
                modulo,
                container,
                rota.path,
                typeof limpeza === "function" ? limpeza : null
            );

            return false;
        }

        rotaAtiva = {
            path: rota.path,
            modulo,
            container,
            limpeza: typeof limpeza === "function" ? limpeza : null
        };

        atualizarLinkAtivo(rota.path);

        window.dispatchEvent(
            new CustomEvent("yofi:routechange", {
                detail: { path: rota.path }
            })
        );

        return true;

    } catch (erro) {
        console.error(`Erro ao carregar a rota "${rota.path}":`, erro);
        return false;
    }
}


// Serializa as transições para que uma página assíncrona não termine
// de montar depois de uma rota mais recente e sobrescreva seu conteúdo.
function carregarRota(caminho) {
    const identificadorCarregamento = ++carregamentoAtual;

    const transicao = filaTransicoes.then(() =>
        executarCarregamentoRota(caminho, identificadorCarregamento)
    );

    filaTransicoes = transicao.catch(erro => {
        console.error("Erro inesperado durante a transição de rota:", erro);
    });

    return transicao;
}

// ============================================================
// NAVEGAÇÃO
// ============================================================

export async function navigateTo(caminho, opcoes = {}) {
    const rota = normalizarRota(caminho);

    if (!rotas.has(rota)) {
        console.warn(`Rota não registrada: ${rota}`);
        return false;
    }

    const hash = `#${rota}`;

    if (window.location.hash === hash) {
        return carregarRota(rota);
    }

    if (opcoes.replace) {
        window.history.replaceState(
            { yofiRoute: rota },
            "",
            hash
        );

        return carregarRota(rota);
    }

    window.location.hash = rota;
    return true;
}

function atualizarLinkAtivo(rotaAtual) {
    document.querySelectorAll(seletorLinks).forEach(link => {
        const rotaLink = link.dataset.route;

        link.classList.toggle(
            "active",
            Boolean(rotaLink) &&
            normalizarRota(rotaLink) === rotaAtual
        );
    });
}

// ============================================================
// EVENTOS DO NAVEGADOR
// ============================================================

function tratarCliqueNavegacao(evento) {
    if (
        evento.defaultPrevented ||
        evento.button !== 0 ||
        evento.metaKey ||
        evento.ctrlKey ||
        evento.shiftKey ||
        evento.altKey
    ) {
        return;
    }

    const link = evento.target.closest?.(seletorLinks);

    if (!link) {
        return;
    }

    if (
        link.target ||
        link.hasAttribute("download") ||
        link.getAttribute("aria-disabled") === "true"
    ) {
        return;
    }

    const rota = link.dataset.route;

    // Links sem rota registrada continuam usando a navegação antiga.
    if (!rota || !rotas.has(normalizarRota(rota))) {
        return;
    }

    evento.preventDefault();
    navigateTo(rota);
}

function tratarMudancaHash() {
    const rota = obterRotaDaURL();

    if (rota && rotas.has(rota)) {
        carregarRota(rota);
    }
}

// ============================================================
// INICIALIZAÇÃO E ENCERRAMENTO
// ============================================================

export function startRouter(opcoes = {}) {
    if (routerIniciado) {
        return;
    }

    seletorLinks = opcoes.linkSelector || "a[data-route]";
    containerPadrao = opcoes.container || ".main-content";
    routerIniciado = true;

    document.addEventListener("click", tratarCliqueNavegacao);
    window.addEventListener("hashchange", tratarMudancaHash);

    const rotaInicial = obterRotaDaURL();

    if (rotaInicial && rotas.has(rotaInicial)) {
        carregarRota(rotaInicial);
    } else if (opcoes.defaultRoute && rotas.has(normalizarRota(opcoes.defaultRoute))) {
        navigateTo(opcoes.defaultRoute, { replace: true });
    }
}

export async function stopRouter() {
    if (!routerIniciado) {
        return;
    }

    routerIniciado = false;
    carregamentoAtual++;

    document.removeEventListener("click", tratarCliqueNavegacao);
    window.removeEventListener("hashchange", tratarMudancaHash);

    // Aguarda qualquer montagem obsoleta terminar e executar sua limpeza.
    await filaTransicoes;

    await desmontarRotaAtiva();

    document.querySelectorAll("link[data-router-style]").forEach(link => {
        link.remove();
    });
}

export function getCurrentRoute() {
    return rotaAtiva?.path || obterRotaDaURL();
}
