import {
    buscarOrcamentos,
    salvarOrcamento as salvarOrcamentoAPI,
    excluirOrcamento as excluirOrcamentoAPI,
    formatarMoeda,
    escaparHTML
} from "../API.js";

// ============================================================
// ELEMENTOS DA PÁGINA
// ============================================================

let orcamentoForm;
let orcamentoId;
let categoriaInput;
let limiteInput;
let mesInput;
let anoInput;
let salvarOrcamentoBotao;
let cancelarEdicao;
let formTitulo;
let mensagem;
let orcamentosList;
let totalOrcamentos;
let limiteTotal;
let gastoTotal;
let disponivelTotal;

// ============================================================
// ESTADO
// ============================================================

let orcamentos = [];

// ============================================================
// CARREGAR ORÇAMENTOS
// ============================================================

async function carregarOrcamentos() {
    orcamentosList.innerHTML = `
        <div class="empty-state">
            Carregando orçamentos...
        </div>
    `;

    try {
        orcamentos = await buscarOrcamentos();
        renderizarOrcamentos();
    } catch (erro) {
        console.error("Erro ao carregar orçamentos:", erro);

        orcamentosList.innerHTML = `
            <div class="empty-state">
                Erro ao carregar os orçamentos.
            </div>
        `;
    }
}

// ============================================================
// RENDERIZAÇÃO
// ============================================================

function renderizarOrcamentos() {
    atualizarResumo();

    if (!orcamentos.length) {
        orcamentosList.innerHTML = `
            <div class="empty-state">
                Nenhum orçamento cadastrado ainda.
            </div>
        `;
        return;
    }

    orcamentosList.innerHTML = orcamentos.map(orcamento => {
        const limite = Number(orcamento.limite || 0);
        const gasto = Number(orcamento.gasto || 0);
        const disponivel = Number(orcamento.disponivel || 0);
        const percentual = Number(orcamento.percentual || 0);

        const percentualVisual = Math.min(
            Math.max(percentual, 0),
            100
        );

        let status = "Dentro do limite";
        let classe = "";

        if (percentual >= 100) {
            status = "Limite ultrapassado";
            classe = "danger";
        } else if (percentual >= 80) {
            status = "Próximo do limite";
            classe = "warning";
        }

        return `
            <article class="budget-card">
                <div class="budget-card-header">
                    <div class="budget-card-title">
                        <h3>${escaparHTML(orcamento.categoria)}</h3>
                        <span>
                            ${nomeMes(orcamento.mes)}/${orcamento.ano}
                        </span>
                    </div>

                    <span class="budget-status">
                        ${status}
                    </span>
                </div>

                <div class="budget-values">
                    <div class="budget-value">
                        <span>Limite</span>
                        <strong>${formatarMoeda(limite)}</strong>
                    </div>

                    <div class="budget-value">
                        <span>Gasto</span>
                        <strong>${formatarMoeda(gasto)}</strong>
                    </div>

                    <div class="budget-value">
                        <span>Disponível</span>
                        <strong>${formatarMoeda(disponivel)}</strong>
                    </div>
                </div>

                <div class="progress-bar">
                    <div
                        class="progress-fill ${classe}"
                        style="width: ${percentualVisual}%"
                    ></div>
                </div>

                <div class="budget-progress-text">
                    <span>${percentual.toFixed(1)}% utilizado</span>
                    <span>${nomeMes(orcamento.mes)}/${orcamento.ano}</span>
                </div>

                <div class="budget-actions">
                    <button
                        type="button"
                        class="budget-action"
                        onclick="editarOrcamento(${orcamento.id})"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        class="budget-action delete"
                        onclick="deletarOrcamento(${orcamento.id})"
                    >
                        Excluir
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

// ============================================================
// RESUMO
// ============================================================

function atualizarResumo() {
    const total = orcamentos.length;

    const limite = orcamentos.reduce(
        (soma, item) => soma + Number(item.limite || 0),
        0
    );

    const gasto = orcamentos.reduce(
        (soma, item) => soma + Number(item.gasto || 0),
        0
    );

    const disponivel = limite - gasto;

    totalOrcamentos.textContent = total;
    limiteTotal.textContent = formatarMoeda(limite);
    gastoTotal.textContent = formatarMoeda(gasto);
    disponivelTotal.textContent = formatarMoeda(disponivel);
}

// ============================================================
// NOME DO MÊS
// ============================================================

function nomeMes(numero) {
    const meses = [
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

    return meses[Number(numero) - 1] || "Mês inválido";
}

// ============================================================
// FORMULÁRIO
// ============================================================

async function enviarFormulario(evento) {
    evento.preventDefault();

    const id = orcamentoId.value;

    const dados = {
        categoria: categoriaInput.value.trim(),
        mes: Number(mesInput.value),
        ano: Number(anoInput.value),
        limite: Number(limiteInput.value)
    };

    salvarOrcamentoBotao.disabled = true;
    salvarOrcamentoBotao.textContent = id
        ? "Salvando..."
        : "Criando...";

    limparMensagem();

    try {
        const resultado = await salvarOrcamentoAPI(id, dados);

        mostrarMensagem(
            resultado?.mensagem || "Orçamento salvo com sucesso!",
            "success"
        );

        limparFormulario();
        await carregarOrcamentos();
    } catch (erro) {
        console.error("Erro ao salvar orçamento:", erro);

        mostrarMensagem(
            erro.message || "Erro ao salvar orçamento.",
            "error"
        );
    } finally {
        salvarOrcamentoBotao.disabled = false;
        salvarOrcamentoBotao.textContent = orcamentoId.value
            ? "Salvar alterações"
            : "Criar orçamento";
    }
}

// ============================================================
// EDITAR
// ============================================================

function editarOrcamento(id) {
    const orcamento = orcamentos.find(
        item => Number(item.id) === Number(id)
    );

    if (!orcamento) {
        return;
    }

    orcamentoId.value = orcamento.id;
    categoriaInput.value = orcamento.categoria;
    limiteInput.value = orcamento.limite;
    mesInput.value = orcamento.mes;
    anoInput.value = orcamento.ano;

    formTitulo.textContent = "Editar orçamento";
    salvarOrcamentoBotao.textContent = "Salvar alterações";
    cancelarEdicao.classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ============================================================
// EXCLUIR
// ============================================================

async function deletarOrcamento(id) {
    const confirmar = confirm(
        "Tem certeza que deseja excluir este orçamento?"
    );

    if (!confirmar) {
        return;
    }

    try {
        const resultado = await excluirOrcamentoAPI(id);

        mostrarMensagem(
            resultado?.mensagem || "Orçamento excluído com sucesso!",
            "success"
        );

        await carregarOrcamentos();
    } catch (erro) {
        console.error("Erro ao excluir orçamento:", erro);

        mostrarMensagem(
            erro.message || "Erro ao excluir orçamento.",
            "error"
        );
    }
}

// ============================================================
// LIMPAR FORMULÁRIO
// ============================================================

function limparFormulario() {
    orcamentoId.value = "";
    categoriaInput.value = "";
    limiteInput.value = "";

    formTitulo.textContent = "Criar orçamento";
    salvarOrcamentoBotao.textContent = "Criar orçamento";
    cancelarEdicao.classList.add("hidden");

    const agora = new Date();

    mesInput.value = agora.getMonth() + 1;
    anoInput.value = agora.getFullYear();
}

// ============================================================
// MENSAGENS
// ============================================================

function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = `form-message ${tipo}`;
}

function limparMensagem() {
    mensagem.textContent = "";
    mensagem.className = "form-message";
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

export async function iniciarOrcamentos() {
    // O HTML é injetado pelo dashboard antes desta inicialização.
    orcamentoForm = document.getElementById("orcamentoForm");
    orcamentoId = document.getElementById("orcamentoId");
    categoriaInput = document.getElementById("categoria");
    limiteInput = document.getElementById("limite");
    mesInput = document.getElementById("mes");
    anoInput = document.getElementById("ano");
    salvarOrcamentoBotao = document.getElementById("salvarOrcamento");
    cancelarEdicao = document.getElementById("cancelarEdicao");
    formTitulo = document.getElementById("formTitulo");
    mensagem = document.getElementById("mensagem");
    orcamentosList = document.getElementById("orcamentosList");
    totalOrcamentos = document.getElementById("totalOrcamentos");
    limiteTotal = document.getElementById("limiteTotal");
    gastoTotal = document.getElementById("gastoTotal");
    disponivelTotal = document.getElementById("disponivelTotal");

    const elementosObrigatorios = [
        orcamentoForm,
        orcamentoId,
        categoriaInput,
        limiteInput,
        mesInput,
        anoInput,
        salvarOrcamentoBotao,
        cancelarEdicao,
        formTitulo,
        mensagem,
        orcamentosList,
        totalOrcamentos,
        limiteTotal,
        gastoTotal,
        disponivelTotal
    ];

    if (elementosObrigatorios.some(elemento => !elemento)) {
        throw new Error(
            "Não foi possível inicializar a página de orçamentos: elementos da página não encontrados."
        );
    }

    const agora = new Date();
    mesInput.value = agora.getMonth() + 1;
    anoInput.value = agora.getFullYear();

    orcamentoForm.addEventListener("submit", enviarFormulario);
    cancelarEdicao.addEventListener("click", limparFormulario);

    // Os cards usam onclick inline para editar e excluir.
    window.editarOrcamento = editarOrcamento;
    window.deletarOrcamento = deletarOrcamento;

    await carregarOrcamentos();
}
