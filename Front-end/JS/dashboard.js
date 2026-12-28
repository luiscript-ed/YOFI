// ============================================================
// CONFIGURAÇÃO
// ============================================================


let usuario = null;
let usuarioId = null;
let dashboardAtual = null;

export let mesSelecionado = new Date().getMonth();
export let anoSelecionado = new Date().getFullYear();

let graficoCategorias = null;
let graficoEvolucao = null;

let ultimaNotificacaoId = null;
let audioPermitido = false;
let pageAtual = "";

// ============================================================
// LISTA DE IMPORTS
// ============================================================

import { carregarDashboard, inicializarDadosAPI } from "./API.js";
import { apiGet, apiDelete, formatarMoeda, escaparHTML } from "./API.js";  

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

const iaSidebar = document.querySelector(".ia-sidebar")
const buttonSidebar = document.querySelector(".button-container")
const mainContent = document.querySelector(".main-content");

const resultadoMYA = document.getElementById("myaResultado");
const MYAGIF = document.querySelector(".MYAload");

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

function atualizarTituloTopbar(titulo) {
    const elemento = document.getElementById("topbarTitle");

    if (elemento) {
        elemento.textContent = titulo;
    }
}

function atualizarAsideMya(acao) {
    if (acao==="remove") {
        iaSidebar.classList.remove("active")
        buttonSidebar.classList.remove("active")
    } else {
        iaSidebar.classList.add("active")
        buttonSidebar.classList.add("active")
    }
}

// ============================================================
// PAGINAÇÃO
// ============================================================

// RESUMO PAGE
if (buttonResumo) {
    buttonResumo.addEventListener("click", async () => {
        if (pageAtual !== "resumo") {
            pageAtual = "resumo";

            await carregarCSS("CSS/especific/dashboard.css");
            atualizarTituloTopbar("RESUMO");
            atualizarAsideMya("ativa")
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
                                        src="./Imagens-Audios/homepage/investi.png"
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
                                        src="./Imagens-Audios/homepage/carteira.png"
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
                                        src="./Imagens-Audios/homepage/corrente.png"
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
            
            await carregar();
        }
    })
};

// CONTAS PAGE
if (buttonContas) {
    buttonContas.addEventListener("click", async () => {
        if (pageAtual !== "contas") {
            pageAtual = "contas";
            await carregarCSS("CSS/especific/contas.css");

            atualizarAsideMya("remove")
            atualizarTituloTopbar("MINHAS CONTAS");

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
            
            const { iniciarContas } = await import("./especifics/contas.js");
            await iniciarContas();
        }
    })
};

// CARTÕES PAGE
if (buttonCartoes) {
    buttonCartoes.addEventListener("click", async () => {
        if (pageAtual !== "cartoes") {
            pageAtual = "cartoes";

            await carregarCSS("CSS/especific/cartoes.css");
            atualizarTituloTopbar("MEUS CARTÕES");
            atualizarAsideMya("remove")

            mainContent.innerHTML = `<section class="page-header">

                        <div>

                            <span class="page-eyebrow">
                                FINANÇAS
                            </span>

                            <h1>
                                Meus cartões
                            </h1>

                            <p>
                                Controle seus limites, acompanhe seus gastos e consulte suas faturas.
                            </p>

                        </div>

                    </section>


                    <!-- ================================================= -->
                    <!-- FORMULÁRIO -->
                    <!-- ================================================= -->

                    <section class="card-form-section">

                        <div class="section-header">

                            <div>

                                <h2 id="formTitulo">
                                    Adicionar cartão
                                </h2>

                                <p>
                                    Cadastre seus cartões de crédito para acompanhar seus gastos.
                                </p>

                            </div>

                        </div>


                        <form
                            id="cartaoForm"
                            class="card-form"
                        >

                            <input
                                type="hidden"
                                id="cartaoId"
                            >


                            <div class="form-group form-group-wide">

                                <label for="nomeCartao">
                                    Nome do cartão
                                </label>

                                <input
                                    type="text"
                                    id="nomeCartao"
                                    placeholder="Ex.: Nubank Platinum"
                                    required
                                >

                            </div>


                            <div class="form-group">

                                <label for="bancoCartao">
                                    Banco / instituição
                                </label>

                                <input
                                    type="text"
                                    id="bancoCartao"
                                    placeholder="Ex.: Nubank"
                                    required
                                >

                            </div>


                            <div class="form-group">

                                <label for="limiteCartao">
                                    Limite
                                </label>

                                <div class="money-input">

                                    <span>
                                        R$
                                    </span>

                                    <input
                                        type="number"
                                        id="limiteCartao"
                                        min="0"
                                        step="0.01"
                                        value="0"
                                        required
                                    >

                                </div>

                            </div>


                            <div class="form-group">

                                <label for="diaFechamento">
                                    Dia de fechamento
                                </label>

                                <input
                                    type="number"
                                    id="diaFechamento"
                                    min="1"
                                    max="31"
                                    placeholder="Ex.: 10"
                                    required
                                >

                            </div>


                            <div class="form-group">

                                <label for="diaVencimento">
                                    Dia de vencimento
                                </label>

                                <input
                                    type="number"
                                    id="diaVencimento"
                                    min="1"
                                    max="31"
                                    placeholder="Ex.: 17"
                                    required
                                >

                            </div>


                            <div class="form-actions">

                                <button
                                    type="submit"
                                    id="salvarCartao"
                                    class="primary-btn"
                                >
                                    Adicionar cartão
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

                    <section class="card-summary">

                        <div class="summary-card">

                            <span>
                                Cartões cadastrados
                            </span>

                            <strong id="totalCartoes">
                                0
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Limite total
                            </span>

                            <strong id="limiteTotal">
                                R$ 0,00
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Total utilizado
                            </span>

                            <strong id="utilizadoTotal">
                                R$ 0,00
                            </strong>

                        </div>


                        <div class="summary-card">

                            <span>
                                Limite disponível
                            </span>

                            <strong id="disponivelTotal">
                                R$ 0,00
                            </strong>

                        </div>

                    </section>


                    <!-- ================================================= -->
                    <!-- CARTÕES -->
                    <!-- ================================================= -->

                    <section class="cards-section">

                        <div class="section-header">

                            <div>

                                <h2>
                                    Meus cartões
                                </h2>

                                <p>
                                    Acompanhe o limite e os gastos de cada cartão.
                                </p>

                            </div>

                        </div>


                        <div
                            id="cartoesList"
                            class="cards-grid"
                        >

                            <div class="empty-state">
                                Carregando cartões...
                            </div>

                        </div>

                    </section>`

            const { iniciarCartoes } = await import("./especifics/cartoes.js");
            
            await iniciarCartoes();
        }
    })
};

// TRANSAÇÕES PAGE
if (buttonTransacoes) {
    buttonTransacoes.addEventListener("click", async () => {
        if (pageAtual !== "transacoes") {
            pageAtual = "transacoes";

            await carregarCSS("CSS/especific/transacoes.css");
            atualizarTituloTopbar("TRANSAÇÕES");
            atualizarAsideMya("remove")

            mainContent.innerHTML = ` <main class="movimentacao-container">

                            <header class="movimentacao-header">
                                <h1 id="tituloFormulario">Nova movimentação</h1>
                                <p id="subtituloFormulario">Registre sua movimentação financeira.</p>
                            </header>


                            <!-- DESPESAS -->

                            <div id="gastos" class="display-on">

                                <form id="gastosForm" class="movimentacao-form">

                                    <div class="campo valor-campo">
                                        <label for="valorGasto">VALOR</label>
                                        <div class="valor-input">
                                            <span>R$</span>
                                            <input type="number" id="valorGasto" name="valor" placeholder="0,00" min="0" step="0.01" inputmode="decimal" required>
                                        </div>
                                    </div>

                                    <div class="campo">
                                        <label for="categoriaGasto">CATEGORIA</label>
                                        <select id="categoriaGasto" name="categoria" required>
                                            <option value="">Escolha uma Categoria</option>
                                            <option value="alimentacao">ALIMENTAÇÃO</option>
                                            <option value="transporte">TRANSPORTE</option>
                                            <option value="moradia">MORADIA</option>
                                            <option value="lazer">LAZER</option>
                                            <option value="saude">SAÚDE</option>
                                            <option value="educacao">EDUCAÇÃO</option>
                                            <option value="compras">COMPRAS</option>
                                            <option value="assinaturas">ASSINATURAS</option>
                                            <option value="outros">OUTROS</option>
                                        </select>
                                    </div>

                                    <div class="campo">
                                        <label for="contaCartaoGasto">Conta ou Cartão</label>
                                        <select id="contaCartaoGasto" name="conta_cartao" required>
                                            <option value="">Selecione uma conta ou cartão</option>
                                        </select>
                                    </div>

                                    <div class="campo">
                                        <label for="descricaoGasto">Descrição <span class="opcional">opcional</span></label>
                                        <input type="text" id="descricaoGasto" name="descricao" placeholder="Ex: almoço, mercado, aluguel...">
                                    </div>

                                    <div class="campo">
                                        <label for="dataGasto">Data</label>
                                        <input type="date" id="dataGasto" name="data" required>
                                    </div>

                                    <button type="submit" id="btnGasto" name="acao" value="enviar" class="botao-salvar">Confirmar</button>

                                </form>

                            </div>

                            <!-- =========================================================
                                CUSTOS RECORRENTES
                                ========================================================= -->

                            <div id="custos" class="display">

                                <form id="custosForm" class="movimentacao-form">

                                    <div class="campo valor-campo">

                                        <label for="valorCusto">
                                            VALOR
                                        </label>

                                        <div class="valor-input">
                                            <span>R$</span>

                                            <input
                                                type="number"
                                                id="valorCusto"
                                                name="valor"
                                                placeholder="0,00"
                                                min="0"
                                                step="0.01"
                                                inputmode="decimal"
                                                required
                                            >
                                        </div>

                                    </div>


                                    <div class="campo">

                                        <label for="categoriaCusto">
                                            CATEGORIA
                                        </label>

                                        <select
                                            id="categoriaCusto"
                                            name="categoria"
                                            required
                                        >
                                            <option value="">
                                                Escolha uma Categoria
                                            </option>

                                            <option value="alimentacao">
                                                ALIMENTAÇÃO
                                            </option>

                                            <option value="transporte">
                                                TRANSPORTE
                                            </option>

                                            <option value="moradia">
                                                MORADIA
                                            </option>

                                            <option value="lazer">
                                                LAZER
                                            </option>

                                            <option value="saude">
                                                SAÚDE
                                            </option>

                                            <option value="educacao">
                                                EDUCAÇÃO
                                            </option>

                                            <option value="compras">
                                                COMPRAS
                                            </option>

                                            <option value="assinaturas">
                                                ASSINATURAS
                                            </option>

                                            <option value="outros">
                                                OUTROS
                                            </option>

                                        </select>

                                    </div>


                                    <div class="campo">

                                        <label for="contaCartaoCusto">
                                            Conta ou Cartão
                                        </label>

                                        <select
                                            id="contaCartaoCusto"
                                            name="conta_cartao"
                                            required
                                        >
                                            <option value="">
                                                Selecione uma conta ou cartão
                                            </option>
                                        </select>

                                    </div>


                                    <div class="campo">

                                        <label for="descricaoCusto">
                                            Descrição
                                            <span class="opcional">
                                                opcional
                                            </span>
                                        </label>

                                        <input
                                            type="text"
                                            id="descricaoCusto"
                                            name="descricao"
                                            placeholder="Ex: aluguel, Netflix, academia..."
                                        >

                                    </div>


                                    <!-- FREQUÊNCIA -->

                                    <div class="campo">

                                        <label for="frequenciaCusto">
                                            FREQUÊNCIA
                                        </label>

                                        <select
                                            id="frequenciaCusto"
                                            name="frequencia"
                                            required
                                        >

                                            <option value="">
                                                Escolha a frequência
                                            </option>

                                            <option value="mensal">
                                                Todo mês
                                            </option>

                                            <option value="anual">
                                                Uma vez por ano
                                            </option>

                                        </select>

                                    </div>


                                    <!-- DATAS MENSAIS -->

                                    <div
                                        id="datasMensaisCusto"
                                        class="recorrencia-box"
                                    >

                                        <div class="recorrencia-header">

                                            <strong>
                                                Dias de cobrança
                                            </strong>

                                            <span>
                                                Até 5 ocorrências por mês
                                            </span>

                                        </div>


                                        <div class="datas-recorrencia">

                                            <div class="campo">

                                                <label for="diaCusto1">
                                                    1º dia
                                                </label>

                                                <input
                                                    type="number"
                                                    id="diaCusto1"
                                                    name="dias[]"
                                                    min="1"
                                                    max="31"
                                                    placeholder="Ex: 5"
                                                >

                                            </div>


                                            <div class="campo">

                                                <label for="diaCusto2">
                                                    2º dia
                                                </label>

                                                <input
                                                    type="number"
                                                    id="diaCusto2"
                                                    name="dias[]"
                                                    min="1"
                                                    max="31"
                                                    placeholder="Opcional"
                                                >

                                            </div>


                                            <div class="campo">

                                                <label for="diaCusto3">
                                                    3º dia
                                                </label>

                                                <input
                                                    type="number"
                                                    id="diaCusto3"
                                                    name="dias[]"
                                                    min="1"
                                                    max="31"
                                                    placeholder="Opcional"
                                                >

                                            </div>


                                            <div class="campo">

                                                <label for="diaCusto4">
                                                    4º dia
                                                </label>

                                                <input
                                                    type="number"
                                                    id="diaCusto4"
                                                    name="dias[]"
                                                    min="1"
                                                    max="31"
                                                    placeholder="Opcional"
                                                >

                                            </div>


                                            <div class="campo">

                                                <label for="diaCusto5">
                                                    5º dia
                                                </label>

                                                <input
                                                    type="number"
                                                    id="diaCusto5"
                                                    name="dias[]"
                                                    min="1"
                                                    max="31"
                                                    placeholder="Opcional"
                                                >

                                            </div>

                                        </div>

                                    </div>


                                    <!-- DATA ANUAL -->

                                    <div
                                        id="dataAnualCusto"
                                        class="recorrencia-box"
                                        style="display: none;"
                                    >

                                        <div class="campo">

                                            <label for="dataAnual">
                                                DATA DA COBRANÇA
                                            </label>

                                            <input
                                                type="date"
                                                id="dataAnual"
                                                name="data_anual"
                                            >

                                        </div>

                                    </div>


                                    <!-- INÍCIO -->

                                    <div class="campo">

                                        <label for="inicioCusto">
                                            COMEÇA EM
                                        </label>

                                        <input
                                            type="date"
                                            id="inicioCusto"
                                            name="data_inicio"
                                            required
                                        >

                                    </div>


                                    <!-- FIM -->

                                    <div class="campo">

                                        <label for="fimCusto">
                                            TERMINA EM
                                            <span class="opcional">
                                                opcional
                                            </span>
                                        </label>

                                        <input
                                            type="date"
                                            id="fimCusto"
                                            name="data_fim"
                                        >

                                    </div>


                                    <button
                                        type="submit"
                                        id="btnCusto"
                                        name="acao"
                                        value="enviar"
                                        class="botao-salvar"
                                    >
                                        Confirmar custo
                                    </button>

                                </form>

                            </div>


                            <!-- =========================================================
                                TRANSAÇÕES RESERVADAS
                                ========================================================= -->

                            <div id="reservados" class="display">

                                <form
                                    id="reservadosForm"
                                    class="movimentacao-form"
                                >

                                    <div class="campo">

                                        <label for="tipoReservado">
                                            TIPO
                                        </label>

                                        <select
                                            id="tipoReservado"
                                            name="tipo"
                                            required
                                        >

                                            <option value="">
                                                Escolha o tipo
                                            </option>

                                            <option value="gasto">
                                                DESPESA
                                            </option>

                                            <option value="ganho">
                                                ENTRADA
                                            </option>

                                        </select>

                                    </div>


                                    <div class="campo valor-campo">

                                        <label for="valorReservado">
                                            VALOR
                                        </label>

                                        <div class="valor-input">

                                            <span>R$</span>

                                            <input
                                                type="number"
                                                id="valorReservado"
                                                name="valor"
                                                placeholder="0,00"
                                                min="0"
                                                step="0.01"
                                                inputmode="decimal"
                                                required
                                            >

                                        </div>

                                    </div>


                                    <div class="campo">

                                        <label for="categoriaReservado">
                                            CATEGORIA
                                        </label>

                                        <select
                                            id="categoriaReservado"
                                            name="categoria"
                                            required
                                        >

                                            <option value="">
                                                Escolha uma Categoria
                                            </option>

                                            <option value="alimentacao">
                                                ALIMENTAÇÃO
                                            </option>

                                            <option value="transporte">
                                                TRANSPORTE
                                            </option>

                                            <option value="moradia">
                                                MORADIA
                                            </option>

                                            <option value="lazer">
                                                LAZER
                                            </option>

                                            <option value="saude">
                                                SAÚDE
                                            </option>

                                            <option value="educacao">
                                                EDUCAÇÃO
                                            </option>

                                            <option value="compras">
                                                COMPRAS
                                            </option>

                                            <option value="assinaturas">
                                                ASSINATURAS
                                            </option>

                                            <option value="salario">
                                                SALÁRIO
                                            </option>

                                            <option value="freelance">
                                                FREELANCE
                                            </option>

                                            <option value="investimentos">
                                                INVESTIMENTOS
                                            </option>

                                            <option value="presente">
                                                PRESENTE
                                            </option>

                                            <option value="reembolso">
                                                REEMBOLSO
                                            </option>

                                            <option value="outros">
                                                OUTROS
                                            </option>

                                        </select>

                                    </div>


                                    <div class="campo">

                                        <label for="contaCartaoReservado">
                                            Conta ou Cartão
                                        </label>

                                        <select
                                            id="contaCartaoReservado"
                                            name="conta_cartao"
                                            required
                                        >

                                            <option value="">
                                                Selecione uma conta ou cartão
                                            </option>

                                        </select>

                                    </div>


                                    <div class="campo">

                                        <label for="descricaoReservado">
                                            Descrição
                                            <span class="opcional">
                                                opcional
                                            </span>
                                        </label>

                                        <input
                                            type="text"
                                            id="descricaoReservado"
                                            name="descricao"
                                            placeholder="Ex: compra do notebook..."
                                        >

                                    </div>


                                    <div class="campo">

                                        <label for="dataReservado">
                                            DATA DA TRANSAÇÃO
                                        </label>

                                        <input
                                            type="date"
                                            id="dataReservado"
                                            name="data"
                                            required
                                        >

                                    </div>


                                    <button
                                        type="submit"
                                        id="btnReservado"
                                        name="acao"
                                        value="enviar"
                                        class="botao-salvar"
                                    >
                                        Reservar transação
                                    </button>

                                </form>

                            </div>
                            
                            <!-- ENTRADAS -->

                            <div id="ganhos" class="display">

                                <form id="ganhosForm" class="movimentacao-form">

                                    <div class="campo valor-campo">
                                        <label for="valorGanho">VALOR</label>
                                        <div class="valor-input">
                                            <span>R$</span>
                                            <input type="number" id="valorGanho" name="valor" placeholder="0,00" min="0" step="0.01" inputmode="decimal" required>
                                        </div>
                                    </div>

                                    <div class="campo">
                                        <label for="categoriaGanho">CATEGORIA</label>
                                        <select id="categoriaGanho" name="categoria" required>
                                            <option value="">Escolha uma Categoria</option>
                                            <option value="salario">SALÁRIO</option>
                                            <option value="freelance">FREELANCE</option>
                                            <option value="investimentos">INVESTIMENTOS</option>
                                            <option value="presente">PRESENTE</option>
                                            <option value="reembolso">REEMBOLSO</option>
                                            <option value="beneficios">BENEFÍCIOS</option>
                                            <option value="vendas">VENDAS</option>
                                            <option value="servicos">SERVIÇOS</option>
                                            <option value="outros">OUTROS</option>
                                        </select>
                                    </div>

                                    <div class="campo">
                                        <label for="contaCartaoGanho">Conta</label>
                                        <select id="contaCartaoGanho" name="conta_cartao" required>
                                            <option value="">Selecione uma conta</option>
                                        </select>
                                    </div>

                                    <div class="campo">
                                        <label for="descricaoGanho">Descrição <span class="opcional">opcional</span></label>
                                        <input type="text" id="descricaoGanho" name="descricao" placeholder="Ex: salário, freelance, reembolso...">
                                    </div>

                                    <div class="campo">
                                        <label for="dataGanho">Data</label>
                                        <input type="date" id="dataGanho" name="data" required>
                                    </div>

                                    <button type="submit" id="btnGanho" name="acao" value="enviar" class="botao-salvar">Confirmar</button>

                                </form>

                            </div>


                            <!-- MOVIMENTAÇÕES -->

                            <div id="movimentacao" class="display">

                                <form id="movimentacaoForm" class="movimentacao-form">

                                    <div class="campo valor-campo">
                                        <label for="valorMovimentacao">VALOR</label>
                                        <div class="valor-input">
                                            <span>R$</span>
                                            <input type="number" id="valorMovimentacao" name="valor" placeholder="0,00" min="0" step="0.01" inputmode="decimal" required>
                                        </div>
                                    </div>

                                    <div class="movimentacao-origem-destino">

                                        <div class="campo">
                                            <label for="origem">Origem</label>
                                            <select id="origem" name="origem" required>
                                                <option value="">De onde sai?</option>
                                            </select>
                                        </div>

                                        <div class="campo">
                                            <label for="destino">Destino</label>
                                            <select id="destino" name="destino" required>
                                                <option value="">Para onde vai?</option>
                                            </select>
                                        </div>

                                    </div>

                                    <div class="campo">
                                        <label for="descricaoMovimentacao">Descrição <span class="opcional">opcional</span></label>
                                        <input type="text" id="descricaoMovimentacao" name="descricao" placeholder="Ex: transferência entre contas...">
                                    </div>

                                    <div class="campo">
                                        <label for="dataMovimentacao">Data</label>
                                        <input type="date" id="dataMovimentacao" name="data" required>
                                    </div>

                                    <button type="submit" id="btnMovimentacao" name="acao" value="enviar" class="botao-salvar">Confirmar</button>

                                </form>

                            </div>

                            
                        </main>


                    <!-- NAVEGAÇÃO INFERIOR -->
                    <footer class="categoria-footer">

                        <div class="categoria-container">

                            <button type="button" data-id="gastos" name="categoriaGastos" value="gasto" class="categoria-btn ativo">
                                <span class="categoria-titulo">Despesas</span>
                                <span class="categoria-descricao">Seus Gastos</span>
                            </button>

                            <button type="button" data-id="custos" name="categoriaCustos" value="custo" class="categoria-btn">
                                <span class="categoria-titulo">Custos</span>
                                <span class="categoria-descricao">Seus Custos</span>
                            </button>

                            <button type="button" data-id="reservados" name="categoriaReservados" value="reservado" class="categoria-btn">
                                <span class="categoria-titulo">Reservados</span>
                                <span class="categoria-descricao">Seu dinheiro Reservado</span>
                            </button>

                            <button type="button" data-id="ganhos" name="categoriaEntrada" value="entrada" class="categoria-btn">
                                <span class="categoria-titulo">Entradas</span>
                                <span class="categoria-descricao">Seus Ganhos</span>
                            </button>

                            <button type="button" data-id="movimentacao" name="categoriaTransacao" value="transacao" class="categoria-btn">
                                <span class="categoria-titulo">Movimentações</span>
                                <span class="categoria-descricao">Transações Entre Bancos</span>
                            </button>

                        </div>

                    </footer>`

            const { iniciarTransacoes } = await import("./especifics/forms.js");
            
            await iniciarTransacoes();
        }
    })
};

// PREVISÃO PAGE
if (buttonPrevisao) {
    buttonPrevisao.addEventListener("click", async () => {
        if (pageAtual !== "previsao") {
            pageAtual = "previsao";

            await carregarCSS("CSS/especific/previsao.css");
            atualizarAsideMya("remove")

            atualizarTituloTopbar("PREVISÕES");
            mainContent.innerHTML = `    <!-- ===================================================== -->
                <!-- AQUI É ONDE FICARÁ AS PREVISÕES FINANCEIRAS -->
                <!-- ===================================================== -->`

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
            atualizarTituloTopbar("MEUS OBJETIVOS");
            atualizarAsideMya("remove")

            mainContent.innerHTML = 
                        `<section class="page-header">

                            <div>

                                <span class="page-eyebrow">
                                    PLANEJAR
                                </span>

                                <h1>
                                    Meus objetivos
                                </h1>

                                <p>
                                    Transforme seus planos em metas e acompanhe seu progresso.
                                </p>

                            </div>

                        </section>


                        <!-- ================================================= -->
                        <!-- FORMULÁRIO -->
                        <!-- ================================================= -->

                        <section class="goal-form-section">

                            <div class="section-header">

                                <div>

                                    <h2 id="formTitulo">
                                        Criar objetivo
                                    </h2>

                                    <p>
                                        Defina uma meta, um valor e um prazo para alcançá-la.
                                    </p>

                                </div>

                            </div>


                            <form
                                id="objetivoForm"
                                class="goal-form"
                            >

                                <input
                                    type="hidden"
                                    id="objetivoId"
                                >


                                <div class="form-group form-group-wide">

                                    <label for="nomeObjetivo">
                                        Nome do objetivo
                                    </label>

                                    <input
                                        type="text"
                                        id="nomeObjetivo"
                                        placeholder="Ex.: Viajar para a Europa"
                                        required
                                    >

                                </div>


                                <div class="form-group">

                                    <label for="tipoObjetivo">
                                        Tipo
                                    </label>

                                    <select
                                        id="tipoObjetivo"
                                        required
                                    >

                                        <option value="">
                                            Selecione
                                        </option>

                                        <option value="viagem">
                                            Viagem
                                        </option>

                                        <option value="compra">
                                            Compra
                                        </option>

                                        <option value="reserva">
                                            Reserva de emergência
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

                                    <label for="valorMeta">
                                        Valor da meta
                                    </label>

                                    <div class="money-input">

                                        <span>
                                            R$
                                        </span>

                                        <input
                                            type="number"
                                            id="valorMeta"
                                            min="0.01"
                                            step="0.01"
                                            placeholder="0,00"
                                            required
                                        >

                                    </div>

                                </div>


                                <div class="form-group">

                                    <label for="valorAtual">
                                        Valor atual
                                    </label>

                                    <div class="money-input">

                                        <span>
                                            R$
                                        </span>

                                        <input
                                            type="number"
                                            id="valorAtual"
                                            min="0"
                                            step="0.01"
                                            value="0"
                                            required
                                        >

                                    </div>

                                </div>


                                <div class="form-group">

                                    <label for="prazo">
                                        Prazo
                                    </label>

                                    <input
                                        type="date"
                                        id="prazo"
                                        required
                                    >

                                </div>


                                <div class="form-actions">

                                    <button
                                        type="submit"
                                        id="salvarObjetivo"
                                        class="primary-btn"
                                    >
                                        Criar objetivo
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

                        <section class="goal-summary">

                            <div class="summary-card">

                                <span>
                                    Objetivos cadastrados
                                </span>

                                <strong id="totalObjetivos">
                                    0
                                </strong>

                            </div>


                            <div class="summary-card">

                                <span>
                                    Meta total
                                </span>

                                <strong id="metaTotal">
                                    R$ 0,00
                                </strong>

                            </div>


                            <div class="summary-card">

                                <span>
                                    Valor acumulado
                                </span>

                                <strong id="valorAtualTotal">
                                    R$ 0,00
                                </strong>

                            </div>


                            <div class="summary-card">

                                <span>
                                    Progresso geral
                                </span>

                                <strong id="progressoGeral">
                                    0%
                                </strong>

                            </div>

                        </section>


                        <!-- ================================================= -->
                        <!-- OBJETIVOS -->
                        <!-- ================================================= -->

                        <section class="goals-section">

                            <div class="section-header">

                                <div>

                                    <h2>
                                        Meus objetivos
                                    </h2>

                                    <p>
                                        Acompanhe o progresso das suas metas financeiras.
                                    </p>

                                </div>

                            </div>


                            <div
                                id="objetivosList"
                                class="goals-grid"
                            >

                                <div class="empty-state">
                                    Carregando objetivos...
                                </div>

                            </div>

                        </section>`

            const { iniciarObjetivos } =
                await import("./especifics/objetivos.js");

            await iniciarObjetivos();
        }
    })
};

// ORÇAMENTO PAGE
if (buttonOrcamentos) {
    buttonOrcamentos.addEventListener("click", async () => {
        if (pageAtual !== "orcamento") {
            pageAtual = "orcamento";
            await carregarCSS("CSS/especific/orcamentos.css");
            atualizarTituloTopbar("MEUS ORÇAMENTOS");

            atualizarAsideMya("remove")
            mainContent.innerHTML = `<!-- CABEÇALHO -->

                        <section class="page-header">

                            <div>

                                <span class="page-eyebrow">
                                    PLANEJAR
                                </span>

                                <h1>
                                    Orçamentos
                                </h1>

                                <p>
                                    Defina limites para seus gastos e acompanhe seu desempenho.
                                </p>

                            </div>

                        </section>


                        <!-- ================================================= -->
                        <!-- FORMULÁRIO -->
                        <!-- ================================================= -->

                        <section class="budget-form-section">

                            <div class="section-header">

                                <div>

                                    <h2 id="formTitulo">
                                        Criar orçamento
                                    </h2>

                                    <p>
                                        Defina quanto você pretende gastar em uma categoria.
                                    </p>

                                </div>

                            </div>


                            <form
                                id="orcamentoForm"
                                class="budget-form"
                            >

                                <input
                                    type="hidden"
                                    id="orcamentoId"
                                >


                                <div class="form-group">

                                    <label for="categoria">
                                        Categoria
                                    </label>

                                    <input
                                        type="text"
                                        id="categoria"
                                        placeholder="Ex.: Alimentação"
                                        required
                                    >

                                </div>


                                <div class="form-group">

                                    <label for="limite">
                                        Limite
                                    </label>

                                    <div class="money-input">

                                        <span>
                                            R$
                                        </span>

                                        <input
                                            type="number"
                                            id="limite"
                                            min="0.01"
                                            step="0.01"
                                            placeholder="0,00"
                                            required
                                        >

                                    </div>

                                </div>


                                <div class="form-group">

                                    <label for="mes">
                                        Mês
                                    </label>

                                    <select id="mes" required>

                                        <option value="1">
                                            Janeiro
                                        </option>

                                        <option value="2">
                                            Fevereiro
                                        </option>

                                        <option value="3">
                                            Março
                                        </option>

                                        <option value="4">
                                            Abril
                                        </option>

                                        <option value="5">
                                            Maio
                                        </option>

                                        <option value="6">
                                            Junho
                                        </option>

                                        <option value="7">
                                            Julho
                                        </option>

                                        <option value="8">
                                            Agosto
                                        </option>

                                        <option value="9">
                                            Setembro
                                        </option>

                                        <option value="10">
                                            Outubro
                                        </option>

                                        <option value="11">
                                            Novembro
                                        </option>

                                        <option value="12">
                                            Dezembro
                                        </option>

                                    </select>

                                </div>


                                <div class="form-group">

                                    <label for="ano">
                                        Ano
                                    </label>

                                    <input
                                        type="number"
                                        id="ano"
                                        min="2000"
                                        required
                                    >

                                </div>


                                <div class="form-actions">

                                    <button
                                        type="submit"
                                        id="salvarOrcamento"
                                        class="primary-btn"
                                    >
                                        Criar orçamento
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

                        <section class="budget-summary">

                            <div class="summary-card">

                                <span>
                                    Orçamentos cadastrados
                                </span>

                                <strong id="totalOrcamentos">
                                    0
                                </strong>

                            </div>


                            <div class="summary-card">

                                <span>
                                    Limite total
                                </span>

                                <strong id="limiteTotal">
                                    R$ 0,00
                                </strong>

                            </div>


                            <div class="summary-card">

                                <span>
                                    Gasto total
                                </span>

                                <strong id="gastoTotal">
                                    R$ 0,00
                                </strong>

                            </div>


                            <div class="summary-card">

                                <span>
                                    Disponível
                                </span>

                                <strong id="disponivelTotal">
                                    R$ 0,00
                                </strong>

                            </div>

                        </section>


                        <!-- ================================================= -->
                        <!-- LISTA DE ORÇAMENTOS -->
                        <!-- ================================================= -->

                        <section class="budgets-section">

                            <div class="section-header">

                                <div>

                                    <h2>
                                        Meus orçamentos
                                    </h2>

                                    <p>
                                        Acompanhe o quanto já foi utilizado em cada categoria.
                                    </p>

                                </div>

                            </div>


                            <div
                                id="orcamentosList"
                                class="budgets-grid"
                            >

                                <div
                                    id="loadingOrcamentos"
                                    class="empty-state"
                                >
                                    Carregando orçamentos...
                                </div>

                            </div>

                </section>`

            const { iniciarOrcamentos } =
                await import("./especifics/orcamentos.js");

            await iniciarOrcamentos();
        }
    })
};

// COFRINHO PAGE
if (buttonCofrinho) {
    buttonCofrinho.addEventListener("click", async () => {
        if (pageAtual !== "cofrinho") {
            pageAtual = "cofrinho";
            await carregarCSS("CSS/especific/porquinho.css");

            atualizarAsideMya("remove")
            atualizarTituloTopbar("MEU COFRINHO");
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
            atualizarTituloTopbar("MYA");

            atualizarAsideMya("remove")
            mainContent.innerHTML = `
                  <div class="containerMya" id="myaPage">

                    <h1 class="title">MYA</h1>

                    <p class="mya-subtitle">
                        Sua assistente financeira. Pergunte, planeje e entenda melhor seu dinheiro.
                    </p>

                    <!-- =====================================================
                        ÁREA INICIAL DA MYA
                        ===================================================== -->
                    <div class="mya-suggestions" id="myaSuggestions">

                        <!-- PROMPTS PRONTOS -->
                        <div class="prompt-list">

                            <button type="button" class="prompt-card"
                                data-prompt="Analise meus gastos e me diga onde estou gastando mais.">
                                <span>📊</span>
                                <span>Analisar meus gastos</span>
                            </button>

                            <button type="button" class="prompt-card"
                                data-prompt="Me ajude a criar um orçamento mensal com base nas minhas finanças.">
                                <span>💰</span>
                                <span>Criar um orçamento</span>
                            </button>

                            <button type="button" class="prompt-card"
                                data-prompt="Como posso organizar melhor minhas finanças este mês?">
                                <span>📅</span>
                                <span>Organizar meu mês</span>
                            </button>

                            <button type="button" class="prompt-card"
                                data-prompt="Me ajude a planejar uma meta financeira.">
                                <span>🎯</span>
                                <span>Planejar uma meta</span>
                            </button>

                            <button type="button" class="prompt-card"
                                data-prompt="Quero economizar dinheiro. Me dê algumas estratégias com base nas minhas finanças.">
                                <span>💡</span>
                                <span>Como economizar?</span>
                            </button>

                        </div>

                    </div>

                        <!-- =====================================================
                            CHAT
                            ===================================================== -->
                    <div class="chat-container" id="chatContainer"></div>

                        <!-- PREVIEW DA IMAGEM -->
                        <div id="imagePreview" class="image-preview hidden">
                            <div class="image-preview-content">

                                <img
                                    id="imagePreviewImg"
                                    src=""
                                    alt="Imagem selecionada"
                                >

                                <div class="image-preview-info">
                                    <span id="imagePreviewName">
                                        Imagem selecionada
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    id="removeImageBtn"
                                    class="remove-image-btn"
                                    aria-label="Remover imagem"
                                >
                                    ×
                                </button>

                            </div> 
                        </div>

                        <!-- =====================================================
                            INPUT DA MYA
                            ===================================================== -->
                        <div class="wrapper-gemini">

                            <form class="chat-form" id="chatForm">

                                <button
                                    type="button"
                                    class="buttonUpload"
                                    aria-label="Enviar imagem"
                                >
                                    <img
                                        src="./Imagens-Audios/homepage/uploadFile.png"
                                        alt="Upload"
                                    >
                                </button>

                                <input
                                    type="text"
                                    id="userInput"
                                    class="input-text"
                                    placeholder="Digite sua mensagem:"
                                    required
                                    autocomplete="on"
                                >

                                <input
                                    type="file"
                                    id="imageInput"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    hidden
                                >
                                
                                <button
                                    type="button"
                                    id="buttonAudo"
                                    class="buttonAudio"
                                    aria-label="Enviar imagem"
                                >
                                    <img
                                        id="imageAudio"
                                        src="./Imagens-Audios/homepage/microfone.png"
                                        alt="Upload"
                                        class="imgAudio"
                                    >
                                </button>

                                <button
                                    type="submit"
                                    class="buttonMya"
                                >
                                    <p>⮝</p>
                                </button>

                            </form>

                        </div>

                        <!-- =====================================================
                            CARDS FINANCEIROS
                            ===================================================== -->
                        <div class="finance-cards" id="financeCards">

                            <article class="finance-card">

                                <div class="finance-card-icon">
                                    📊
                                </div>

                                <h3>Controle financeiro</h3>

                                <p>
                                    Entenda seus gastos, receitas e descubra
                                    como está sua vida financeira.
                                </p>

                                <button
                                    type="button"
                                    class="finance-card-prompt"
                                    data-prompt="Analise minha situação financeira e me diga os principais pontos que devo observar."
                                >
                                    Perguntar à MYA →
                                </button>

                            </article>


                            <article class="finance-card">

                                <div class="finance-card-icon">
                                    💳
                                </div>

                                <h3>Gastos e orçamento</h3>

                                <p>
                                    Descubra onde seu dinheiro está indo
                                    e encontre maneiras de organizar seu orçamento.
                                </p>

                                <button
                                    type="button"
                                    class="finance-card-prompt"
                                    data-prompt="Analise meus gastos e sugira como posso organizar melhor meu orçamento."
                                >
                                    Perguntar à MYA →
                                </button>

                            </article>


                            <article class="finance-card">

                                <div class="finance-card-icon">
                                    🎯
                                </div>

                                <h3>Metas financeiras</h3>

                                <p>
                                    Planeje objetivos, organize suas economias
                                    e acompanhe sua evolução financeira.
                                </p>

                                <button
                                    type="button"
                                    class="finance-card-prompt"
                                    data-prompt="Me ajude a criar um plano para alcançar uma meta financeira."
                                >
                                    Perguntar à MYA →
                                </button>

                            </article>

                        </div>

                    </div>`

            await import("./especifics/MYA.js");
        }
    })
};

// GRAFICOS PAGE
if (buttonGraficos) {
    buttonGraficos.addEventListener("click", async () => {
        if (pageAtual !== "graficos") {
            pageAtual = "graficos";
            await carregarCSS("CSS/especific/grafico.css");
            atualizarTituloTopbar("GRÁFICOS");

            atualizarAsideMya("remove")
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

            atualizarTituloTopbar("CATEGORIAS");
            mainContent.innerHTML = ``

            atualizarAsideMya("remove")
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
            atualizarTituloTopbar("CALENDÁRIO");
            atualizarAsideMya("remove")

            mainContent.innerHTML = ` 
                    <!-- ===================================================== -->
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

            const { iniciarCalendario } = await import("./especifics/calend.js");
            await iniciarCalendario();
            
        }
    })
};

// CONQUISTAS PAGE
if (buttonConquistas) {
    buttonConquistas.addEventListener("click", async() => {
        if (pageAtual !== "conquistas") {
            pageAtual = "conquistas";
            await carregarCSS("CSS/especific/conquistas.css");

            atualizarAsideMya("remove")
            atualizarTituloTopbar("CONQUISTAS");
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
            atualizarTituloTopbar("INTEGRAÇÕES");
            atualizarAsideMya("remove")

            mainContent.innerHTML = `   
                        <!-- Título principal do trecho -->
                            <header class="page-header">
                                <h1>Importação e exportação</h1>
                                <p>Gerencie seus dados financeiros</p>
                            </header>

                            <div class="sections">
                                
                                <!-- CARD IMPORTAR -->
                                <section class="card-section">
                                <div class="card-header">
                                    <h2>IMPORTAR DADOS</h2>
                                    <p>Importe seus dados para o YOFI de forma rápida.</p>
                                </div>

                                <div class="card-body">
                                    <div class="file-upload-box">
                                    <label for="fileInput" class="file-label">
                                        <span class="icon">📄</span>
                                        <span>Escolher arquivo</span>
                                    </label>
                                    <input type="file" id="fileInput" accept=".csv, .ofx" hidden />
                                    </div>

                                    <small class="format-info">Formato: CSV / OFX</small>

                                    <button id="importBtn" class="btn btn-purple">
                                    Importar dados
                                    </button>
                                </div>
                                </section>

                                <!-- CARD EXPORTAR -->
                                <section class="card-section">
                                <div class="card-header">
                                    <h2>EXPORTAR DADOS</h2>
                                    <p>Baixe uma cópia dos seus dados financeiros.</p>
                                </div>

                                <div class="card-body">
                                    <label class="group-title">O que deseja exportar?</label>
                                    
                                    <div class="checkbox-group">
                                    <label class="custom-checkbox">
                                        <input type="checkbox" checked /> <span>Transações</span>
                                    </label>
                                    <label class="custom-checkbox">
                                        <input type="checkbox" checked /> <span>Contas</span>
                                    </label>
                                    <label class="custom-checkbox">
                                        <input type="checkbox" checked /> <span>Cartões</span>
                                    </label>
                                    <label class="custom-checkbox">
                                        <input type="checkbox" checked /> <span>Objetivos</span>
                                    </label>
                                    <label class="custom-checkbox">
                                        <input type="checkbox" checked /> <span>Orçamentos</span>
                                    </label>
                                    </div>

                                    <div class="select-group">
                                    <label for="exportFormat">Formato:</label>
                                    <select id="exportFormat" class="custom-select">
                                        <option value="csv">CSV</option>
                                        <option value="json">JSON</option>
                                        <option value="ofx">OFX</option>
                                    </select>
                                    </div>

                                    <button id="exportBtn" class="btn btn-purple">
                                    Exportar dados
                                    </button>
                                </div>
                                </section>

                            </div>

                            <!-- BANNER DE ATENÇÃO -->
                            <div class="alert-box">
                                <div class="alert-header">
                                <span class="alert-icon">⚠️</span>
                                <strong>Atenção</strong>
                                </div>
                                <p>Seus dados financeiros são importantes. Mantenha uma cópia dos arquivos exportados em local seguro.</p>
                            </div>

                            <!-- HISTÓRICO -->
                            <section class="history-section">
                                <h3>Histórico de importações/exportações</h3>
                                
                                <div class="history-card">
                                <div class="history-item">
                                    <span class="date">09/09/2026</span>
                                    <span class="type">Exportação CSV</span>
                                    <span class="badge success">✓ Concluída</span>
                                </div>
                                <div class="history-item">
                                    <span class="date">02/09/2026</span>
                                    <span class="type">Importação CSV</span>
                                    <span class="badge success">✓ Concluída</span>
                                </div>
                                </div>
                            </section>`

            const { iniciarIntegracoes } = 
                await import("./especifics/export.js");
            await iniciarIntegracoes();
        }
    })
};

// CONFIGURAÇÕES PAGE
if (buttonConfiguracoes) {
    buttonConfiguracoes.addEventListener("click", async () => {
        if (pageAtual !== "configuracoes") {
            pageAtual = "configuracoes";
            await carregarCSS("CSS/especific/configuracoes.css");
            atualizarTituloTopbar("CONFIGURAÇÕES");

            atualizarAsideMya("remove")
            mainContent.innerHTML = ``

            carregar();
        }
    })
};

// Iniciar página pela primeira vez
document.addEventListener("DOMContentLoaded", () => {
                mainContent.innerHTML = ` 
                <!-- ================================================= -->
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
                                        src="./Imagens-Audios/homepage/investi.png"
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
                                        src="./Imagens-Audios/homepage/carteira.png"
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
                                        src="./Imagens-Audios/homepage/corrente.png"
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
            
            
});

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

        if (dados == false) {

            dashboardAtual = null;
            return null;
        }

        dashboardAtual = dados;

        renderizarResumo(dados);
        renderizarEconomia(dados);

        console.log("Dados recebidos de /dashboard:", dados);
        return dados;

        } catch (erro) {
            console.error(
                "Erro ao carregar ou renderizar o dashboard:",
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
                        src="./Imagens-Audios/cartoes/${imagemCartao}"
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
        "./Imagens-Audios/somMya.mp3"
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

export function atualizarMesNaTela() {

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


export function ajustarMesSelecionado(direcao) {
    mesSelecionado += direcao;
    if (mesSelecionado < 0) {
        mesSelecionado = 11;
        anoSelecionado--;
    } else if (mesSelecionado > 11) {
        mesSelecionado = 0;
        anoSelecionado++;
    }
    atualizarMesNaTela();
}

async function atualizarMes(direcao) {
    ajustarMesSelecionado(direcao);


    const dados =
        await carregarDashboard(mesSelecionado, anoSelecionado);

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
    await new Promise(resolve => {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", resolve, { once: true });
        } else resolve();
    });

    const autenticado = await verificarLogin();
    if (!autenticado) {
        window.location.href = "https://luiscript-ed.github.io/YOFI/Front-end/autentification/autentification";
        return;
    }

    await inicializarDadosAPI();
    await carregarCSS("CSS/especific/dashboard.css");
    if (MYAGIF) MYAGIF.classList.add("active");
    buttonResumo?.click();
    window.setInterval(carregarContadorNotificacoes, 100000);
}

iniciarPagina();

async function carregarCSS(caminho) {
  return new Promise((resolve, reject) => {
    // Procura se já existe um CSS carregado
    const cssAnterior = document.querySelector('link[data-css-pagina]');

    if (cssAnterior && cssAnterior.getAttribute('href') === caminho) {
      resolve();
      return;
    }

    const novoLink = document.createElement('link');
    novoLink.rel = 'stylesheet';
    novoLink.type = 'text/css';
    novoLink.href = caminho;
    novoLink.setAttribute('data-css-pagina', 'true');

    // Espera a remoção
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
