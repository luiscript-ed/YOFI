// ============================================================
// CONFIGURAÇÃO
// ============================================================

const API_URL = "https://yofi-api.onrender.com";
const AUTH_URL = "https://luiscript-ed.github.io/YOFI/Front-end/autentification/autentification";

// ===========================================================
// AUXILIARES 
// ============================================================

function formatarMoeda(valor) {
    return `R$ ${(Number(valor) || 0).toFixed(2)}`;
}


async function obterJSON(resposta) {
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


function escaparHTML(valor) {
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

// ============================================================
// API
// ============================================================

async function apiGet(endpoint) {
    const resposta = await fetch(
        `${API_URL}${endpoint}`,
        {
            method: "GET",
            credentials: "include",
            headers: {
                "Accept": "application/json"
            }
        }
    );

    const dados = await obterJSON(resposta);

    return {
        resposta,
        dados
    };
}

async function apiDelete(endpoint) {
    const resposta = await fetch(
        `${API_URL}${endpoint}`,
        {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Accept": "application/json"
            }
        }
    );

    const dados = await obterJSON(resposta);

    return {
        resposta,
        dados
    };
}

// ============================================================
// DASHBOARD
// ============================================================

async function carregarDashboard(mesSelecionado, anoSelecionado) {
    try {
        const { resposta, dados } =
            await apiGet(
                `/dashboard?mes=${mesSelecionado + 1}&ano=${anoSelecionado}`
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
        console.error(
            "Erro ao carregar dashboard:",
            erro
        );

        return null;
    }
}

// ============================================================
//  TRANSAÇÕES
// ============================================================

async function carregarTransacoes() {

    try {

        const {
            resposta,
            dados
        } = await apiGet(
            `/transacoes`
        );


        if (!resposta.ok) {

            console.error(
                "Erro ao carregar transações:",
                resposta.status,
                dados
            );

            return [];
        }


        if (
            Array.isArray(dados)
        ) {
            return dados;
        }


        if (
            Array.isArray(
                dados?.transacoes
            )
        ) {
            return dados.transacoes;
        }


        return [];

    } catch (erro) {

        console.error(
            "Erro ao carregar transações:",
            erro
        );

        return [];
    }
}

export const transacoesAPI = await carregarTransacoes();


async function carregarTransacoesReservadas() {

    try {

        const {
            resposta,
            dados
        } = await apiGet(
            "/transacoes-reservadas"
        );


        if (!resposta.ok) {

            console.error(
                "Erro ao carregar transações reservadas:",
                resposta.status,
                dados
            );

            return [];
        }


        if (
            Array.isArray(dados)
        ) {
            return dados;
        }


        if (
            Array.isArray(
                dados?.transacoes
            )
        ) {
            return dados.transacoes;
        }


        if (
            Array.isArray(
                dados?.transacoes_reservadas
            )
        ) {
            return dados.transacoes_reservadas;
        }


        return [];

    } catch (erro) {

        console.error(
            "Erro ao carregar transações reservadas:",
            erro
        );

        return [];
    }
}

export const transacoesReservadasAPI = await carregarTransacoesReservadas();


async function carregarCustosRecorrentes() {

    try {

        const {
            resposta,
            dados
        } = await apiGet(
            "/custos-recorrentes"
        );


        if (!resposta.ok) {

            console.error(
                "Erro ao carregar custos:",
                resposta.status,
                dados
            );

            return [];
        }


        if (
            Array.isArray(dados)
        ) {
            return dados;
        }


        if (
            Array.isArray(
                dados?.custos
            )
        ) {
            return dados.custos;
        }


        if (
            Array.isArray(
                dados?.custos_recorrentes
            )
        ) {
            return dados.custos_recorrentes;
        }


        return [];

    } catch (erro) {

        console.error(
            "Erro ao carregar custos:",
            erro
        );

        return [];
    }
}

export const custosRecorrentesAPI = await carregarCustosRecorrentes();



