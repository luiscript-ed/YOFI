import {
    formatarMoeda,
    escaparHTML,
    buscarObjetivos,
    salvarObjetivo as salvarObjetivoAPI,
    excluirObjetivo as excluirObjetivoAPI
} from "../API.js";

// ============================================================
// ELEMENTOS
// ============================================================

let objetivoForm;
let objetivoId;
let nomeObjetivo;
let tipoObjetivo;
let valorMeta;
let valorAtual;
let prazo;
let salvarObjetivo;
let cancelarEdicao;
let formTitulo;
let mensagem;
let objetivosList;
let totalObjetivos;
let metaTotal;
let valorAtualTotal;
let progressoGeral;

function capturarElementosObjetivos() {
    objetivoForm = document.getElementById("objetivoForm");
    objetivoId = document.getElementById("objetivoId");
    nomeObjetivo = document.getElementById("nomeObjetivo");
    tipoObjetivo = document.getElementById("tipoObjetivo");
    valorMeta = document.getElementById("valorMeta");
    valorAtual = document.getElementById("valorAtual");
    prazo = document.getElementById("prazo");
    salvarObjetivo = document.getElementById("salvarObjetivo");
    cancelarEdicao = document.getElementById("cancelarEdicao");
    formTitulo = document.getElementById("formTitulo");
    mensagem = document.getElementById("mensagem");
    objetivosList = document.getElementById("objetivosList");
    totalObjetivos = document.getElementById("totalObjetivos");
    metaTotal = document.getElementById("metaTotal");
    valorAtualTotal = document.getElementById("valorAtualTotal");
    progressoGeral = document.getElementById("progressoGeral");
}

// ============================================================
// ESTADO
// ============================================================

let objetivos = [];


// ============================================================
// FORMATAÇÃO ESPECÍFICA DA INTERFACE
// ============================================================

function nomeTipoObjetivo(tipo) {
    const tipos = {
        viagem: "Viagem",
        compra: "Compra",
        reserva: "Reserva de emergência",
        investimento: "Investimento",
        outro: "Outro"
    };

    return tipos[tipo] || tipo;
}


// // ============================================================
// OBJETIVOS
// ============================================================

async function carregarObjetivos() {
    objetivosList.innerHTML = `
        <div class="empty-state">
            Carregando objetivos...
        </div>
    `;

    try {
        objetivos = await buscarObjetivos();
        renderizarObjetivos();
    } catch (erro) {
        console.error("Erro ao carregar objetivos:", erro);

        objetivosList.innerHTML = `
            <div class="empty-state">
                Erro ao carregar os objetivos.
            </div>
        `;
    }
}


// // ============================================================
// RENDERIZAR
// ============================================================

function renderizarObjetivos() {

    atualizarResumo();


    if (
        !objetivos.length
    ) {

        objetivosList.innerHTML =
            `<div class="empty-state">
                Você ainda não possui objetivos cadastrados.
            </div>`;

        return;

    }


    objetivosList.innerHTML =
        objetivos.map(
            objetivo => {

                const meta =
                    Number(
                        objetivo.valor_meta || 0
                    );

                const atual =
                    Number(
                        objetivo.valor_atual || 0
                    );

                const progresso =
                    Number(
                        objetivo.progresso || 0
                    );

                const progressoVisual =
                    Math.min(
                        Math.max(
                            progresso,
                            0
                        ),
                        100
                    );

                const classeInativa =
                    objetivo.ativo
                        ? ""
                        : "inactive";

                const status =
                    objetivo.ativo
                        ? "Ativo"
                        : "Inativo";


                return `

                    <article
                        class="goal-card ${classeInativa}"
                    >

                        <div class="goal-header">

                            <div class="goal-title">

                                <h3>
                                    ${escaparHTML(
                                        objetivo.nome
                                    )}
                                </h3>

                                <span>
                                    ${escaparHTML(
                                        nomeTipoObjetivo(
                                            objetivo.tipo
                                        )
                                    )}
                                </span>

                            </div>


                            <span class="goal-status">
                                ${status}
                            </span>

                        </div>


                        <div class="goal-values">

                            <div class="goal-value">

                                <span>
                                    Atual
                                </span>

                                <strong>
                                    ${formatarMoeda(
                                        atual
                                    )}
                                </strong>

                            </div>


                            <div class="goal-value">

                                <span>
                                    Meta
                                </span>

                                <strong>
                                    ${formatarMoeda(
                                        meta
                                    )}
                                </strong>

                            </div>

                        </div>


                        <div class="goal-progress">

                            <div class="goal-progress-bar">

                                <div
                                    class="goal-progress-fill"
                                    style="width: ${progressoVisual}%"
                                ></div>

                            </div>


                            <div class="goal-progress-label">

                                <span>
                                    ${progresso.toFixed(1)}% alcançado
                                </span>

                                <span>
                                    ${formatarMoeda(
                                        Math.max(
                                            meta - atual,
                                            0
                                        )
                                    )}
                                    restantes
                                </span>

                            </div>

                        </div>


                        <div class="goal-deadline">

                            <span>
                                Prazo
                                <strong>
                                    ${formatarData(
                                        objetivo.prazo
                                    )}
                                </strong>
                            </span>

                            <span>
                                ${textoPrazo(
                                    objetivo.prazo
                                )}
                            </span>

                        </div>


                        <div class="goal-actions">

                            <button
                                type="button"
                                class="goal-action"
                                onclick="editarObjetivo(${objetivo.id})"
                            >
                                Editar
                            </button>


                            <button
                                type="button"
                                class="goal-action toggle"
                                onclick="alternarObjetivo(${objetivo.id})"
                            >
                                ${objetivo.ativo
                                    ? "Desativar"
                                    : "Ativar"}
                            </button>


                            <button
                                type="button"
                                class="goal-action delete"
                                onclick="deletarObjetivo(${objetivo.id})"
                            >
                                Excluir
                            </button>

                        </div>

                    </article>

                `;

            }
        ).join("");

}


// ============================================================
// RESUMO
// ============================================================

function atualizarResumo() {

    const total =
        objetivos.length;

    const meta =
        objetivos.reduce(
            (soma, objetivo) =>
                soma +
                Number(
                    objetivo.valor_meta || 0
                ),
            0
        );

    const atual =
        objetivos.reduce(
            (soma, objetivo) =>
                soma +
                Number(
                    objetivo.valor_atual || 0
                ),
            0
        );

    const progresso =
        meta > 0
            ? Math.min(
                (atual / meta) * 100,
                100
            )
            : 0;


    totalObjetivos.textContent =
        total;

    metaTotal.textContent =
        formatarMoeda(meta);

    valorAtualTotal.textContent =
        formatarMoeda(atual);

    progressoGeral.textContent =
        `${progresso.toFixed(1)}%`;

}


// ============================================================
// DATAS
// ============================================================

function formatarData(data) {

    if (!data) {
        return "Sem prazo";
    }

    const partes =
        String(data).split("-");

    if (
        partes.length === 3
    ) {

        return `${partes[2]}/${partes[1]}/${partes[0]}`;

    }

    return data;

}


function textoPrazo(data) {

    if (!data) {
        return "";
    }

    const hoje =
        new Date();

    const dataPrazo =
        new Date(
            `${data}T00:00:00`
        );

    const diferenca =
        dataPrazo - hoje;

    const dias =
        Math.ceil(
            diferenca /
            (
                1000 *
                60 *
                60 *
                24
            )
        );


    if (dias < 0) {

        return "Prazo expirado";

    }

    if (dias === 0) {

        return "Vence hoje";

    }

    if (dias === 1) {

        return "1 dia restante";

    }

    if (dias < 30) {

        return `${dias} dias restantes`;

    }


    const meses =
        Math.floor(
            dias / 30
        );

    return meses === 1
        ? "1 mês restante"
        : `${meses} meses restantes`;

}


// ============================================================
// FORMULÁRIO
// ============================================================

function registrarEventosObjetivos() {
    objetivoForm?.addEventListener("submit", async evento => {
        evento.preventDefault();

        const id = objetivoId.value;
        const meta = Number(valorMeta.value);
        const atual = Number(valorAtual.value);

        if (atual > meta) {
            mostrarMensagem(
                "O valor atual não pode ser maior que a meta.",
                "error"
            );
            return;
        }

        const dados = {
            nome: nomeObjetivo.value.trim(),
            tipo: tipoObjetivo.value,
            valor_meta: meta,
            valor_atual: atual,
            prazo: prazo.value,
            ativo: true
        };

        if (!dados.nome) {
            mostrarMensagem("Informe o nome do objetivo.", "error");
            return;
        }

        if (!dados.tipo) {
            mostrarMensagem("Selecione o tipo do objetivo.", "error");
            return;
        }

        if (!dados.prazo) {
            mostrarMensagem("Informe o prazo do objetivo.", "error");
            return;
        }

        salvarObjetivo.disabled = true;
        salvarObjetivo.textContent = id ? "Salvando..." : "Criando...";
        limparMensagem();

        try {
            const resultado = await salvarObjetivoAPI(id || null, dados);

            mostrarMensagem(
                resultado?.mensagem || "Objetivo salvo com sucesso!",
                "success"
            );

            limparFormulario();
            await carregarObjetivos();
        } catch (erro) {
            console.error("Erro ao salvar objetivo:", erro);

            mostrarMensagem(
                erro.message || "Erro ao salvar o objetivo.",
                "error"
            );
        } finally {
            salvarObjetivo.disabled = false;
            salvarObjetivo.textContent = objetivoId.value
                ? "Salvar alterações"
                : "Criar objetivo";
        }
    });

    cancelarEdicao?.addEventListener("click", limparFormulario);
}


// // ============================================================
// EDITAR
// ============================================================

function editarObjetivo(id) {

    const objetivo =
        objetivos.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!objetivo) {
        return;
    }


    objetivoId.value =
        objetivo.id;

    nomeObjetivo.value =
        objetivo.nome;

    tipoObjetivo.value =
        objetivo.tipo;

    valorMeta.value =
        objetivo.valor_meta;

    valorAtual.value =
        objetivo.valor_atual;

    prazo.value =
        objetivo.prazo;


    formTitulo.textContent =
        "Editar objetivo";

    salvarObjetivo.textContent =
        "Salvar alterações";

    cancelarEdicao.classList.remove(
        "hidden"
    );


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


window.editarObjetivo =
    editarObjetivo;


// ============================================================
// ATIVAR / DESATIVAR
// ============================================================

async function alternarObjetivo(id) {
    const objetivo = objetivos.find(
        item => Number(item.id) === Number(id)
    );

    if (!objetivo) return;

    try {
        const resultado = await salvarObjetivoAPI(id, {
            nome: objetivo.nome,
            tipo: objetivo.tipo,
            valor_meta: objetivo.valor_meta,
            valor_atual: objetivo.valor_atual,
            prazo: objetivo.prazo,
            ativo: !objetivo.ativo
        });

        mostrarMensagem(
            resultado?.mensagem || "Status alterado com sucesso.",
            "success"
        );

        await carregarObjetivos();
    } catch (erro) {
        console.error("Erro ao alterar objetivo:", erro);
        mostrarMensagem(
            erro.message || "Erro ao alterar o objetivo.",
            "error"
        );
    }
}

window.alternarObjetivo = alternarObjetivo;


// // ============================================================
// EXCLUIR
// ============================================================

async function deletarObjetivo(id) {
    const confirmar = confirm(
        "Tem certeza que deseja excluir este objetivo?"
    );

    if (!confirmar) return;

    try {
        const resultado = await excluirObjetivoAPI(id);

        mostrarMensagem(
            resultado?.mensagem || "Objetivo excluído com sucesso!",
            "success"
        );

        await carregarObjetivos();
    } catch (erro) {
        console.error("Erro ao excluir objetivo:", erro);
        mostrarMensagem(
            erro.message || "Erro ao excluir o objetivo.",
            "error"
        );
    }
}

window.deletarObjetivo = deletarObjetivo;


// // ============================================================
// LIMPAR FORMULÁRIO
// ============================================================

function limparFormulario() {

    objetivoId.value = "";

    nomeObjetivo.value = "";

    tipoObjetivo.value = "";

    valorMeta.value = "";

    valorAtual.value = "0";

    prazo.value = "";

    formTitulo.textContent =
        "Criar objetivo";

    salvarObjetivo.textContent =
        "Criar objetivo";

    cancelarEdicao.classList.add(
        "hidden"
    );

}

// ============================================================
// MENSAGENS
// ============================================================

function mostrarMensagem(
    texto,
    tipo
    ) {

    mensagem.textContent =
        texto;

    mensagem.className =
        `form-message ${tipo}`;

}


function limparMensagem() {

    mensagem.textContent =
        "";

    mensagem.className =
        "form-message";

}


// ============================================================
// INICIALIZAÇÃO
// ============================================================

export async function iniciarObjetivos() {
    capturarElementosObjetivos();
    registrarEventosObjetivos();
    await carregarObjetivos();
}
