// ============================================================
// CONFIGURAÇÃO
// ============================================================


let usuario = null;
let usuarioId = null;

let mesSelecionado = new Date().getMonth();
let anoSelecionado = new Date().getFullYear();

let graficoCategorias = null;
let graficoEvolucao = null;

let ultimaNotificacaoId = null;
let audioPermitido = false;
let pageAtual = "resumo";
// ============================================================
// LISTA DE IMPORTS
// ============================================================

import { carregarDashboard } from "API.js";
import { apiGet, apiDelete } from "API.js";

// ESPECFICOS

import { iniciarCalendario } from "especifics/calend.js";

// ============================================================
// ELEMENTOS
// ============================================================

const sidebar = document.getElementById("sidebar");
const app = document.querySelector(".app");
const menuBtn = document.getElementById("menuBtn");

const usuarioNome = document.getElementById("usuarioNome");
const usuarioEmail = document.getElementById("usuarioEmail");
const usuarioImagem = document.getElementById("usuarioImagem");

const mesAtual = document.getElementById("mesAtual");
const anoAtual = document.getElementById("anoAtual");

const mainContent = document.querySelector(".main-content");

const resultadoMYA = document.getElementById("myaResultado");
const MYAGIF = document.querySelector("MYAload");

if (MYAGIF) {
    MYAGIF.classList.add("active");
}

const notificationBtn = document.getElementById("notificationBtn");
const notificationPanel = document.getElementById("notificationPanel");

const notificationList = document.getElementById("notificationList");
const notificationCount = document.getElementById("notificationCount");

// Buttons

const buttonResumo = document.getElementById("id-resumo");
const buttonContas = document.getElementById("id-contas");
const buttonCartoes = document.getElementById("id-cartoes");

const buttonTransacoes = document.getElementById("id-transacoes");
const buttonPrevisao = document.getElementById("id-previsao");
const buttonObjetivos = document.getElementById("id-objetivos");

const buttonOrcamentos = document.getElementById("id-orcamentos");
const buttonCofrinho = document.getElementById("id-cofrinho");
const buttonMYA = document.getElementById("id-mya");

const buttonGraficos = document.getElementById("id-graficos");
const buttonCategorias = document.getElementById("id-categorias");
const buttonCalendario = document.getElementById("id-calendario");

const buttonConquistas = document.getElementById("id-conquistas");
const buttonExportar = document.getElementById("id-importar-exportar");
const buttonConfiguracoes = document.getElementById("id-configuracoes");

// ============================================================
// SIDEBAR
// ============================================================

if (menuBtn && sidebar && app) {
    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("closed");
        app.classList.toggle("sidebar-closed");
    });
}

document
    .querySelectorAll(".sidebar-link")
    .forEach(link => {
        link.addEventListener("click", () => {

            document
                .querySelectorAll(".sidebar-link")
                .forEach(item => {
                    item.classList.remove("active");
                });

            link.classList.add("active");

            if (
                window.innerWidth <= 800 &&
                sidebar &&
                app
            ) {
                sidebar.classList.add("closed");
                app.classList.add("sidebar-closed");
            }
        });
});


// ============================================================
// PAGINAÇÃO
// ============================================================

// RESUMO PAGE
if (buttonResumo) {
    buttonResumo.addEventListener("click", async () => {
        if (pageAtual !== "resumo") {
            pageAtual = "resumo";

            await carregarCSS("CSS/especific/dashboard.css");

            mainContent.innerHTML = ` <!-- ================================================= -->
                    <!-- RESUMO DO MÊS -->
                    <!-- ================================================= -->

                    <section class="month-summary">


                        <div class="summary-card">

                            <span>
                                Saldo Atual
                            </span>

                            <strong id="saldo">
                                R$ 0,00
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Receitas
                            </span>

                            <strong id="ganhos">
                                R$ 0,00
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Despesas
                            </span>

                            <strong id="gastos">
                                R$ 0,00
                            </strong>

                        </div>


                    </section>



                    <!-- ================================================= -->
                    <!-- CONTAS -->
                    <!-- ================================================= -->

                    <section
                        id="contas"
                        class="dashboard-section accounts-section"
                        >

                        <div class="section-header">

                            <div>

                                <h2>
                                    Contas
                                </h2>

                                <p>
                                    Acompanhe seus principais recursos financeiros.
                                </p>

                            </div>

                        </div>


                        <div class="accounts-grid">


                            <!-- INVESTIMENTOS -->
                            <div class="account-card">

                                <div class="account-icon">

                                    <img
                                        src="../Imagens-Audios/homepage/investi.png"
                                        alt="Investimentos"
                                    >

                                </div>

                                <div class="account-info">

                                    <span>
                                        Investimentos
                                    </span>

                                    <strong id="investimentos">
                                        R$ 0,00
                                    </strong>

                                </div>

                            </div>


                            <!-- CARTEIRA -->
                            <div class="account-card">

                                <div class="account-icon">

                                    <img
                                        src="../Imagens-Audios/homepage/carteira.png"
                                        alt="Carteira"
                                    >

                                </div>

                                <div class="account-info">

                                    <span>
                                        Minha carteira
                                    </span>

                                    <strong id="carteira">
                                        R$ 0,00
                                    </strong>

                                </div>

                            </div>


                            <!-- CONTA CORRENTE -->
                            <div class="account-card">

                                <div class="account-icon">

                                    <img
                                        src="../Imagens-Audios/homepage/corrente.png"
                                        alt="Conta Corrente"
                                    >

                                </div>

                                <div class="account-info">

                                    <span>
                                        Minha conta corrente
                                    </span>

                                    <strong id="contaCorrente">
                                        R$ 0,00
                                    </strong>

                                </div>

                            </div>


                        </div>

                    </section>

                    <!-- ================================================= -->
                    <!-- CARTÕES -->
                    <!-- ================================================= -->

                    <section
                        id="cartoes"
                        class="dashboard-section accounts-section"
                        >

                        <div class="section-header">

                            <div>

                                <h2>
                                Cartões
                                </h2>

                                <p>
                                    Acompanhe seus cartões de crédito.
                                </p>

                            </div>

                        </div>


                        <div
                            class="accounts-grid"
                            id="lista-cartoes"
                        >

                        </div>

                    </section>

                    <!-- ================================================= -->
                    <!-- ECONOMIA MENSAL -->
                    <!-- ================================================= -->

                    <section
                        class="dashboard-section economia-section"
                        >

                        <div class="section-header">

                            <div>

                                <h2>
                                    Economia Mensal
                                </h2>

                                <p>
                                    Veja quanto da sua renda está sendo preservada.
                                </p>

                            </div>

                        </div>


                        <div class="economia-card">


                            <!-- RECEITAS CONSIDERADAS -->
                            <div class="economia-info">

                                <span>
                                    Receitas consideradas
                                </span>

                                <strong id="economiaReceitas">
                                    R$ 0,00
                                </strong>

                            </div>


                            <!-- DESPESAS CONSIDERADAS -->
                            <div class="economia-info">

                                <span>
                                    Despesas consideradas
                                </span>

                                <strong id="economiaDespesas">
                                    R$ 0,00
                                </strong>

                            </div>


                            <!-- PROGRESSO -->
                            <div class="economia-progress-area">

                                <div class="economia-progress-header">

                                    <span>
                                        Taxa de economia
                                    </span>

                                    <strong id="taxaEconomia">
                                        0%
                                    </strong>

                                </div>


                                <div
                                    class="economia-progress"
                                    aria-label="Taxa de economia"
                                >

                                    <div
                                        id="economiaProgressBar"
                                        class="economia-progress-fill"
                                    >
                                    </div>

                                </div>


                                <div class="economia-saved">

                                    <span>
                                        Valor economizado
                                    </span>

                                    <strong id="valorEconomizado">
                                        R$ 0,00
                                    </strong>

                                </div>

                            </div>

                        </div>

                    </section>



                    <!-- ================================================= -->
                    <!-- GRÁFICO DE DESPESAS POR CATEGORIA -->
                    <!-- ================================================= -->

                    <section
                        id="categorias"
                        class="dashboard-section"
                        >

                        <div class="chart-card">

                            <div class="section-header">

                                <div>

                                    <h2>
                                        Gastos por Categoria
                                    </h2>

                                    <p>
                                        Veja onde seu dinheiro está sendo gasto.
                                    </p>

                                </div>

                            </div>


                            <div class="chart-container">

                                <canvas
                                    id="graficoCategorias"
                                ></canvas>

                            </div>

                        </div>

                    </section>



                    <!-- ================================================= -->
                    <!-- EVOLUÇÃO DAS DESPESAS -->
                    <!-- ================================================= -->

                    <section
                        id="graficos"
                        class="dashboard-section"
                    >

                        <div class="chart-card">

                            <div class="section-header">

                                <div>

                                    <h2>
                                        Evolução das Despesas
                                    </h2>

                                    <p>
                                        Acompanhe seus gastos ao longo das semanas do mês.
                                    </p>

                                </div>

                            </div>


                            <div class="chart-container">

                                <canvas
                                    id="graficoEvolucaoDespesas"
                                ></canvas>

                            </div>

                        </div>

                    </section>



                    <!-- ================================================= -->
                    <!-- ÚLTIMAS TRANSAÇÕES -->
                    <!-- ================================================= -->

                    <section class="dashboard-section">

                        <div class="section-header">

                            <div>

                                <h2>
                                    Últimas Transações
                                </h2>

                                <p>
                                    Suas movimentações mais recentes.
                                </p>

                            </div>


                            <a
                                href="https://luiscript-ed.github.io/YOFI/Front-end/forms/form"
                                class="section-action"
                            >
                                Ver todas
                            </a>

                        </div>


                        <div
                            id="lista-transacoes"
                            class="transactions-list"
                        >

                            <div class="sem-transacoes">

                                Nenhuma transação encontrada.

                            </div>

                        </div>

                    </section> `
            
            carregar();
        }
    })
};

// CONTAS PAGE
if (buttonContas) {
    buttonContas.addEventListener("click", async () => {
        if (pageAtual !== "contas") {
            pageAtual = "contas";
            await carregarCSS("CSS/especific/contas.css");

            mainContent.innerHTML = ` 
                    <section class="page-header">

                        <div>

                            <span class="page-eyebrow">
                                FINANÇAS
                            </span>

                            <h1>
                                Minhas contas
                            </h1>

                            <p>
                                Organize suas contas, acompanhe seus saldos e mantenha tudo sob controle.
                            </p>

                        </div>

                    </section>


                    <!-- ================================================= -->
                    <!-- FORMULÁRIO -->
                    <!-- ================================================= -->

                    <section class="account-form-section">

                        <div class="section-header">

                            <div>

                                <h2 id="formTitulo">
                                    Criar conta
                                </h2>

                                <p>
                                    Cadastre uma conta bancária, carteira ou outro tipo de recurso.
                                </p>

                            </div>

                        </div>


                        <form id="contaForm" class="account-form">

                            <input type="hidden" id="contaId">


                            <div class="form-group form-group-wide">

                                <label for="nomeConta">
                                    Nome da conta
                                </label>

                                <input
                                    type="text"
                                    id="nomeConta"
                                    placeholder="Ex.: Minha conta Nubank"
                                    required
                                >

                            </div>


                            <div class="form-group">

                                <label for="tipoConta">
                                    Tipo
                                </label>

                                <select
                                    id="tipoConta"
                                    required
                                >

                                    <option value="">
                                        Selecione
                                    </option>

                                    <option value="corrente">
                                        Conta corrente
                                    </option>

                                    <option value="poupanca">
                                        Poupança
                                    </option>

                                    <option value="carteira">
                                        Carteira
                                    </option>

                                    <option value="investimento">
                                        Investimento
                                    </option>

                                    <option value="outro">
                                        Outro
                                    </option>

                                </select>

                            </div>


                            <div class="form-group">

                                <label for="saldoInicial">
                                    Saldo inicial
                                </label>

                                <div class="money-input">

                                    <span>
                                        R$
                                    </span>

                                    <input
                                        type="number"
                                        id="saldoInicial"
                                        min="0"
                                        step="0.01"
                                        value="0"
                                        required
                                    >

                                </div>

                            </div>


                            <div class="form-actions">

                                <button
                                    type="submit"
                                    id="salvarConta"
                                    class="primary-btn"
                                >
                                    Criar conta
                                </button>

                                <button
                                    type="button"
                                    id="cancelarEdicao"
                                    class="secondary-btn hidden"
                                >
                                    Cancelar edição
                                </button>

                            </div>

                        </form>


                        <p
                            id="mensagem"
                            class="form-message"
                        ></p>

                    </section>


                    <!-- ================================================= -->
                    <!-- RESUMO -->
                    <!-- ================================================= -->

                    <section class="account-summary">

                        <div class="summary-card">

                            <span>
                                Contas cadastradas
                            </span>

                            <strong id="totalContas">
                                0
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Saldo total
                            </span>

                            <strong id="saldoTotal">
                                R$ 0,00
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Contas ativas
                            </span>

                            <strong id="contasAtivas">
                                0
                            </strong>

                        </div>

                    </section>


                    <!-- ================================================= -->
                    <!-- LISTA -->
                    <!-- ================================================= -->

                    <section class="accounts-section">

                        <div class="section-header">

                            <div>

                                <h2>
                                    Minhas contas
                                </h2>

                                <p>
                                    Veja seus saldos atuais e gerencie suas contas.
                                </p>

                            </div>

                        </div>


                        <div
                            id="contasList"
                            class="accounts-grid"
                        >

                            <div
                                id="loadingContas"
                                class="empty-state"
                            >
                                Carregando contas...
                            </div>

                        </div>

                    </section>`
            carregar();
        }
    })
};

// CARTÕES PAGE
if (buttonCartoes) {
    buttonCartoes.addEventListener("click", async () => {
        if (pageAtual !== "cartoes") {
            pageAtual = "cartoes";
            await carregarCSS("CSS/especific/cartoes.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// TRANSAÇÕES PAGE
if (buttonTransacoes) {
    buttonTransacoes.addEventListener("click", async () => {
        if (pageAtual !== "transacoes") {
            pageAtual = "transacoes";
            await carregarCSS("CSS/especific/transacoes.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// PREVISÃO PAGE
if (buttonPrevisao) {
    buttonPrevisao.addEventListener("click", async () => {
        if (pageAtual !== "previsao") {
            pageAtual = "previsao";
            await carregarCSS("CSS/especific/previsao.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// OBJETIVOS PAGE
if (buttonObjetivos) {
    buttonObjetivos.addEventListener("click", async () => {
        if (pageAtual !== "objetivos") {
            pageAtual = "objetivos";
            await carregarCSS("CSS/especific/objetivos.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// ORÇAMENTO PAGE
if (buttonOrcamentos) {
    buttonOrcamento.addEventListener("click", async () => {
        if (pageAtual !== "orcamento") {
            pageAtual = "orcamento";
            await carregarCSS("CSS/especific/orcamentos.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// COFRINHO PAGE
if (buttonCofrinho) {
    buttonCofrinho.addEventListener("click", async () => {
        if (pageAtual !== "cofrinho") {
            pageAtual = "cofrinho";
            await carregarCSS("CSS/especific/porquinho.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// MYA PAGE
if (buttonMYA) {
    buttonMYA.addEventListener("click", async () => {
        if (pageAtual !== "MYA") {
            pageAtual = "MYA";
            await carregarCSS("CSS/especific/mya.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// GRAFICOS PAGE
if (buttonGraficos) {
    buttonGraficos.addEventListener("click", async () => {
        if (pageAtual !== "graficos") {
            pageAtual = "graficos";
            await carregarCSS("CSS/especific/grafico.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// CATEGORIAS PAGE
if (buttonCategorias) {
    buttonCategorias.addEventListener("click", async () => {
        if (pageAtual !== "categorias") {
            pageAtual = "categorias";
            await carregarCSS("CSS/especific/categorias.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// CALENDÁRIO PAGE
if (buttonCalendario) {
    buttonCalendario.addEventListener("click", async () => {
        if (pageAtual !== "calendario") {
            pageAtual = "calendario";
            await carregarCSS("CSS/especific/agenda.css");

            mainContent.innerHTML = ` <!-- ===================================================== -->
                    <!-- AQUI É ONDE FICA O CALENDÁRIO -->
                    <!-- ===================================================== -->

                    <section class="calendar-section">
                    <!-- CABEÇALHO DO CALENDÁRIO -->
                    <div class="calendar-header">
                        <button id="calMesAnterior" class="calendar-nav-btn">‹</button>

                        <div class="calendar-month-info">
                        <h2 id="calMesAtual">Agosto</h2>
                        <span id="calAnoAtual">2026</span>
                        </div>

                        <button id="calProximoMes" class="calendar-nav-btn">›</button>
                    </div>

                    <!-- AGENDA -->
                    <div class="calendar">
                        <!-- DIAS DA SEMANA -->
                        <div class="calendar-weekdays">
                        <div>DOM</div>
                        <div>SEG</div>
                        <div>TER</div>
                        <div>QUA</div>
                        <div>QUI</div>
                        <div>SEX</div>
                        <div>SÁB</div>
                        </div>

                        <!-- DIAS DO MÊS -->
                        <div id="calendarDays" class="calendar-days">
                        <!-- O JS vai criar os dias aqui -->
                        </div>
                    </div>
                    </section>

                    <!-- POPUP DE DETALHES -->
                    <div id="transactionModal" class="transaction-modal hidden">
                    <div class="transaction-modal-content">
                        <button
                        id="closeTransactionModal"
                        class="transaction-modal-close"
                        aria-label="Fechar"
                        >
                        ×
                        </button>

                        <div class="transaction-modal-header">
                        <div id="transactionModalIcon" class="transaction-modal-icon">
                            $
                        </div>

                        <div>
                            <h3 id="transactionModalTitle">Transação</h3>

                            <span id="transactionModalDate"> 00/00/0000 </span>
                        </div>
                        </div>

                        <div class="transaction-modal-body">
                        <div class="transaction-detail">
                            <span>Tipo</span>
                            <strong id="transactionModalType"> - </strong>
                        </div>

                        <div class="transaction-detail">
                            <span>Categoria</span>
                            <strong id="transactionModalCategory"> - </strong>
                        </div>

                        <div class="transaction-detail">
                            <span>Valor</span>
                            <strong id="transactionModalValue"> R$ 0,00 </strong>
                        </div>

                        <div class="transaction-detail">
                            <span>Descrição</span>
                            <strong id="transactionModalDescription"> - </strong>
                        </div>

                        <div class="transaction-detail">
                            <span>Conta / Cartão</span>
                            <strong id="transactionModalSource"> - </strong>
                        </div>
                        </div>
                    </div>
                    </div>`

            iniciarCalendario();
            
        }
    })
};

// CONQUISTAS PAGE
if (buttonConquistas) {
    buttonConquistas.addEventListener("click", async() => {
        if (pageAtual !== "conquistas") {
            pageAtual = "conquistas";
            await carregarCSS("CSS/especific/conquistas.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// EXPORTAR PAGE
if (buttonExportar) {
    buttonExportar.addEventListener("click", async () => {
        if (pageAtual !== "exportar") {
            pageAtual = "exportar";
            await carregarCSS("CSS/especific/exportar.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// CONFIGURAÇÕES PAGE
if (buttonConfiguracoes) {
    buttonConfiguracoes.addEventListener("click", async () => {
        if (pageAtual !== "configuracoes") {
            pageAtual = "configuracoes";
            await carregarCSS("CSS/especific/configuracoes.css");

            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// ============================================================
// AUTENTICAÇÃO
// ============================================================

async function verificarLogin() {
    try {
        const { resposta, dados } =
            await apiGet("/me");

        if (!resposta.ok) {
            console.warn(
                "Usuário não autenticado:",
                resposta.status,
                dados
            );

            return false;
        }

        usuario = dados;
        usuarioId = usuario.usuario_id;

        if (!usuarioId) {
            console.error(
                "O endpoint /me não retornou usuario_id."
            );

            return false;
        }

        console.log(
            "Usuário autenticado:",
            usuario
        );

        console.log(
            "ID do usuário:",
            usuarioId
        );

        console.log(
            "Foto do usuário:", 
            usuario.imagem
        );

        if (usuarioNome) {
            usuarioNome.textContent =
                usuario.nome || "Usuário";
        }

        if (usuarioEmail) {
            usuarioEmail.textContent =
                usuario.email || "";
        }

        if (usuarioImagem) {
        if (usuario.imagem) {
                usuarioImagem.src = usuario.imagem;
                usuarioImagem.alt = usuario.nome || "Foto do usuário";
        } else {
                usuarioImagem.src = "../Imagens-Audios/404/usuarioGenerico.png";
                usuarioImagem.alt = "Usuário";
            }
        }
        return true;

    } catch (erro) {
        console.error(
            "Erro ao verificar autenticação:",
            erro
        );

        return false;
    }
}

// ============================================================
// DASHBOARD PRINCIPAL
// ============================================================

async function carregarDash() {
    // Carregando DashBoard
    try {
        const dados = await carregarDashboard(mesSelecionado, anoSelecionado);

        if (!resposta.ok) {
            console.error(
                "Erro no dashboard:",
                resposta.status,
                dados
            );

            dashboardAtual = null;
            return null;
        }

        dashboardAtual = dados;

        renderizarResumo(dados);
        renderizarEconomia(dados);

        return dados;

    } catch (erro) {
        console.error(
            "Erro ao carregar dashboard:",
            erro
        );

        dashboardAtual = null;
        return null;
    }
}

// ============================================================
// RESUMO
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
        document.getElementById("saldo");

    const elementoGanhos =
        document.getElementById("ganhos");

    const elementoGastos =
        document.getElementById("gastos");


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

// ============================================================
// ECONOMIA
// ============================================================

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
        document.getElementById(
            "economiaReceitas"
        );

    const economiaDespesas =
        document.getElementById(
            "economiaDespesas"
        );

    const taxaEconomia =
        document.getElementById(
            "taxaEconomia"
        );

    const valorEconomizadoElemento =
        document.getElementById(
            "valorEconomizado"
        );

    const progressBar =
        document.getElementById(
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

// ============================================================
// ÚLTIMAS TRANSAÇÕES
// ============================================================

function renderizarUltimasTransacoes(dados) {
    const container =
        document.getElementById(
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

// ============================================================
// GRÁFICO DE CATEGORIAS
// ============================================================

function carregarGraficoCategorias(dados) {
    const canvas =
        document.getElementById(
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

// ============================================================
// GRÁFICO DE EVOLUÇÃO
// ============================================================

function carregarGraficoEvolucao(dados) {
    const canvas =
        document.getElementById(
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

// ============================================================
// CONTAS E CARTÕES
// ============================================================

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
        document.getElementById("investimentos");

    const carteira =
        document.getElementById("carteira");

    const contaCorrente =
        document.getElementById("contaCorrente");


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
}

function renderizarCartoes(cartoes) {

    const container =
        document.getElementById("lista-cartoes");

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
                        src="../Imagens-Audios/cartoes/${imagemCartao}"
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

// ============================================================
// RENDERIZAÇÃO CENTRAL
// ============================================================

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
// ÁUDIO DA MYA
// ============================================================

const somMYA =
    new Audio(
        "../Imagens-Audios/somMya.mp3"
    );

somMYA.preload = "auto";


console.log(
    "🔊 Inicializando sistema de áudio..."
);

console.log(
    "🔊 Caminho do áudio:",
    somMYA.src
);


somMYA.addEventListener(
    "canplaythrough",
    () => {
        console.log(
            "✅ Áudio da MYA carregado corretamente."
        );
    }
);


somMYA.addEventListener(
    "error",
    erro => {
        console.error(
            "❌ Erro ao carregar o áudio da MYA:",
            erro
        );
    }
);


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


document.addEventListener(
    "click",
    ativarAudio,
    { once: true }
);


async function tocarSomMYA() {
    if (!audioPermitido) {
        return;
    }

    try {
        somMYA.currentTime = 0;
        await somMYA.play();

    } catch (erro) {
        console.error(
            "Erro ao reproduzir som da MYA:",
            erro
        );
    }
}


// ============================================================
// NOTIFICAÇÕES DO NAVEGADOR
// ============================================================

async function solicitarPermissaoNotificacao() {

    if (
        !("Notification" in window)
    ) {
        return false;
    }

    if (
        Notification.permission ===
        "granted"
    ) {
        return true;
    }

    if (
        Notification.permission ===
        "denied"
    ) {
        return false;
    }

    try {
        const permissao =
            await Notification.requestPermission();

        return permissao === "granted";

    } catch (erro) {
        console.error(
            "Erro ao solicitar permissão:",
            erro
        );

        return false;
    }
}


function mostrarNotificacaoNavegador(
    notificacao
    ) {

    if (
        !("Notification" in window)
    ) {
        return;
    }

    if (
        Notification.permission !==
        "granted"
    ) {
        return;
    }

    try {
        const notificacaoNativa =
            new Notification(
                notificacao.titulo ||
                    "YOFI - MYA",
                {
                    body:
                        notificacao.mensagem ||
                        "Você recebeu uma nova notificação.",

                    icon:
                        "../Imagens-Audios/logo.png",

                    tag:
                        "yofi-notificacao"
                }
            );

        notificacaoNativa.onclick =
            () => {

                window.focus();

                notificacaoNativa.close();
            };

    } catch (erro) {
        console.error(
            "Erro na notificação nativa:",
            erro
        );
    }
}


// ============================================================
// NOTIFICAÇÕES
// ============================================================

async function carregarContadorNotificacoes() {
    try {
        const { resposta, dados } =
            await apiGet(
                "/notificacoes/contador"
            );

        if (!resposta.ok) {
            console.error(
                "Erro no contador:",
                resposta.status,
                dados
            );

            return;
        }

        if (notificationCount) {
            notificationCount.textContent =
                Number(
                    dados?.quantidade
                ) || 0;
        }

    } catch (erro) {
        console.error(
            "Erro ao carregar contador:",
            erro
        );
    }
}


async function carregarNotificacoes() {
    try {
        const { resposta, dados } =
            await apiGet(
                "/notificacoes"
            );

        if (!resposta.ok) {
            console.error(
                "Erro nas notificações:",
                resposta.status,
                dados
            );

            return;
        }

        const notificacoes =
            Array.isArray(dados)
                ? dados
                : [];


        if (
            notificacoes.length > 0 &&
            ultimaNotificacaoId !== null &&
            Number(
                notificacoes[0].id
            ) >
            Number(
                ultimaNotificacaoId
            )
        ) {

            await tocarSomMYA();

            mostrarNotificacaoNavegador(
                notificacoes[0]
            );
        }


        if (
            notificacoes.length > 0
        ) {
            ultimaNotificacaoId =
                notificacoes[0].id;
        }


        if (!notificationList) {
            return;
        }


        notificationList.innerHTML = "";


        if (!notificacoes.length) {

            notificationList.innerHTML = `
                <div class="notification-empty">
                    Nenhuma notificação.
                </div>
            `;

            return;
        }


        notificacoes.forEach(
            notificacao => {

                notificationList.innerHTML += `
                    <div class="notification-item"
                         data-id="${notificacao.id}">

                        <strong>
                            ${escaparHTML(
                                notificacao.titulo ||
                                "YOFI"
                            )}
                        </strong>
                        <p>
                            ${escaparHTML(
                                notificacao.mensagem ||
                                ""
                            )}
                        </p>

                        <small>
                            ${escaparHTML(
                                notificacao.data ||
                                ""
                            )}
                        </small>

                        <button
                            type="button"
                            class="btn-ler-notificacao"
                            data-id="${notificacao.id}"
                        >
                            Marcar como lida
                        </button>

                    </div>
                `;
            }
        );


        notificationList
            .querySelectorAll(
                ".btn-ler-notificacao"
            )
            .forEach(botao => {

                botao.addEventListener(
                    "click",
                    () => {

                        deletarNotificacao(
                            botao.dataset.id
                        );
                    }
                );

            });

    } catch (erro) {
        console.error(
            "Erro ao carregar notificações:",
            erro
        );
    }
}


async function deletarNotificacao(
    notificacaoId
    ) {

    if (!notificacaoId) {
        return;
    }

    try {

        const {
            resposta,
            dados
        } =
            await apiDelete(
                `/notificacoes/${notificacaoId}`
            );


        if (!resposta.ok) {
            console.error(
                "Erro ao remover notificação:",
                resposta.status,
                dados
            );

            return;
        }


        await carregarNotificacoes();
        await carregarContadorNotificacoes();

    } catch (erro) {
        console.error(
            "Erro ao remover notificação:",
            erro
        );
    }
}


if (
    notificationBtn &&
    notificationPanel
    ) {

    notificationBtn.addEventListener(
        "click",
        async () => {

            await ativarAudio();

            await solicitarPermissaoNotificacao();

            const estavaFechado =
                notificationPanel.classList.contains(
                    "hidden"
                );

            notificationPanel.classList.toggle(
                "hidden"
            );

            if (estavaFechado) {
                await carregarNotificacoes();
            }
        }
    );
}


// ============================================================
// MESES
// ============================================================

const nomesMeses = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro"
];

const nomesDias = [

    "DOM",
    "SEG",
    "TER",
    "QUA",
    "QUI",
    "SEX",
    "SÁB"

];

function atualizarMesNaTela() {

    if (mesAtual) {
        mesAtual.textContent =
            nomesMeses[
                mesSelecionado
            ];
    }

    if (anoAtual) {
        anoAtual.textContent =
            anoSelecionado;
    }
}


async function atualizarMes(direcao) {

    mesSelecionado += direcao;


    if (mesSelecionado < 0) {
        mesSelecionado = 11;
        anoSelecionado--;
    }


    if (mesSelecionado > 11) {
        mesSelecionado = 0;
        anoSelecionado++;
    }


    atualizarMesNaTela();


    const dados =
        await carregarDashboard();

    if (!dados) {
        return;
    }


    renderizarDashboard(dados);
}


const mesAnteriorBtn =
    document.getElementById(
        "mesAnterior"
    );


if (mesAnteriorBtn) {
    mesAnteriorBtn.addEventListener(
        "click",
        () => atualizarMes(-1)
    );
}


const proximoMesBtn =
    document.getElementById(
        "proximoMes"
    );


if (proximoMesBtn) {
    proximoMesBtn.addEventListener(
        "click",
        () => atualizarMes(1)
    );
}


// ============================================================
// MYA - ANÁLISE
// ============================================================

const btnAnalise =
    document.getElementById(
        "btnAnalise"
    );


if (
    btnAnalise &&
    resultadoMYA
) {

    btnAnalise.addEventListener(
        "click",
        async () => {

            resultadoMYA.innerHTML =
                "<p>MYA está analisando...</p>";

            try {

                const {
                    resposta,
                    dados
                } =
                    await apiGet(
                        "/analise"
                    );


                if (!resposta.ok) {

                    console.error(
                        "Erro na análise:",
                        resposta.status,
                        dados
                    );

                    resultadoMYA.innerHTML =
                        "<p>Não foi possível gerar a análise.</p>";

                    return;
                }


                resultadoMYA.innerHTML = `
                    <h4>📊 Resumo Financeiro</h4>
                    <p>
                        ${escaparHTML(
                            dados?.analise ||
                            "A MYA não retornou uma análise."
                        )}
                    </p>
                `;

            } catch (erro) {

                console.error(
                    "Erro na análise:",
                    erro
                );

                resultadoMYA.innerHTML =
                    "<p>Erro ao gerar análise.</p>";
            }
        }
    );
}


// ============================================================
// MYA - CATEGORIAS
// ============================================================

const btnGastos =
    document.getElementById(
        "btnGastos"
    );


if (
    btnGastos &&
    resultadoMYA
    ) {

    btnGastos.addEventListener(
        "click",
        async () => {

            resultadoMYA.innerHTML =
                "<p>Analisando categorias...</p>";

            try {

                const {
                    resposta,
                    dados
                } =
                    await apiGet(
                        "/categorias"
                    );


                if (!resposta.ok) {

                    console.error(
                        "Erro nas categorias:",
                        resposta.status,
                        dados
                    );

                    resultadoMYA.innerHTML =
                        "<p>Não foi possível analisar as categorias.</p>";

                    return;
                }


                const categorias =
                    Array.isArray(
                        dados?.categorias
                    )
                        ? dados.categorias
                        : [];


                let html =
                    "<h4>📊 Categorias com maiores gastos</h4>";


                if (!categorias.length) {

                    html +=
                        "<p>Nenhuma categoria encontrada.</p>";

                } else {

                    categorias.forEach(
                        categoria => {

                            const nome =
                                categoria.categoria ||
                                "Sem categoria";

                            const valor =
                                Number(
                                    categoria.valor
                                ) || 0;


                            html += `
                                <p>
                                    <strong>
                                        ${escaparHTML(nome)}
                                    </strong>
                                    -
                                    ${formatarMoeda(valor)}
                                </p>
                            `;
                        }
                    );
                }


                resultadoMYA.innerHTML =
                    html;

            } catch (erro) {

                console.error(
                    "Erro ao analisar categorias:",
                    erro
                );

                resultadoMYA.innerHTML =
                    "<p>Erro ao analisar categorias.</p>";
            }
        }
    );
}


// ============================================================
// MYA - ECONOMIA
// ============================================================

const btnEconomia =
    document.getElementById(
        "btnEconomia"
    );


if (
    btnEconomia &&
    resultadoMYA
    ) {

    btnEconomia.addEventListener(
        "click",
        async () => {

            resultadoMYA.innerHTML =
                "<p>MYA está criando dicas...</p>";

            try {

                const {
                    resposta,
                    dados
                } =
                    await apiGet(
                        "/economia"
                    );


                if (!resposta.ok) {

                    console.error(
                        "Erro na economia:",
                        resposta.status,
                        dados
                    );

                    resultadoMYA.innerHTML =
                        "<p>Não foi possível gerar as dicas.</p>";

                    return;
                }


                resultadoMYA.innerHTML = `
                    <h4>🎯 Dicas da MYA</h4>
                    <p>
                        ${escaparHTML(
                            dados?.dicas ||
                            "A MYA não retornou dicas."
                        )}
                    </p>
                `;

            } catch (erro) {

                console.error(
                    "Erro ao gerar dicas:",
                    erro
                );

                resultadoMYA.innerHTML =
                    "<p>Erro ao gerar dicas.</p>";
            }
        }
    );
}


// ============================================================
// PAINEL DA IA
// ============================================================

const abrirIABtn =
    document.getElementById(
        "abrirIA"
    );

const fecharIABtn =
    document.getElementById(
        "fecharIA"
    );

const painelIA =
    document.getElementById(
        "painelIA"
    );


if (
    abrirIABtn &&
    painelIA
    ) {

    abrirIABtn.addEventListener(
        "click",
        () => {
            painelIA.classList.add(
                "active"
            );
        }
    );
}


if (
    fecharIABtn &&
    painelIA
    ) {

    fecharIABtn.addEventListener(
        "click",
        () => {
            painelIA.classList.remove(
                "active"
            );
        }
    );
}

// ============================================================
// ALTERAR VISUALIZAÇÃO
// ============================================================

const alterarModo = document.getElementById("alterarModo");

function aplicarModoSalvo() {

    const modo = localStorage.getItem("modoYofi");

    if (modo === "claro") {
        document.body.classList.add("modo-claro");
    }

}

aplicarModoSalvo();


alterarModo?.addEventListener("click", () => {

    document.body.classList.toggle("modo-claro");

    const modoClaro =
        document.body.classList.contains("modo-claro");

    localStorage.setItem(
        "modoYofi",
        modoClaro ? "claro" : "escuro"
    );

});

// ============================================================
// URL
// ============================================================

function salvarUrlAtual() {

    localStorage.setItem(
        "urlSalva",
        window.location.href
    );

    console.log(
        "URL salva com sucesso:",
        window.location.href
    );
}


salvarUrlAtual();

// ============================================================
// INICIALIZAÇÃO
// ============================================================
async function carregar() {
    atualizarMesNaTela();

    const dados = await carregarDash();

    if (!dados) {
        if (MYAGIF) {
            MYAGIF.classList.remove("active");
        }

        return;
    }

    renderizarDashboard(dados);

    await carregarContadorNotificacoes();

    if (MYAGIF) {
        MYAGIF.classList.remove("active");
    }
}


async function iniciarPagina() {
    // =======================================
    // Iniciando YOFI
    // =======================================

    console.log("🚀 Iniciando YOFI...");

    const autenticado = await verificarLogin();

    if (!autenticado) {
        return;
    }

    if (MYAGIF) {
        MYAGIF.classList.add("active");
    }

    carregar();

    console.log("✅ Dashboard carregado.");
}

iniciarPagina();

async function carregarCSS(caminho) {
  return new Promise((resolve, reject) => {
    // 1. Procura se já existe um CSS dinâmico de página carregado
    const cssAnterior = document.querySelector('link[data-css-pagina]');

    // Se o usuário clicou na mesma página que já está carregada, não faz nada
    if (cssAnterior && cssAnterior.getAttribute('href') === caminho) {
      resolve();
      return;
    }

    // 2. Cria o novo <link> e marca ele como CSS de página
    const novoLink = document.createElement('link');
    novoLink.rel = 'stylesheet';
    novoLink.type = 'text/css';
    novoLink.href = caminho;
    novoLink.setAttribute('data-css-pagina', 'true');

    // 3. Só remove o CSS antigo DEPOIS que o novo terminar de carregar
    novoLink.onload = () => {
      if (cssAnterior) {
        cssAnterior.remove();
      }
      resolve();
    };

    novoLink.onerror = () => {
      reject(new Error(`Falha ao carregar o CSS: ${caminho}`));
    };

    document.head.appendChild(novoLink);
  });
}


// ============================================================
// MONITORAMENTO
// ============================================================

setInterval(
    async () => {

        await carregarContadorNotificacoes();

    },
    100000
);