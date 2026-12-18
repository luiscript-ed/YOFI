// ============================================================
// CONFIGURAÇÃO
// ============================================================

export const API_URL = "https://yofi-api.onrender.com";
export const AUTH_URL = "https://luiscript-ed.github.io/YOFI/Front-end/autentification/autentification";

// Cache em memória da sessão.
// Por padrão, GETs NÃO são armazenados: cada chamada continua atualizando os dados.
// Para habilitar cache em uma consulta, informe { cacheTTL: milissegundos }.
const cacheGET = new Map();
const requisicoesGETEmAndamento = new Map();

// ============================================================
// AUXILIARES
// ============================================================

export function formatarMoeda(valor) {
    return `R$ ${(Number(valor) || 0).toFixed(2)}`;
}

export async function obterJSON(resposta) {
    const texto = await resposta.text();

    if (!texto) {
        return null;
    }

    try {
        return JSON.parse(texto);
    } catch {
        return texto;
    }
}

export function escaparHTML(valor) {
    if (valor === null || valor === undefined) {
        return "";
    }

    return String(valor)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

// Compatibilidade com arquivos antigos que eventualmente usem o nome em PascalCase.
export { escaparHTML as EscaparHTML };

// ============================================================
// CACHE
// ============================================================

export function limparCacheAPI(endpointPrefix = null) {
    if (!endpointPrefix) {
        cacheGET.clear();
        return;
    }

    for (const [chave, item] of cacheGET.entries()) {
        if (item.endpoint.startsWith(endpointPrefix)) {
            cacheGET.delete(chave);
        }
    }
}

// ============================================================
// REQUISIÇÕES
// ============================================================

export async function apiRequest(endpoint, opcoes = {}) {
    const {
        method = "GET",
        body,
        headers = {},
        cacheTTL = 0,
        forceRefresh = false
    } = opcoes;

    const metodo = method.toUpperCase();
    const chaveCache = `${metodo}:${endpoint}`;

    if (metodo === "GET" && !forceRefresh && cacheTTL > 0) {
        const item = cacheGET.get(chaveCache);

        if (item && item.expiraEm > Date.now()) {
            return {
                resposta: { ...item.resposta, fromCache: true },
                dados: item.dados,
                fromCache: true
            };
        }

        if (item) {
            cacheGET.delete(chaveCache);
        }
    }

    // Evita duas chamadas GET simultâneas idênticas.
    if (metodo === "GET" && requisicoesGETEmAndamento.has(chaveCache)) {
        return requisicoesGETEmAndamento.get(chaveCache);
    }

    const executarRequisicao = async () => {
        const cabecalhos = {
            "Accept": "application/json",
            ...headers
        };

        let corpo = body;

        if (
            corpo !== undefined &&
            corpo !== null &&
            typeof corpo === "object" &&
            !(typeof FormData !== "undefined" && corpo instanceof FormData) &&
            !(corpo instanceof Blob)
        ) {
            corpo = JSON.stringify(corpo);
            cabecalhos["Content-Type"] ??= "application/json";
        }

        const respostaHTTP = await fetch(`${API_URL}${endpoint}`, {
            method: metodo,
            credentials: "include",
            headers: cabecalhos,
            ...(corpo !== undefined ? { body: corpo } : {})
        });

        const dados = await obterJSON(respostaHTTP);

        const resposta = {
            ok: respostaHTTP.ok,
            status: respostaHTTP.status,
            statusText: respostaHTTP.statusText
        };

        if (metodo === "GET" && respostaHTTP.ok && cacheTTL > 0) {
            cacheGET.set(chaveCache, {
                endpoint,
                resposta,
                dados,
                expiraEm: Date.now() + cacheTTL
            });
        }

        // Qualquer mutação bem-sucedida invalida os GETs armazenados.
        if (metodo !== "GET" && respostaHTTP.ok) {
            limparCacheAPI();

            // A aplicação também mantém dados compartilhados em state.js.
            // Notifica o shell para invalidar esse estado após alterações.
            if (typeof window !== "undefined") {
                window.dispatchEvent(
                    new CustomEvent("yofi:api-mutacao", {
                        detail: {
                            method: metodo,
                            endpoint
                        }
                    })
                );
            }
        }

        return { resposta, dados, fromCache: false };
    };

    if (metodo !== "GET") {
        return executarRequisicao();
    }

    const requisicao = executarRequisicao();
    requisicoesGETEmAndamento.set(chaveCache, requisicao);

    try {
        return await requisicao;
    } finally {
        requisicoesGETEmAndamento.delete(chaveCache);
    }
}

export async function apiGet(endpoint, opcoes = {}) {
    return apiRequest(endpoint, {
        ...opcoes,
        method: "GET"
    });
}

export async function apiDelete(endpoint, opcoes = {}) {
    return apiRequest(endpoint, {
        ...opcoes,
        method: "DELETE"
    });
}

export async function apiPost(endpoint, body, opcoes = {}) {
    return apiRequest(endpoint, {
        ...opcoes,
        method: "POST",
        body
    });
}

export async function apiPut(endpoint, body, opcoes = {}) {
    return apiRequest(endpoint, {
        ...opcoes,
        method: "PUT",
        body
    });
}

export async function apiPatch(endpoint, body, opcoes = {}) {
    return apiRequest(endpoint, {
        ...opcoes,
        method: "PATCH",
        body
    });
}

// ============================================================
// DASHBOARD
// ============================================================

export async function carregarDashboard(mesSelecionado, anoSelecionado, opcoes = {}) {
    try {
        const { resposta, dados } = await apiGet(
            `/dashboard?mes=${mesSelecionado + 1}&ano=${anoSelecionado}`,
            opcoes
        );

        if (!resposta.ok) {
            console.error(
                "Erro no dashboard:",
                resposta.status,
                dados
            );

            return null;
        }

        return dados;

    } catch (erro) {
        console.error("Erro ao carregar dashboard:", erro);
        return null;
    }
}

// ============================================================
// TRANSAÇÕES
// ============================================================

async function carregarLista(endpoint, nomesAlternativos, mensagemErro, opcoes = {}) {
    try {
        const { resposta, dados } = await apiGet(endpoint, opcoes);

        if (!resposta.ok) {
            console.error(mensagemErro, resposta.status, dados);
            return [];
        }

        if (Array.isArray(dados)) {
            return dados;
        }

        for (const nome of nomesAlternativos) {
            if (Array.isArray(dados?.[nome])) {
                return dados[nome];
            }
        }

        return [];

    } catch (erro) {
        console.error(mensagemErro, erro);
        return [];
    }
}

export function carregarTransacoes(opcoes = {}) {
    return carregarLista(
        "/transacoes",
        ["transacoes"],
        "Erro ao carregar transações:",
        opcoes
    );
}

export function carregarTransacoesReservadas(opcoes = {}) {
    return carregarLista(
        "/transacoes-reservadas",
        ["transacoes", "transacoes_reservadas"],
        "Erro ao carregar transações reservadas:",
        opcoes
    );
}

// Alias temporário para compatibilidade com a grafia usada no calend.js atual.
export { carregarTransacoesReservadas as carregarTransacoesReservados };

export function carregarCustosRecorrentes(opcoes = {}) {
    return carregarLista(
        "/custos-recorrentes",
        ["custos", "custos_recorrentes"],
        "Erro ao carregar custos:",
        opcoes
    );
}
