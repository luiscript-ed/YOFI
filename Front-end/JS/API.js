// ============================================================
// CONFIGURAÇÃO
// ============================================================

const API_URL = "https://yofi-api.onrender.com";
const AUTH_URL = "https://luiscript-ed.github.io/YOFI/Front-end/autentification/autentification";

// ===========================================================
// INICIALIZAÇÃO ?
// ===========================================================


// ===========================================================
// AUXILIARES 
// ============================================================

export function formatarMoeda(valor) {
    return (Number(valor) || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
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

// ============================================================
// API
// ============================================================

export async function apiGet(endpoint) {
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

export async function apiDelete(endpoint) {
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

async function apiEnviar(
    endpoint,
    metodo,
    dadosEnviados,
    redirecionarSessaoExpirada = false
 ) {
    const resposta = await fetch(
        `${API_URL}${endpoint}`,
        {
            method: metodo,
            credentials: "include",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosEnviados)
        }
    );

    const dados = await obterJSON(resposta);

    if (resposta.status === 401 && redirecionarSessaoExpirada) {
        window.location.href = AUTH_URL;

        const erro = new Error("Sua sessão expirou. Faça login novamente.");
        erro.status = 401;
        throw erro;
    }

    if (!resposta.ok) {
        throw new Error(
            dados?.detail ||
            dados?.mensagem ||
            "Não foi possível concluir a operação."
        );
    }

    return dados;
}

// ============================================================
// DASHBOARD
// ============================================================

export async function carregarDashboard(mesSelecionado, anoSelecionado) {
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

            return false;
        }

        return dados;

    } catch (erro) {
        console.error(
            "Erro ao carregar dashboard:",
            erro
        );

        return false;
    }
}

// ============================================================
// MYA
// ============================================================

function normalizarDadosFinanceirosMYA(dados) {
    const resumo = dados?.resumo || {};
    const economia = dados?.economia || {};

    return {
        resumo: {
            saldo: Number(resumo.saldo) || 0,
            ganhos: Number(resumo.ganhos) || 0,
            gastos: Number(resumo.gastos) || 0
        },
        economia: {
            receitas: Number(economia.receitas) || 0,
            despesas: Number(economia.despesas) || 0,
            valorEconomizado: Math.max(
                0,
                Number(economia.valor_economizado) || 0
            ),
            taxa: Math.max(
                0,
                Math.min(100, Number(economia.taxa) || 0)
            )
        },
        ultimasTransacoes: Array.isArray(dados?.ultimas_transacoes)
            ? dados.ultimas_transacoes
            : [],
        categorias: Array.isArray(dados?.categorias)
            ? dados.categorias
            : [],
        evolucao: Array.isArray(dados?.evolucao)
            ? dados.evolucao
            : [],
        contas: Array.isArray(dados?.contas)
            ? dados.contas
            : [],
        cartoes: Array.isArray(dados?.cartoes)
            ? dados.cartoes
            : []
    };
}

export async function carregarContextoFinanceiroMYA() {
    const agora = new Date();
    const anoAtual = agora.getFullYear();
    const mesAtual = agora.getMonth();

    const mesAnterior = (mesAtual + 11) % 12;
    const anoAnterior = mesAtual === 0
        ? anoAtual - 1
        : anoAtual;

    const [dadosMesAnterior, dadosMesAtual] = await Promise.all([
        carregarDashboard(mesAnterior, anoAnterior),
        carregarDashboard(mesAtual, anoAtual)
    ]);

    return {
        mes_anterior: normalizarDadosFinanceirosMYA(dadosMesAnterior),
        mes_atual: normalizarDadosFinanceirosMYA(dadosMesAtual)
    };
}

export async function enviarMensagemMYA(formData, signal) {
    const resposta = await fetch(
        API_URL + "/mya",
        {
            method: "POST",
            credentials: "include",
            signal,
            body: formData
        }
    );

    if (resposta.status === 401) {
        window.setTimeout(() => {
            window.location.href = AUTH_URL;
        }, 1200);

        const erro = new Error(
            "Sua sessão expirou. Faça login novamente."
        );
        erro.status = 401;
        throw erro;
    }

    if (resposta.status === 429) {
        const erro = new Error(
            "A MYA está sobrecarregada. Tente novamente mais tarde."
        );
        erro.status = 429;
        throw erro;
    }

    let dados;

    try {
        dados = await obterJSON(resposta);
    } catch {
        throw new Error(
            "O servidor retornou uma resposta inválida."
        );
    }

    if (!resposta.ok) {
        const erro = new Error(
            dados?.detail ||
            ("Erro " + resposta.status + " ao conversar com a MYA.")
        );
        erro.status = resposta.status;
        throw erro;
    }

    if (!dados || typeof dados.resposta !== "string") {
        throw new Error(
            "A MYA não retornou uma resposta válida."
        );
    }

    return dados;
}

// ============================================================
// OBJETIVOS
// ============================================================

export async function buscarObjetivos() {
    const { resposta, dados } = await apiGet("/objetivos");

    if (resposta.status === 401) {
        window.location.href = AUTH_URL;
        throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    if (!resposta.ok) {
        throw new Error(
            dados?.detail ||
            "Não foi possível carregar os objetivos."
        );
    }

    if (!Array.isArray(dados)) {
        throw new Error("A API retornou uma lista de objetivos inválida.");
    }

    return dados;
}

export async function salvarObjetivo(id, dadosObjetivo) {
    const endpoint = id
        ? `/objetivos/${id}`
        : "/objetivos";

    return apiEnviar(
        endpoint,
        id ? "PUT" : "POST",
        dadosObjetivo
    );
}

export async function excluirObjetivo(id) {
    const { resposta, dados } = await apiDelete(`/objetivos/${id}`);

    if (!resposta.ok) {
        throw new Error(
            dados?.detail ||
            "Não foi possível excluir o objetivo."
        );
    }

    return dados;
}


// ============================================================
// ORÇAMENTOS
// ============================================================

export async function buscarOrcamentos() {
    const { resposta, dados } = await apiGet("/orcamentos");

    if (resposta.status === 401) {
        window.location.href = AUTH_URL;
        throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    if (!resposta.ok) {
        throw new Error(
            dados?.detail ||
            "Não foi possível carregar os orçamentos."
        );
    }

    if (!Array.isArray(dados)) {
        throw new Error("A API retornou uma lista de orçamentos inválida.");
    }

    return dados;
}

export async function salvarOrcamento(id, dadosOrcamento) {
    const endpoint = id
        ? `/orcamentos/${id}`
        : "/orcamentos";

    return apiEnviar(
        endpoint,
        id ? "PUT" : "POST",
        dadosOrcamento
    );
}

export async function excluirOrcamento(id) {
    const { resposta, dados } = await apiDelete(`/orcamentos/${id}`);

    if (!resposta.ok) {
        throw new Error(
            dados?.detail ||
            "Não foi possível excluir o orçamento."
        );
    }

    return dados;
}


// ============================================================
// INTEGRAÇÕES: IMPORTAÇÃO E EXPORTAÇÃO
// ============================================================

function validarRespostaIntegracoes(resposta, dados, mensagem) {
    if (resposta.status === 401) {
        window.location.href = AUTH_URL;
        throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    if (!resposta.ok) {
        throw new Error(
            dados?.detail ||
            dados?.mensagem ||
            mensagem
        );
    }

    return dados;
}

function extrairListaIntegracoes(dados, chave) {
    if (Array.isArray(dados)) {
        return dados;
    }

    if (Array.isArray(dados?.[chave])) {
        return dados[chave];
    }

    if (Array.isArray(dados?.data)) {
        return dados.data;
    }

    throw new Error(
        `A API retornou uma lista inválida para ${chave}.`
    );
}

export async function buscarDadosIntegracoes(chavesSelecionadas = []) {
    const endpoints = {
        transacoes: "/transacoes",
        contas: "/contas",
        cartoes: "/cartoes",
        objetivos: "/objetivos",
        orcamentos: "/orcamentos"
    };

    if (!Array.isArray(chavesSelecionadas)) {
        throw new Error("Informe uma lista válida de dados para exportação.");
    }

    const chaves = [...new Set(chavesSelecionadas)];
    const invalida = chaves.find(
        chave => !Object.prototype.hasOwnProperty.call(endpoints, chave)
    );

    if (invalida) {
        throw new Error("Tipo de dado inválido para exportação: " + invalida);
    }

    if (!chaves.length) return {};

    const resultados = await Promise.all(
        chaves.map(async chave => {
            const { resposta, dados } = await apiGet(endpoints[chave]);

            validarRespostaIntegracoes(
                resposta,
                dados,
                "Não foi possível carregar " + chave + " para a exportação."
            );

            return [chave, extrairListaIntegracoes(dados, chave)];
        })
    );

    return Object.fromEntries(resultados);
}

export async function buscarDestinosImportacao() {
    const [respostaContas, respostaCartoes] = await Promise.all([
        apiGet("/contas"),
        apiGet("/cartoes")
    ]);

    const contas = validarRespostaIntegracoes(
        respostaContas.resposta,
        respostaContas.dados,
        "Não foi possível carregar as contas para a importação."
    );

    const cartoes = validarRespostaIntegracoes(
        respostaCartoes.resposta,
        respostaCartoes.dados,
        "Não foi possível carregar os cartões para a importação."
    );

    return {
        contas: extrairListaIntegracoes(contas, "contas"),
        cartoes: extrairListaIntegracoes(cartoes, "cartoes")
    };
}

export async function importarTransacaoIntegracao(dadosTransacao) {
    return apiEnviar(
        "/transacoes",
        "POST",
        dadosTransacao,
        true
    );
}

export async function registrarHistoricoImportacao(dadosImportacao) {
    return apiEnviar(
        "/historico/importacoes",
        "POST",
        dadosImportacao,
        true
    );
}

export async function registrarHistoricoExportacao(dadosExportacao) {
    return apiEnviar(
        "/historico/exportacoes",
        "POST",
        dadosExportacao,
        true
    );
}

export async function buscarHistoricoIntegracoes() {
    const [respostaImportacoes, respostaExportacoes] = await Promise.all([
        apiGet("/historico/importacoes"),
        apiGet("/historico/exportacoes")
    ]);

    const importacoes = validarRespostaIntegracoes(
        respostaImportacoes.resposta,
        respostaImportacoes.dados,
        "Não foi possível carregar o histórico de importações."
    );

    const exportacoes = validarRespostaIntegracoes(
        respostaExportacoes.resposta,
        respostaExportacoes.dados,
        "Não foi possível carregar o histórico de exportações."
    );

    return {
        importacoes: extrairListaIntegracoes(importacoes, "importacoes"),
        exportacoes: extrairListaIntegracoes(exportacoes, "exportacoes")
    };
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
            await atualizarVariavel("transacoes")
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

export let transacoesAPI = [];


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

export let transacoesReservadasAPI = [];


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

export let custosRecorrentesAPI = [];

export async function inicializarDadosAPI() {
    [
        transacoesAPI,
        transacoesReservadasAPI,
        custosRecorrentesAPI,
        cartoesAPI,
        contasAPI
    ] = await Promise.all([
        carregarTransacoes(),
        carregarTransacoesReservadas(),
        carregarCustosRecorrentes(),
        buscarCartoes(),
        buscarContas()
    ]);
}

async function atualizarVariavel(Var) {
    if ("cartao" === Var) {
        cartoesAPI = buscarCartoes()
    } 
    if ("conta" === Var) {
        contasAPI = buscarContas()
    }
    if ("transacao" === Var) {
        contasAPI = buscarContas();
        cartoesAPI = buscarCartoes();

        transacoesReservadasAPI = carregarTransacoesReservadas();
        custosRecorrentesAPI = carregarCustosRecorrentes();
        transacoesAPI = carregarTransacoes();
    }
}

// ============================================================
//  CARTÕES
// ============================================================

export async function buscarCartoes() {

    try {

        const resposta =
            await fetch(
                `${API_URL}/cartoes`,
                {
                    method: "GET",
                    credentials:
                        "include"
                }
            );

        if (!resposta.ok) {

            if (
                resposta.status === 401
            ) {

                window.location.href =
                    "https://luiscript-ed.github.io/YOFI/Front-end/autentification/autentification";

                return;

            }

            throw new Error(
                "Não foi possível carregar os cartões."
            );

        }

        const cartoes = await resposta.json();

            return cartoes;

    } catch (erro) {

        console.error(
            "Erro ao carregar cartões:",
            erro
        );

            return false;

    }

}

export let cartoesAPI = [];

export async function cadastrarCartoes(id, dadosCartao) {
     try {

            const resposta =
                await fetch(

                    id
                        ? `${API_URL}/cartoes/${id}`
                        : `${API_URL}/cartoes`,

                    {

                        method:
                            id
                                ? "PUT"
                                : "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        credentials:
                            "include",

                        body:
                            JSON.stringify(
                                dadosCartao
                            )

                    }

                );


            const resultado =
                await resposta.json();


            if (!resposta.ok) {
                
                throw new Error(
                    resultado.detail ||
                    "Não foi possível salvar o cartão."
                );

            }

            await atualizarVariavel("cartao")
            return true;

        } catch (erro) {

            return false;

        }
}

export async function alternarAtivo(id, dadosCartao) {
        try {

        const resposta =
            await fetch(
                `${API_URL}/cartoes/${id}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    credentials:
                        "include",

                    body: JSON.stringify(
                        dadosCartao)
                            

                }
            );


        const resultado =
            await resposta.json();


        if (!resposta.ok) {

            throw new Error(
                resultado.detail ||
                "Não foi possível alterar o cartão."
            );

        }
        await atualizarVariavel("cartao")
        return true;

    } catch (erro) {

        return false;

    }
}

export async function excluirCartao(id) {
        try {

        const resposta =
            await fetch(
                `${API_URL}/cartoes/${id}`,
                {
                    method: "DELETE",
                    credentials:
                        "include"
                }
            );


        const resultado =
            await resposta.json();


        if (!resposta.ok) {

            throw new Error(
                resultado.detail ||
                "Não foi possível excluir o cartão."
            );

        }

        await atualizarVariavel("cartao")
        return true;

    } catch (erro) {
        return false;

    }
}

export async function verFatura(id, mes, ano) {
    try {

            const resposta =
                await fetch(
                    `${API_URL}/cartoes/${id}/fatura?mes=${mes}&ano=${ano}`,
                    {
                        method: "GET",
                        credentials:
                            "include"
                    }
                );


            const resultado =
                await resposta.json();

                

            if (!resposta.ok) {

                throw new Error(
                    resultado.detail ||
                    "Não foi possível carregar a fatura."
                );

            }

            return resultado;

    } catch (erro) {

        return false;
    }
}

// ============================================================
//  CONTAS
// ============================================================

export async function buscarContas() {
    try {

        const resposta =
            await fetch(
                `${API_URL}/contas`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

        if (!resposta.ok) {

            if (resposta.status === 401) {

                window.location.href =
                    "https://luiscript-ed.github.io/YOFI/Front-end/autentification/autentification";

                return;

            }

            throw new Error(
                "Não foi possível carregar as contas."
            );

        }

        const contas = await resposta.json();

            return contas;

        } catch (erro) {

        return false;
    }
}

export let contasAPI = [];

export async function cadastrarConta(id, dadosConta) {
        try {

            const resposta =
                await fetch(

                    id
                        ? `${API_URL}/contas/${id}`
                        : `${API_URL}/contas`,

                    {

                        method:
                            id
                                ? "PUT"
                                : "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        credentials:
                            "include",

                        body:
                            JSON.stringify(
                                dadosConta
                            )

                    }

                );


            const resultado =
                await resposta.json();


            if (!resposta.ok) {

                throw new Error(
                    resultado.detail ||
                    "Não foi possível salvar a conta."
                );

            }

            await atualizarVariavel("conta")
            return true;

        } catch (erro) {

            return false
        }
}

export async function alternarAtivoConta(id, dadosConta){
     try {

        const resposta =
            await fetch(
                `${API_URL}/contas/${id}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    credentials: "include",

                    body: JSON.stringify(
                        dadosConta)     
                    
                }
            );


        const resultado =
            await resposta.json();


        if (!resposta.ok) {

            throw new Error(
                resultado.detail ||
                "Não foi possível alterar o status da conta."
            );

        }

        await atualizarVariavel("conta")
        return true;

    } catch (erro) {
        return false;

    }
}

export async function deletarConta(id) {
    try {

        const resposta =
            await fetch(
                `${API_URL}/contas/${id}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

        const resultado =
            await resposta.json();

        if (!resposta.ok) {

            throw new Error(
                resultado.detail ||
                "Não foi possível excluir a conta."
            );
        }

        await atualizarVariavel("conta")
        return true;

    } catch (erro) {

        return false;

    } 
}

// ============================================================
//  TRANSAÇÕES
// ============================================================

export function hojeISO() {
    const agora = new Date();

    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

export async function cadastrarTransacao(dados) {
    try {
        const resposta = await fetch(`${API_URL}/transacoes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(dados)
        });

        // Tenta extrair o JSON mesmo se houver erro na resposta da API
        const resultado = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(resultado.detail || 'Erro ao cadastrar a transação.');
        }

        await carregarTransacoes();
        await atualizarVariavel("transacao");

        return resultado;
    } catch (erro) {
        console.error('Falha na requisição:', erro.message);
        throw erro; // Repassa o erro para ser tratado na interface (ex: toast/alerta)
    }
}

export async function cadastrarCustosRecorrentes(dados) {
    
    const resposta = await fetch(
        `${API_URL}/custos-recorrentes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 
                "include",
            body: 
            JSON.stringify(dados)
  });

  let resultado = {};

  try {
    resultado = await resposta.json();
  } catch {
    resultado = {};
  }

  if (!resposta.ok) {
    throw new Error(
      resultado.detail || "Erro ao cadastrar o custo recorrente."
    );
  }

  await atualizarVariavel("transacao")
  return resultado;
}

export async function cadastrarTransacaoReservada(dados) {
    
    const resposta = await fetch(
        `${API_URL}/transacoes-reservadas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 
                "include",
            body: 
            JSON.stringify(dados)
  });

  let resultado = {};

  try {
    resultado = await resposta.json();
  } catch {
    resultado = {};
  }

  if (!resposta.ok) {
    throw new Error(
      resultado.detail || "Erro ao reservar a transação"
    );
  }

    await atualizarVariavel("transacao")
  return resultado;
}

export async function movimentarDinheiro(dados) {
    
    const resposta = await fetch(
        `${API_URL}/movimentacoes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 
                "include",
            body: 
            JSON.stringify(dados)
  });

  let resultado = {};

  try {
    resultado = await resposta.json();
  } catch {
    resultado = {};
  }

  if (!resposta.ok) {
    throw new Error(
      resultado.detail || "Erro ao movimentar dinheiro"
    );
  }
  await atualizarVariavel("transacao")
  return resultado;
}