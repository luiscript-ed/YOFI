// ============================================================
// ELEMENTOS
// ============================================================


let contaForm;
let contaId;

let nomeConta;
let tipoConta;
let saldoInicial;

let salvarConta;
let cancelarEdicao;

let formTitulo;
let mensagem;

let contasList;
let totalContas;
let saldoTotal;

let contasAtivas;

// ============================================================
// ESTADO / IMPORTS
// ============================================================

let contas = [];

function capturarElementosContas() {
    contaForm = document.getElementById("contaForm");
    contaId = document.getElementById("contaId");
    nomeConta = document.getElementById("nomeConta");
    tipoConta = document.getElementById("tipoConta");
    saldoInicial = document.getElementById("saldoInicial");
    salvarConta = document.getElementById("salvarConta");
    cancelarEdicao = document.getElementById("cancelarEdicao");
    formTitulo = document.getElementById("formTitulo");
    mensagem = document.getElementById("mensagem");
    contasList = document.getElementById("contasList");
    totalContas = document.getElementById("totalContas");
    saldoTotal = document.getElementById("saldoTotal");
    contasAtivas = document.getElementById("contasAtivas");
}

import {
    formatarMoeda,
    escaparHTML,
    buscarContas,
    cadastrarConta,
    alternarAtivoConta,
    deletarConta as excluirContaAPI
} from "../API.js";

// ============================================================
// FORMATAÇÃO
// ============================================================

function nomeTipoConta(tipo) {

    const tipos = {

        corrente: "Conta corrente",

        poupanca: "Poupança",

        carteira: "Carteira",

        investimento: "Investimento",

        outro: "Outro"

    };

    return tipos[tipo] || tipo;

}

// ============================================================
// CONTAS
// ============================================================

async function carregarContas() {

    contasList.innerHTML =
        `<div class="empty-state">
            Carregando contas...
        </div>`;

        contas = await buscarContas();
        
        if (contas === false) {
        console.error(
            "Erro ao carregar contas:",
            erro
        );

        contasList.innerHTML =
            `<div class="empty-state">
                Erro ao carregar as contas.
            </div>`;

            return;
        } else {
            renderizarContas();
        }
}

// ============================================================
// RENDERIZAR CONTAS
// ============================================================

function renderizarContas() {

    atualizarResumo();

    if (!contas.length) {

        contasList.innerHTML =
            `<div class="empty-state">
                Você ainda não possui nenhuma conta cadastrada.
            </div>`;

        return;

    }

    contasList.innerHTML =
        contas.map(
            conta => {

                const saldo =
                    Number(
                        conta.saldo_atual || 0
                    );

                const saldoInicial =
                    Number(
                        conta.saldo_inicial || 0
                    );

                const classeInativa =
                    conta.ativo
                        ? ""
                        : "inactive";

                const status =
                    conta.ativo
                        ? "Ativa"
                        : "Inativa";


                return `

                    <article
                        class="account-card ${classeInativa}"
                    >

                        <div class="account-card-header">

                            <div class="account-title">

                                <h3>
                                    ${escaparHTML(
                                        conta.nome
                                    )}
                                </h3>

                                <span class="account-type">
                                    ${escaparHTML(
                                        nomeTipoConta(
                                            conta.tipo
                                        )
                                    )}
                                </span>

                            </div>


                            <span class="account-status">
                                ${status}
                            </span>

                        </div>


                        <span class="account-balance-label">
                            Saldo atual
                        </span>


                        <strong class="account-balance">

                            ${formatarMoeda(saldo)}

                        </strong>


                        <div class="account-initial">

                            <span>
                                Saldo inicial
                            </span>

                            <strong>
                                ${formatarMoeda(
                                    saldoInicial
                                )}
                            </strong>

                        </div>


                        <div class="account-actions">

                            <button
                                type="button"
                                class="account-action"
                                onclick="editarConta(${conta.id})"
                            >
                                Editar
                            </button>


                            <button
                                type="button"
                                class="account-action toggle"
                                onclick="alternarConta(${conta.id})"
                            >
                                ${conta.ativo
                                    ? "Desativar"
                                    : "Ativar"}
                            </button>


                            <button
                                type="button"
                                class="account-action delete"
                                onclick="deletarConta(${conta.id})"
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
        contas.length;

    const ativas =
        contas.filter(
            conta => conta.ativo
        ).length;

    const saldo =
        contas.reduce(
            (soma, conta) =>
                soma +
                Number(
                    conta.saldo_atual || 0
                ),
            0
        );


    totalContas.textContent =
        total;

    contasAtivas.textContent =
        ativas;

    saldoTotal.textContent =
        formatarMoeda(saldo);

}


// ============================================================
// FORMULÁRIO
// ============================================================

// EDITAR CONTA
// ============================================================

function editarConta(id) {

    const conta =
        contas.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!conta) {
        return;
    }


    contaId.value =
        conta.id;

    nomeConta.value =
        conta.nome;

    tipoConta.value =
        conta.tipo;

    saldoInicial.value =
        conta.saldo_inicial;


    formTitulo.textContent =
        "Editar conta";

    salvarConta.textContent =
        "Salvar alterações";

    cancelarEdicao.classList.remove(
        "hidden"
    );


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


window.editarConta =
    editarConta;


// ============================================================
// CANCELAR EDIÇÃO
// ============================================================

// ALTERNAR CONTA
// ============================================================

async function alternarConta(id) {

    const conta =
        contas.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!conta) {
        return;
    }

    const dadosConta = {
        nome:
            conta.nome,

        tipo:
            conta.tipo,

        saldo_inicial:
            conta.saldo_inicial,

        ativo:
            !conta.ativo
    }

    const resultado = await alternarAtivoConta(id, dadosConta);

    if (!resultado) {
        console.error("Erro ao alterar conta: a API retornou falha.");

        mostrarMensagem(
            "Erro ao alterar a conta.",
            "error"
        );
    } else {
        mostrarMensagem(
            "Status da conta alterado.",
            "success"
        );


        await carregarContas();
} }


window.alternarConta =
    alternarConta;


// ============================================================
// EXCLUIR CONTA
// ============================================================

async function deletarConta(id) {

    const confirmar =
        confirm(
            "Tem certeza que deseja excluir esta conta?"
        );

    if (!confirmar) {
        return;
    }

    const resultado = await excluirContaAPI(id);

    if (!resultado) {
        console.error("Erro ao excluir conta: a API retornou falha.");} else {
        mostrarMensagem(
            "Conta excluída com sucesso!",
            "success"
        );

        await carregarContas();
        } }


window.deletarConta =
    deletarConta;


// ============================================================
function registrarEventosContas() {
    if (contaForm) {
        contaForm.addEventListener(
            "submit",
            async evento => {
        
                evento.preventDefault();
        
        
                const id =
                    contaId.value;
        
        
                const dados = {
        
                    nome:
                        nomeConta.value.trim(),
        
                    tipo:
                        tipoConta.value,
        
                    saldo_inicial:
                        Number(
                            saldoInicial.value
                        ),
        
                    ativo:
                        true
        
                };
        
        
                if (!dados.nome) {
        
                    mostrarMensagem(
                        "Informe o nome da conta.",
                        "error"
                    );
        
                    return;
        
                }
        
        
                if (!dados.tipo) {
        
                    mostrarMensagem(
                        "Selecione o tipo da conta.",
                        "error"
                    );
        
                    return;
        
                }
        
        
                salvarConta.disabled =
                    true;
        
        
                salvarConta.textContent =
                    id
                        ? "Salvando..."
                        : "Criando...";
        
        
                limparMensagem();
        
        
                const resultado = await cadastrarConta(id, dados);
        
                if (!resultado) {
                    console.error(
                        "Erro ao salvar conta:"
                    );
        
                    mostrarMensagem(
                        "Erro ao salvar a conta.",
                        "error"
                    );
        
                } else {
        
                    limparFormulario();
        
                    await carregarContas();
                }
        
            }
        );
        
        
        // ============================================================
    }
    if (cancelarEdicao) {
        cancelarEdicao.addEventListener(
            "click",
            () => {
        
                limparFormulario();
        
            }
        );
        
        
        // ============================================================
    }
}

// LIMPAR FORMULÁRIO
// ============================================================

function limparFormulario() {

    contaId.value = "";

    nomeConta.value = "";

    tipoConta.value = "";

    saldoInicial.value = "0";

    formTitulo.textContent =
        "Criar conta";

    salvarConta.textContent =
        "Criar conta";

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

    mensagem.textContent = "";

    mensagem.className =
        "form-message";

}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

export async function iniciarContas() {
    capturarElementosContas();
    registrarEventosContas();
    await carregarContas();
}