// ============================================================
// YOFI — MÓDULO DO DASHBOARD
// ============================================================
// Responsabilidades:
// - Renderizar o HTML da tela dentro de #page-content.
// - Consultar os dados por meio de API.js.
// - Reutilizar o estado e o cache de dados da aplicação.
// - Registrar e remover apenas eventos pertencentes ao Dashboard.
// - Destruir os gráficos ao desmontar a tela.
//
// A autenticação e a interface global são controladas por app.js.
// O calendário possui seu próprio módulo e não é inicializado aqui.

import {
    apiGet,
    carregarDashboard,
    escaparHTML,
    formatarMoeda
} from "../API.js";

import {
    estado,
    atualizarPeriodo
} from "../state.js";

const DASHBOARD_HTML = "\n  <div class=\"dashboard-period-row\">\n      <div class=\"month-selector\">\n          <button id=\"mesAnterior\" class=\"month-btn\" type=\"button\" aria-label=\"Mês anterior\">‹</button>\n          <div class=\"month-info\">\n              <span id=\"mesAtual\"></span>\n              <small id=\"anoAtual\"></small>\n          </div>\n          <button id=\"proximoMes\" class=\"month-btn\" type=\"button\" aria-label=\"Próximo mês\">›</button>\n      </div>\n  </div>\n  <p id=\"dashboardMessage\" class=\"dashboard-message\" role=\"status\" aria-live=\"polite\"></p>\n  <img alt=\"Carregando o Dashboard\" class=\"MYAload\" src=\"Imagens-Audios/loadings/myaLoad.gif\">\n\n\n\n        <!-- ================================================= -->\n        <!-- RESUMO DO MÊS -->\n        <!-- ================================================= -->\n\n        <section class=\"month-summary\">\n\n\n            <div class=\"summary-card\">\n\n                <span>\n                    Saldo Atual\n                </span>\n\n                <strong id=\"saldo\">\n                    R$ 0,00\n                </strong>\n\n            </div>\n\n\n            <div class=\"summary-card\">\n\n                <span>\n                    Receitas\n                </span>\n\n                <strong id=\"ganhos\">\n                    R$ 0,00\n                </strong>\n\n            </div>\n\n\n            <div class=\"summary-card\">\n\n                <span>\n                    Despesas\n                </span>\n\n                <strong id=\"gastos\">\n                    R$ 0,00\n                </strong>\n\n            </div>\n\n\n        </section>\n\n\n\n        <!-- ================================================= -->\n        <!-- CONTAS -->\n        <!-- ================================================= -->\n\n        <section\n            id=\"contas\"\n            class=\"dashboard-section accounts-section\"\n            >\n\n            <div class=\"section-header\">\n\n                <div>\n\n                    <h2>\n                        Contas\n                    </h2>\n\n                    <p>\n                        Acompanhe seus principais recursos financeiros.\n                    </p>\n\n                </div>\n\n            </div>\n\n\n            <div class=\"accounts-grid\">\n\n\n                <!-- INVESTIMENTOS -->\n                <div class=\"account-card\">\n\n                    <div class=\"account-icon\">\n\n                        <img\n                            src=\"Imagens-Audios/homepage/investi.png\"\n                            alt=\"Investimentos\"\n                        >\n\n                    </div>\n\n                    <div class=\"account-info\">\n\n                        <span>\n                            Investimentos\n                        </span>\n\n                        <strong id=\"investimentos\">\n                            R$ 0,00\n                        </strong>\n\n                    </div>\n\n                </div>\n\n\n                <!-- CARTEIRA -->\n                <div class=\"account-card\">\n\n                    <div class=\"account-icon\">\n\n                        <img\n                            src=\"Imagens-Audios/homepage/carteira.png\"\n                            alt=\"Carteira\"\n                        >\n\n                    </div>\n\n                    <div class=\"account-info\">\n\n                        <span>\n                            Minha carteira\n                        </span>\n\n                        <strong id=\"carteira\">\n                            R$ 0,00\n                        </strong>\n\n                    </div>\n\n                </div>\n\n\n                <!-- CONTA CORRENTE -->\n                <div class=\"account-card\">\n\n                    <div class=\"account-icon\">\n\n                        <img\n                            src=\"Imagens-Audios/homepage/corrente.png\"\n                            alt=\"Conta Corrente\"\n                        >\n\n                    </div>\n\n                    <div class=\"account-info\">\n\n                        <span>\n                            Minha conta corrente\n                        </span>\n\n                        <strong id=\"contaCorrente\">\n                            R$ 0,00\n                        </strong>\n\n                    </div>\n\n                </div>\n\n\n            </div>\n\n        </section>\n\n        <!-- ================================================= -->\n        <!-- CARTÕES -->\n        <!-- ================================================= -->\n\n    <section\n        id=\"cartoes\"\n        class=\"dashboard-section accounts-section\"\n        >\n\n        <div class=\"section-header\">\n\n            <div>\n\n                <h2>\n                Cartões\n                </h2>\n\n                <p>\n                    Acompanhe seus cartões de crédito.\n                </p>\n\n            </div>\n\n        </div>\n\n\n        <div\n            class=\"accounts-grid\"\n            id=\"lista-cartoes\"\n        >\n\n    </div>\n\n    </section>\n\n        <!-- ================================================= -->\n        <!-- ECONOMIA MENSAL -->\n        <!-- ================================================= -->\n\n        <section\n            class=\"dashboard-section economia-section\"\n            >\n\n            <div class=\"section-header\">\n\n                <div>\n\n                    <h2>\n                        Economia Mensal\n                    </h2>\n\n                    <p>\n                        Veja quanto da sua renda está sendo preservada.\n                    </p>\n\n                </div>\n\n            </div>\n\n\n            <div class=\"economia-card\">\n\n\n                <!-- RECEITAS CONSIDERADAS -->\n                <div class=\"economia-info\">\n\n                    <span>\n                        Receitas consideradas\n                    </span>\n\n                    <strong id=\"economiaReceitas\">\n                        R$ 0,00\n                    </strong>\n\n                </div>\n\n\n                <!-- DESPESAS CONSIDERADAS -->\n                <div class=\"economia-info\">\n\n                    <span>\n                        Despesas consideradas\n                    </span>\n\n                    <strong id=\"economiaDespesas\">\n                        R$ 0,00\n                    </strong>\n\n                </div>\n\n\n                <!-- PROGRESSO -->\n                <div class=\"economia-progress-area\">\n\n                    <div class=\"economia-progress-header\">\n\n                        <span>\n                            Taxa de economia\n                        </span>\n\n                        <strong id=\"taxaEconomia\">\n                            0%\n                        </strong>\n\n                    </div>\n\n\n                    <div\n                        class=\"economia-progress\"\n                        aria-label=\"Taxa de economia\"\n                    >\n\n                        <div\n                            id=\"economiaProgressBar\"\n                            class=\"economia-progress-fill\"\n                        >\n                        </div>\n\n                    </div>\n\n\n                    <div class=\"economia-saved\">\n\n                        <span>\n                            Valor economizado\n                        </span>\n\n                        <strong id=\"valorEconomizado\">\n                            R$ 0,00\n                        </strong>\n\n                    </div>\n\n                </div>\n\n            </div>\n\n        </section>\n\n\n\n        <!-- ================================================= -->\n        <!-- GRÁFICO DE DESPESAS POR CATEGORIA -->\n        <!-- ================================================= -->\n\n        <section\n            id=\"categorias\"\n            class=\"dashboard-section\"\n            >\n\n            <div class=\"chart-card\">\n\n                <div class=\"section-header\">\n\n                    <div>\n\n                        <h2>\n                            Gastos por Categoria\n                        </h2>\n\n                        <p>\n                            Veja onde seu dinheiro está sendo gasto.\n                        </p>\n\n                    </div>\n\n                </div>\n\n\n                <div class=\"chart-container\">\n\n                    <canvas\n                        id=\"graficoCategorias\"\n                    ></canvas>\n\n                </div>\n\n            </div>\n\n        </section>\n\n\n\n        <!-- ================================================= -->\n        <!-- EVOLUÇÃO DAS DESPESAS -->\n        <!-- ================================================= -->\n\n        <section\n            id=\"graficos\"\n            class=\"dashboard-section\"\n        >\n\n            <div class=\"chart-card\">\n\n                <div class=\"section-header\">\n\n                    <div>\n\n                        <h2>\n                            Evolução das Despesas\n                        </h2>\n\n                        <p>\n                            Acompanhe seus gastos ao longo das semanas do mês.\n                        </p>\n\n                    </div>\n\n                </div>\n\n\n                <div class=\"chart-container\">\n\n                    <canvas\n                        id=\"graficoEvolucaoDespesas\"\n                    ></canvas>\n\n                </div>\n\n            </div>\n\n        </section>\n\n\n\n        <!-- ================================================= -->\n        <!-- ÚLTIMAS TRANSAÇÕES -->\n        <!-- ================================================= -->\n\n        <section class=\"dashboard-section\">\n\n            <div class=\"section-header\">\n\n                <div>\n\n                    <h2>\n                        Últimas Transações\n                    </h2>\n\n                    <p>\n                        Suas movimentações mais recentes.\n                    </p>\n\n                </div>\n\n\n                <a\n                    href=\"#/transacoes\" data-route=\"/transacoes\"\n                    class=\"section-action\"\n                >\n                    Ver todas\n                </a>\n\n            </div>\n\n\n            <div\n                id=\"lista-transacoes\"\n                class=\"transactions-list\"\n            >\n\n                <div class=\"sem-transacoes\">\n\n                    Nenhuma transação encontrada.\n\n                </div>\n\n            </div>\n\n        </section>\n\n\n\n    \n<div class=\"button-container\">\n    <button id=\"abrirIA\" class=\"ia-button\"> IA </button>\n    <button class=\"tra-button\"> + </button>\n    </div>\n\n\n    <aside id=\"painelIA\" class=\"ia-sidebar\">\n         <div class=\"ia-header\">\n            <h2>MYA</h2>\n            <button id=\"fecharIA\">\n                ✕\n            </button>\n             </div>\n             <div class=\"ia-content\">\n                  <div class=\"mya-welcome\">\n                     <h3>Olá! Eu sou a MYA 👋</h3>\n                      <p>\n                    Posso analisar seus hábitos financeiros e ajudá-lo a tomar decisões melhores.\n                        </p>\n                         </div>\n                    <div class=\"mya-actions\">\n\n                <button class=\"mya-action-btn\" id=\"btnAnalise\">\n                    ✨ Analisar minhas finanças\n                </button>\n\n                <button class=\"mya-action-btn\" id=\"btnGastos\">\n                    📊 Onde estou gastando mais?\n                </button>\n\n                <button class=\"mya-action-btn\" id=\"btnEconomia\">\n                    🎯 Como posso economizar este mês?\n                </button>  \n                </div>\n                 <div id=\"myaResultado\" class=\"mya-result\">\n\n        <p>\n            Escolha uma análise acima.\n        </p>             \n                  </div>\n             </div>\n         </div>\n         </aside>\n";

let raiz = null;
let controladorEventos = null;
let estaMontado = false;
let identificadorCarregamento = 0;

let mesSelecionado = new Date().getMonth();
let anoSelecionado = new Date().getFullYear();

let graficoCategorias = null;
let graficoEvolucao = null;
let MYAGIF = null;

const TTL_DASHBOARD = 30_000;

function buscarElemento(id) {
    return raiz?.querySelector(`#${id}`) ?? null;
}

function atualizarMesNaTela() {
    const nomesMeses = [
        "Janeiro", "Fevereiro", "Março", "Abril",
        "Maio", "Junho", "Julho", "Agosto",
        "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    const mesAtual = buscarElemento("mesAtual");
    const anoAtual = buscarElemento("anoAtual");

    if (mesAtual) {
        mesAtual.textContent = nomesMeses[mesSelecionado];
    }

    if (anoAtual) {
        anoAtual.textContent = String(anoSelecionado);
    }
}

async function carregarDadosDashboard({ forceRefresh = false } = {}) {
    const idCarregamento = ++identificadorCarregamento;
    const mes = mesSelecionado;
    const ano = anoSelecionado;
    const chave = `${ano}-${String(mes + 1).padStart(2, "0")}`;

    if (MYAGIF) {
        MYAGIF.classList.add("active");
    }

    const mensagem = buscarElemento("dashboardMessage");
    if (mensagem) {
        mensagem.textContent = "Atualizando informações financeiras...";
    }

    try {
        const cache = estado.dados.dashboard;
        const cacheValido =
            !forceRefresh &&
            cache?.chave === chave &&
            Date.now() - cache.atualizadoEm < TTL_DASHBOARD;

        let dados;

        if (cacheValido) {
            dados = cache.dados;
        } else {
            dados = await carregarDashboard(mes, ano, {
                cacheTTL: TTL_DASHBOARD,
                forceRefresh
            });
        }

        if (!estaMontado || idCarregamento !== identificadorCarregamento) {
            return;
        }

        if (!dados) {
            if (mensagem) {
                mensagem.textContent = "Não foi possível carregar os dados do Dashboard. Tente novamente.";
            }
            return;
        }

        estado.dados.dashboard = {
            chave,
            mes,
            ano,
            dados,
            atualizadoEm: Date.now()
        };

        if (mensagem) {
            mensagem.textContent = "";
        }

        renderizarDashboard(dados);

    } catch (erro) {
        console.error("Erro ao carregar os dados do Dashboard:", erro);

        if (estaMontado && idCarregamento === identificadorCarregamento && mensagem) {
            mensagem.textContent = "Ocorreu um erro ao carregar o Dashboard.";
        }
    } finally {
        if (estaMontado && idCarregamento === identificadorCarregamento && MYAGIF) {
            MYAGIF.classList.remove("active");
        }
    }
}

async function atualizarMes(direcao) {
    const novaData = new Date(anoSelecionado, mesSelecionado + direcao, 1);

    mesSelecionado = novaData.getMonth();
    anoSelecionado = novaData.getFullYear();

    atualizarPeriodo("dashboard", mesSelecionado, anoSelecionado);
    atualizarMesNaTela();

    await carregarDadosDashboard();
}

// ============================================================
// AÇÕES DA MYA NO DASHBOARD
// ============================================================

async function executarAcaoMya(endpoint, mensagemCarregamento, renderizarResultado) {
    const resultado = buscarElemento("myaResultado");

    if (!resultado) {
        return;
    }

    resultado.textContent = mensagemCarregamento;

    try {
        const { resposta, dados } = await apiGet(endpoint);

        if (!estaMontado) {
            return;
        }

        if (!resposta.ok) {
            console.error(`Erro ao consultar ${endpoint}:`, resposta.status, dados);
            resultado.textContent = "Não foi possível concluir essa análise.";
            return;
        }

        resultado.innerHTML = renderizarResultado(dados);

    } catch (erro) {
        console.error(`Erro ao consultar ${endpoint}:`, erro);

        if (estaMontado) {
            resultado.textContent = "Ocorreu um erro ao realizar a análise.";
        }
    }
}

function registrarEventos() {
    const signal = controladorEventos.signal;

    buscarElemento("mesAnterior")?.addEventListener(
        "click",
        () => atualizarMes(-1),
        { signal }
    );

    buscarElemento("proximoMes")?.addEventListener(
        "click",
        () => atualizarMes(1),
        { signal }
    );

    buscarElemento("btnAnalise")?.addEventListener(
        "click",
        () => executarAcaoMya(
            "/analise",
            "MYA está analisando suas finanças...",
            dados => `
                <h4>📊 Resumo Financeiro</h4>
                <p>${escaparHTML(dados?.analise || "A MYA não retornou uma análise.")}</p>
            `
        ),
        { signal }
    );

    buscarElemento("btnGastos")?.addEventListener(
        "click",
        () => executarAcaoMya(
            "/categorias",
            "Analisando suas categorias...",
            dados => {
                const categorias = Array.isArray(dados?.categorias)
                    ? dados.categorias
                    : [];

                if (!categorias.length) {
                    return "<h4>📊 Categorias com maiores gastos</h4><p>Nenhuma categoria encontrada.</p>";
                }

                const itens = categorias.map(categoria => {
                    const nome = escaparHTML(categoria?.categoria || "Sem categoria");
                    const valor = Number(categoria?.valor) || 0;

                    return `<p><strong>${nome}</strong> - ${formatarMoeda(valor)}</p>`;
                }).join("");

                return `<h4>📊 Categorias com maiores gastos</h4>${itens}`;
            }
        ),
        { signal }
    );

    buscarElemento("btnEconomia")?.addEventListener(
        "click",
        () => executarAcaoMya(
            "/economia",
            "MYA está criando dicas...",
            dados => `
                <h4>🎯 Dicas da MYA</h4>
                <p>${escaparHTML(dados?.dicas || "A MYA não retornou dicas.")}</p>
            `
        ),
        { signal }
    );

    buscarElemento("abrirIA")?.addEventListener(
        "click",
        () => buscarElemento("painelIA")?.classList.add("active"),
        { signal }
    );

    buscarElemento("fecharIA")?.addEventListener(
        "click",
        () => buscarElemento("painelIA")?.classList.remove("active"),
        { signal }
    );
}

// ============================================================
// FUNÇÕES DE RENDERIZAÇÃO FINANCEIRA LEGADAS
// Mantidas para preservar o comportamento e o formato dos dados.
// Os seletores foram limitados ao container desta página.
// ============================================================

function renderizarResumo(dados) {
    const resumo = dados?.resumo || {};

    const saldo =
        Number(resumo.saldo) || 0;

    const ganhos =
        Number(resumo.ganhos) || 0;

    const gastos =
        Number(resumo.gastos) || 0;


    const elementoSaldo =
        buscarElemento("saldo");

    const elementoGanhos =
        buscarElemento("ganhos");

    const elementoGastos =
        buscarElemento("gastos");


    if (elementoSaldo) {
        elementoSaldo.textContent =
            formatarMoeda(saldo);
    }

    if (elementoGanhos) {
        elementoGanhos.textContent =
            formatarMoeda(ganhos);
    }

    if (elementoGastos) {
        elementoGastos.textContent =
            formatarMoeda(gastos);
    }
}

function renderizarEconomia(dados) {
    const economia =
        dados?.economia || {};

    const receitas =
        Number(economia.receitas) || 0;

    const despesas =
        Number(economia.despesas) || 0;

    const valorEconomizado =
        Number(economia.valor_economizado) || 0;

    const taxa =
        Math.max(
            0,
            Math.min(
                100,
                Number(economia.taxa) || 0
            )
        );


    const economiaReceitas =
        buscarElemento(
            "economiaReceitas"
        );

    const economiaDespesas =
        buscarElemento(
            "economiaDespesas"
        );

    const taxaEconomia =
        buscarElemento(
            "taxaEconomia"
        );

    const valorEconomizadoElemento =
        buscarElemento(
            "valorEconomizado"
        );

    const progressBar =
        buscarElemento(
            "economiaProgressBar"
        );


    if (economiaReceitas) {
        economiaReceitas.textContent =
            formatarMoeda(receitas);
    }

    if (economiaDespesas) {
        economiaDespesas.textContent =
            formatarMoeda(despesas);
    }

    if (taxaEconomia) {
        taxaEconomia.textContent =
            `${taxa.toFixed(1)}%`;
    }

    if (valorEconomizadoElemento) {
        valorEconomizadoElemento.textContent =
            formatarMoeda(
                Math.max(
                    0,
                    valorEconomizado
                )
            );
    }

    if (progressBar) {
        progressBar.style.width =
            `${taxa}%`;
    }
}

function renderizarUltimasTransacoes(dados) {
    const container =
        buscarElemento(
            "lista-transacoes"
        );

    if (!container) {
        return;
    }

    const transacoes =
        Array.isArray(
            dados?.ultimas_transacoes
        )
            ? dados.ultimas_transacoes
            : [];


    container.innerHTML = "";


    if (!transacoes.length) {
        container.innerHTML = `
            <div class="sem-transacoes">
                Nenhuma transação encontrada.
            </div>
        `;

        return;
    }


    transacoes
        .slice(0, 3)
        .forEach(transacao => {

            const tipo =
                String(
                    transacao.tipo || ""
                ).toLowerCase();

            const ganho =
                tipo === "ganho";

            const classe =
                ganho
                    ? "ganho"
                    : "gasto";

            const sinal =
                ganho
                    ? "+"
                    : "-";

            const categoria =
                escaparHTML(
                    transacao.categoria ||
                    "Sem categoria"
                );

            const descricao =
                escaparHTML(
                    transacao.descricao ||
                    "Sem descrição"
                );

            const valor =
                Number(
                    transacao.valor
                ) || 0;


            container.innerHTML += `
                <div class="transacao">
                    <div>
                        <strong>${categoria}</strong>
                        <br>
                        <small>${descricao}</small>
                    </div>

                    <div class="${classe}">
                        ${sinal} ${formatarMoeda(valor)}
                    </div>
                </div>
            `;
        });
}

function carregarGraficoCategorias(dados) {
    const canvas =
        buscarElemento(
            "graficoCategorias"
        );

    if (!canvas) {
        return;
    }

    if (
        typeof Chart ===
        "undefined"
    ) {
        console.error(
            "Chart.js não foi carregado."
        );

        return;
    }


    const categorias =
        Array.isArray(
            dados?.categorias
        )
            ? dados.categorias
            : [];


    const labels =
        categorias.map(
            item =>
                item.categoria ||
                "Sem categoria"
        );


    const valores =
        categorias.map(
            item =>
                Number(
                    item.total
                ) || 0
        );


    if (graficoCategorias) {
        graficoCategorias.destroy();
        graficoCategorias = null;
    }


    if (!valores.length) {
        return;
    }


    graficoCategorias =
        new Chart(
            canvas,
            {
                type: "doughnut",

                data: {
                    labels,

                    datasets: [
                        {
                            data: valores,

                            backgroundColor: [
                                "#A855F7",
                                "#7C3AED",
                                "#6366F1",
                                "#3B82F6",
                                "#06B6D4",
                                "#10B981",
                                "#F59E0B",
                                "#EF4444",
                                "#EC4899",
                                "#14B8A6"
                            ],

                            borderWidth: 0
                        }
                    ]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: true,

                    plugins: {
                        legend: {
                            position: "bottom",

                            labels: {
                                color: "#f5f5f7",
                                padding: 16
                            }
                        }
                    }
                }
            }
        );
}

function carregarGraficoEvolucao(dados) {
    const canvas =
        buscarElemento(
            "graficoEvolucaoDespesas"
        );

    if (!canvas) {
        return;
    }

    if (
        typeof Chart ===
        "undefined"
    ) {
        console.error(
            "Chart.js não foi carregado."
        );

        return;
    }


    const evolucao =
        Array.isArray(
            dados?.evolucao
        )
            ? dados.evolucao
            : [];


    const ultimoDia =
        new Date(
            anoSelecionado,
            mesSelecionado + 1,
            0
        ).getDate();


    const valoresPorDia = {};


    evolucao.forEach(item => {

        if (!item?.data) {
            return;
        }

        const data =
            new Date(item.data);

        if (
            Number.isNaN(
                data.getTime()
            )
        ) {
            return;
        }

        const dia =
            data.getDate();

        valoresPorDia[dia] =
            Number(item.total) || 0;
    });


    const labels = [];
    const valores = [];


    for (
        let dia = 1;
        dia <= ultimoDia;
        dia++
    ) {
        labels.push(
            String(dia).padStart(2, "0")
        );

        valores.push(
            valoresPorDia[dia] || 0
        );
    }


    if (graficoEvolucao) {
        graficoEvolucao.destroy();
        graficoEvolucao = null;
    }


    graficoEvolucao =
        new Chart(
            canvas,
            {
                type: "line",

                data: {
                    labels,

                    datasets: [
                        {
                            label: "Despesas",

                            data: valores,

                            borderColor:
                                "#A855F7",

                            backgroundColor:
                                "rgba(168, 85, 247, 0.12)",

                            borderWidth: 2,

                            tension: 0.35,

                            fill: true,

                            pointRadius: 3,

                            pointHoverRadius: 5
                        }
                    ]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    interaction: {
                        intersect: false,
                        mode: "index"
                    },

                    plugins: {
                        legend: {
                            display: false
                        }
                    },

                    scales: {
                        x: {
                            ticks: {
                                color: "#a8a5b0"
                            },

                            grid: {
                                color:
                                    "rgba(255,255,255,0.05)"
                            }
                        },

                        y: {
                            beginAtZero: true,

                            ticks: {
                                color: "#a8a5b0",

                                callback: valor =>
                                    `R$ ${Number(valor).toFixed(0)}`
                            },

                            grid: {
                                color:
                                    "rgba(255,255,255,0.05)"
                            }
                        }
                    }
                }
            }
        );
}

function atualizarDadosFinanceiros(dados) {

    const contas =
        Array.isArray(dados?.contas)
            ? dados.contas
            : [];

    const cartoes =
        Array.isArray(dados?.cartoes)
            ? dados.cartoes
            : [];


    console.log(
        "Contas carregadas:",
        contas
        
    );
    
    renderizarContas(contas);
    
    console.log(
        "Cartões carregados:",
        cartoes
    );

    renderizarCartoes(cartoes);

}

function renderizarContas(contas) {
    const investimento =
        buscarElemento("investimentos");

    const carteira =
        buscarElemento("carteira");

    const contaCorrente =
        buscarElemento("contaCorrente");


    // Limpa os valores
    if (investimento) {
        investimento.textContent = "R$ 0,00";
    }

    if (carteira) {
        carteira.textContent = "R$ 0,00";
    }

    if (contaCorrente) {
        contaCorrente.textContent = "R$ 0,00";
    }


    contas.forEach(conta => {

        const tipo =
            String(conta?.tipo || "")
                .toLowerCase();

        const saldo =
            Number(conta?.saldo) || 0;


        if (
            tipo === "investimento" &&
            investimento
        ) {
            investimento.textContent =
                formatarMoeda(saldo);
        }


        if (
            tipo === "carteira" &&
            carteira
        ) {
            carteira.textContent =
                formatarMoeda(saldo);
        }


        if (
            tipo === "corrente" &&
            contaCorrente
        ) {
            contaCorrente.textContent =
                formatarMoeda(saldo);
        }

    });

function renderizarCartoes(cartoes) {

    const container =
        buscarElemento("lista-cartoes");

    if (!container) {
        return;
    }

    // Limpa cartões anteriores
    container.innerHTML = "";

    // Garante que seja um array
    if (!Array.isArray(cartoes) || !cartoes.length) {

        container.innerHTML = `
            <div class="sem-transacoes">
                Nenhum cartão encontrado.
            </div>
        `;

        return;
    }

    cartoes.forEach((cartao, index) => {

        // =====================================================
        // NOME DO CARTÃO
        // =====================================================

        const banco =
            String(
                cartao?.banco ||
                ""
            );

        const nomeModelo =
            String(
                cartao?.nome ||
                ""
            );

            console.log(nomeModelo);

        const nomeExibicao =
            nomeModelo ||
            banco ||
            `${index + 1}° cartão`;

            console.log(nomeExibicao);

        const nome =
            escaparHTML(
                nomeExibicao
            );

            console.log(nome);


        // =====================================================
        // VALORES
        // =====================================================

        const limite =
            Number(
                cartao?.limite
            ) || 0;

        const utilizado =
            Number(
                cartao?.utilizado
            ) || 0;


        // =====================================================
        // IDENTIFICAÇÃO PARA ESCOLHER IMAGEM
        // =====================================================

        const nomeCartao =
            `${nomeModelo}`
                .replace(/\s+/g, "")
                .toUpperCase();


        // =====================================================
        // IMAGEM
        // =====================================================

        let imagemCartao =
            "cartaoGenerico.png";


        if (
            nomeCartao === "ITAUPERSONNALITEBLACK" ||
            nomeCartao === "ITAUPERSONNALITE" ||
            nomeCartao === "ITAUPERSONNALITEMASTERCARDBLACK"
        ) {

            imagemCartao =
                "itauPersonaliteBlack.png";

        } else if (
            nomeCartao === "NUBANKULTRAVIOLETA" ||
            nomeCartao === "NUBANKVIOLETA" ||
            nomeCartao === "NUBANKULTRA" ||
            nomeCartao === "NUULTRAVIOLETA"
        ) {

            imagemCartao =
                "nubankUltravioleta.png";

        } else if (
            nomeCartao === "BRADESCOAETERNUM" ||
            nomeCartao === "AETERNUM" ||
            nomeCartao === "BRADESCOVISAETERNUM" ||
            nomeCartao === "AETERNUMVISAINFINITE"
        ) {

            imagemCartao =
                "bradescoAeternum.png";

        } else if (
            nomeCartao === "SANTANDERUNLIMITED" ||
            nomeCartao === "UNLIMITED" ||
            nomeCartao === "SANTANDERUNLIMITEDBLACK" ||
            nomeCartao === "SANTANDERUNLIMITEDINFINITE"
        ) {

            imagemCartao =
                "santanderUnlimited.png";

        } else if (
            nomeCartao === "BBALTUS" ||
            nomeCartao === "BANCODOBRASILALTUS" ||
            nomeCartao === "ALTUS" ||
            nomeCartao === "ALTUSVISAINFINITE"
        ) {

            imagemCartao =
                "bbAltus.png";

        } else if (
            nomeCartao === "C6CARBON" ||
            nomeCartao === "C6CARBONBLACK" ||
            nomeCartao === "CARBON" ||
            nomeCartao === "CARBONBLACK"
        ) {

            imagemCartao =
                "c6Carbon.png";

        } else if (
            nomeCartao === "BTGULTRABLUE" ||
            nomeCartao === "ULTRABLUE" ||
            nomeCartao === "BTGULTRABLUEWEBP" ||
            nomeCartao === "BTGBLUE"
        ) {

            imagemCartao =
                "btgUltrablue.webp";

        } else if (
            nomeCartao === "BRBDUX" ||
            nomeCartao === "DUX" ||
            nomeCartao === "DUXVISAINFINITE" ||
            nomeCartao === "BRBDUXVISA"
        ) {

            imagemCartao =
                "brbDux.png";

        } else if (
            nomeCartao === "SANTANDERUNIQUE" ||
            nomeCartao === "UNIQUE" ||
            nomeCartao === "SANTANDERUNIQUEBLACK" ||
            nomeCartao === "SANTANDERUNIQUEINFINITE"
        ) {

            imagemCartao =
                "santanderUnique.png";

        } else if (
            nomeCartao === "ITAUSIGNATURE" ||
            nomeCartao === "ITAUNICLASSSIGNATURE" ||
            nomeCartao === "UNICLASSSIGNATURE" ||
            nomeCartao === "ITAUSIGNATUR"
        ) {

            imagemCartao =
                "itauSignature.png";

        } else if (
            nomeCartao === "XPINFINITE" ||
            nomeCartao === "XPVISAINFINITE" ||
            nomeCartao === "XP" ||
            nomeCartao === "CARTAOXP"
        ) {

            imagemCartao =
                "xpInfinite.png";

        } else if (
            nomeCartao === "BRADESCOVISAGOLD" ||
            nomeCartao === "BRADESCOGOLD" ||
            nomeCartao === "VISAGOLDBRADESCO"
        ) {

            imagemCartao =
                "bradescoVisaGold.png";

        } else if (
            nomeCartao === "NUBANKGOLD" ||
            nomeCartao === "NUGOLD" ||
            nomeCartao === "NUBANKMASTERCARDGOLD"
        ) {

            imagemCartao =
                "nubankGold.png";

        } else if (
            nomeCartao === "NUBANKPLATINUM" ||
            nomeCartao === "NUPLATINUM" ||
            nomeCartao === "NUBANKMASTERCARDPLATINUM"
        ) {

            imagemCartao =
                "nubankPlatinum.png";

        } else if (
            nomeCartao === "INTERGOLD" ||
            nomeCartao === "BANCOINTERGOLD" ||
            nomeCartao === "INTERMASTERCARDGOLD"
        ) {

            imagemCartao =
                "interGold.png";

        } else if (
            nomeCartao === "INTERPLATINUM" ||
            nomeCartao === "BANCOINTERPLATINUM" ||
            nomeCartao === "INTERMASTERCARDPLATINUM"
        ) {

            imagemCartao =
                "interPlatinum.png";

        } else if (
            nomeCartao === "SANTANDERSX" ||
            nomeCartao === "SANTANDERSXVISA" ||
            nomeCartao === "SANTANDERSXMASTERCARD" ||
            nomeCartao === "SX"
        ) {

            imagemCartao =
                "santanderSX.png";

        } else if (
            nomeCartao === "ITAUCLICK" ||
            nomeCartao === "CLICK" ||
            nomeCartao === "ITAUCLICKVISA" ||
            nomeCartao === "ITAUCLICKMASTERCARD"
        ) {

            imagemCartao =
                "itauClick.png";

        } else if (
            nomeCartao === "PICPAYPLATINUM" ||
            nomeCartao === "PICPAYCARDPLATINUM" ||
            nomeCartao === "PICPAYPLATINU"
        ) {

            imagemCartao =
                "picpayPlatinum.png";

        } else if (
            nomeCartao === "PICPAYBLACK" ||
            nomeCartao === "PICPAYCARDBLACK"
        ) {

            imagemCartao =
                "picpayBlack.webp";

        } else if (
            nomeCartao === "PICPAYGOLD" ||
            nomeCartao === "PICPAYCARDGOLD"
        ) {

            imagemCartao =
                "picpayGold.png";

        } else if (
            nomeCartao === "MERCADOPAGO" ||
            nomeCartao === "MERCADOLIVRE" ||
            nomeCartao === "CARTAOMERCADOPAGO" ||
            nomeCartao === "MERCADOPAGOVISA"
        ) {

            imagemCartao =
                "mercadoPago.png";

        } else if (
            nomeCartao === "ITAUAZULPLATINUM" ||
            nomeCartao === "AZULPLATINUM" ||
            nomeCartao === "AZULITAUPLATINUM"
        ) {

            imagemCartao =
                "itauAzulPlatinum.png";

        } else if (
            nomeCartao === "ITAUAZULINFINITE" ||
            nomeCartao === "AZULINFINITE" ||
            nomeCartao === "AZULITAUVISAINFINITE"
        ) {

            imagemCartao =
                "itauAzulInfinite.png";

        } else if (
            nomeCartao === "NEXTVISAPLATINUM" ||
            nomeCartao === "NEXTPLATINUM" ||
            nomeCartao === "NEXT"
        ) {

            imagemCartao =
                "NextVisaPlatinum.webp";

        } else if (
            nomeCartao === "C6YELLOWPINKLOLILOP" ||
            nomeCartao === "C6YELLOWPINK" ||
            nomeCartao === "C6YELLOWLOLIPOP" ||
            nomeCartao === "YELLOWPINK"
        ) {

            imagemCartao =
                "c6YellowPink&Lolilop.png";

        } else if (
            nomeCartao === "C6YELLOWPINEAPLE" ||
            nomeCartao === "C6YELLOWABACAXI" ||
            nomeCartao === "C6YELLOWPINEAPPLE" ||
            nomeCartao === "YELLOWPINEAPLE" ||
            nomeCartao === "C6YELLOW"
        ) {

            imagemCartao =
                "c6YellowPineaple.png";

        } else if (
            nomeCartao === "C6YELLOWBLUECOOLBLUE" ||
            nomeCartao === "C6YELLOWBLUE" ||
            nomeCartao === "C6YELLOWCOOLBLUE" ||
            nomeCartao === "YELLOWBLUE"
        ) {

            imagemCartao =
                "c6YellowBlue&CoolBlue.png";
        }


        // =====================================================
        // HTML
        // =====================================================

        container.innerHTML += `
            <div class="account-card">

                <div class="account-icon">

                    <img
                        src="Imagens-Audios/cartoes/${imagemCartao}"
                        alt="${nome}"
                    >

                </div>

                <div class="account-info">

                    <span>
                        ${nome}
                    </span>

                    <strong>
                        ${formatarMoeda(utilizado)}
                    </strong>

                    <small>
                        Limite: ${formatarMoeda(limite)}
                    </small>

                </div>

            </div>
        `;
    });
}

function renderizarDashboard(dados) {
    if (!dados) {
        return;
    }

  if (MYAGIF) {
    MYAGIF.classList.add("active");
    }


    renderizarResumo(dados);
    renderizarEconomia(dados);
    renderizarUltimasTransacoes(dados);
    atualizarDadosFinanceiros(dados);

    carregarGraficoCategorias(dados);
    carregarGraficoEvolucao(dados);

    if (MYAGIF) {
    MYAGIF.classList.remove("active");
}}

// ============================================================
// CICLO DE VIDA DA PÁGINA
// ============================================================

export function mount({ container }) {
    if (!(container instanceof HTMLElement)) {
        throw new Error("O Dashboard precisa de um container HTML válido.");
    }

    raiz = container;
    controladorEventos = new AbortController();
    estaMontado = true;

    const periodo = estado.periodoDashboard || {
        mes: new Date().getMonth(),
        ano: new Date().getFullYear()
    };

    mesSelecionado = periodo.mes;
    anoSelecionado = periodo.ano;

    raiz.innerHTML = DASHBOARD_HTML;

    MYAGIF = buscarElemento("MYAload");

    // A classe MYAload é um elemento global do Dashboard.
    // O seletor correto é por classe, não por nome de tag.
    MYAGIF = raiz.querySelector(".MYAload");

    atualizarMesNaTela();
    registrarEventos();

    void carregarDadosDashboard();

    console.log("YOFI: módulo Dashboard montado.");
}

export function unmount() {
    estaMontado = false;
    identificadorCarregamento++;

    controladorEventos?.abort();
    controladorEventos = null;

    if (graficoCategorias) {
        graficoCategorias.destroy();
        graficoCategorias = null;
    }

    if (graficoEvolucao) {
        graficoEvolucao.destroy();
        graficoEvolucao = null;
    }

    raiz = null;
    MYAGIF = null;

    console.log("YOFI: módulo Dashboard desmontado.");
}
