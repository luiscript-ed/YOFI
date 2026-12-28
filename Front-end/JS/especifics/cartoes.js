// ============================================================
// ELEMENTOS
// ============================================================

let cartaoForm;
let cartaoId;
let nomeCartao;

let bancoCartao;
let limiteCartao;
let diaFechamento;

let diaVencimento;
let salvarCartao;
let cancelarEdicao;

let formTitulo;
let mensagem;
let cartoesList;

let totalCartoes;
let limiteTotal;
let utilizadoTotal;

let disponivelTotal;


// ============================================================
// IMPORTS
// ============================================================

import { formatarMoeda, escaparHTML } from "../API.js";
import { cartoesAPI, cadastrarCartoes, alternarAtivo, excluirCartao, verFatura} from "../API.js";

let cartoes = [];

function capturarElementosCartoes() {
    cartaoForm = document.getElementById("cartaoForm");
    cartaoId = document.getElementById("cartaoId");
    nomeCartao = document.getElementById("nomeCartao");
    bancoCartao = document.getElementById("bancoCartao");
    limiteCartao = document.getElementById("limiteCartao");
    diaFechamento = document.getElementById("diaFechamento");
    diaVencimento = document.getElementById("diaVencimento");
    salvarCartao = document.getElementById("salvarCartao");
    cancelarEdicao = document.getElementById("cancelarEdicao");
    formTitulo = document.getElementById("formTitulo");
    mensagem = document.getElementById("mensagem");
    cartoesList = document.getElementById("cartoesList");
    totalCartoes = document.getElementById("totalCartoes");
    limiteTotal = document.getElementById("limiteTotal");
    utilizadoTotal = document.getElementById("utilizadoTotal");
    disponivelTotal = document.getElementById("disponivelTotal");
}



// ============================================================
// CARTÕES
// ============================================================

async function carregarCartoes() {

    cartoesList.innerHTML =
        `<div class="empty-state">
            Carregando cartões...
        </div>`;

    if (!cartoesAPI) {

        cartoesList.innerHTML =
            `<div class="empty-state">
                Não foi possível carregar os cartões.
            </div>`;
        return;
    }

    cartoes = cartoesAPI;
    renderizarCartoes();
}

// ============================================================
// RENDERIZAR
// ============================================================

function renderizarCartoes() {

    atualizarResumo();


    if (!cartoes.length) {

        cartoesList.innerHTML =
            `<div class="empty-state">
                Você ainda não possui cartões cadastrados.
            </div>`;

        return;

    }




    cartoesList.innerHTML =
        cartoes.map(
            cartao => {

                        let imagemCartao = "None";
                        const nomeCartao = cartao.nome.replace(/\s+/g, "").toUpperCase(); 

                        if (nomeCartao === "ITAUPERSONNALITEBLACK" || nomeCartao === "ITAUPERSONNALITE" || nomeCartao === "ITAUPERSONNALITEMASTERCARDBLACK") {
                            imagemCartao = "itauPersonaliteBlack.png";
                        } else if (nomeCartao === "NUBANKULTRAVIOLETA" || nomeCartao === "NUBANKVIOLETA" || nomeCartao === "NUBANKULTRA" || nomeCartao === "NUULTRAVIOLETA") {
                            imagemCartao = "nubankUltravioleta.png";
                        } else if (nomeCartao === "BRADESCOAETERNUM" || nomeCartao === "AETERNUM" || nomeCartao === "BRADESCOVISAETERNUM" || nomeCartao === "AETERNUMVISAINFINITE") {
                            imagemCartao = "bradescoAeternum.png";
                        } else if (nomeCartao === "SANTANDERUNLIMITED" || nomeCartao === "UNLIMITED" || nomeCartao === "SANTANDERUNLIMITEDBLACK" || nomeCartao === "SANTANDERUNLIMITEDINFINITE") {
                            imagemCartao = "santanderUnlimited.png";
                        } else if (nomeCartao === "BBALTUS" || nomeCartao === "BANCODOBRASILALTUS" || nomeCartao === "ALTUS" || nomeCartao === "ALTUSVISAINFINITE") {
                            imagemCartao = "bbAltus.jpg";
                        } else if (nomeCartao === "C6CARBON" || nomeCartao === "C6CARBONBLACK" || nomeCartao === "CARBON" || nomeCartao === "CARBONBLACK") {
                            imagemCartao = "c6Carbon.jpg";
                        } else if (nomeCartao === "BTGULTRABLUE" || nomeCartao === "ULTRABLUE" || nomeCartao === "BTGULTRABLUEWEBP" || nomeCartao === "BTGBLUE") {
                            imagemCartao = "btgUltrablue.webp";
                        } else if (nomeCartao === "BRBDUX" || nomeCartao === "DUX" || nomeCartao === "DUXVISAINFINITE" || nomeCartao === "BRBDUXVISA") {
                            imagemCartao = "brbDux.jpg";
                        } else if (nomeCartao === "SANTANDERUNIQUE" || nomeCartao === "UNIQUE" || nomeCartao === "SANTANDERUNIQUEBLACK" || nomeCartao === "SANTANDERUNIQUEINFINITE") {
                            imagemCartao = "santanderUnique.jpg";
                        } else if (nomeCartao === "ITAUSIGNATURE" || nomeCartao === "ITAUNICLASSSIGNATURE" || nomeCartao === "UNICLASSSIGNATURE" || nomeCartao === "ITAUSIGNATUR") {
                            imagemCartao = "itauSignature.png";
                        } else if (nomeCartao === "XPINFINITE" || nomeCartao === "XPVISAINFINITE" || nomeCartao === "XP" || nomeCartao === "CARTAOXP") {
                            imagemCartao = "xpInfinite.jpg";
                        } else if (nomeCartao === "BRADESCOVISAGOLD" || nomeCartao === "BRADESCOGOLD" || nomeCartao === "VISAGOLDBRADESCO") {
                            imagemCartao = "bradescoVisaGold.png";
                        } else if (nomeCartao === "NUBANKGOLD" || nomeCartao === "NUGOLD" || nomeCartao === "NUBANKMASTERCARDGOLD") {
                            imagemCartao = "nubankGold.png";
                        } else if (nomeCartao === "NUBANKPLATINUM" || nomeCartao === "NUPLATINUM" || nomeCartao === "NUBANKMASTERCARDPLATINUM") {
                            imagemCartao = "nubankPlatinum.png";
                        } else if (nomeCartao === "INTERGOLD" || nomeCartao === "BANCOINTERGOLD" || nomeCartao === "INTERMASTERCARDGOLD") {
                            imagemCartao = "interGold.png";
                        } else if (nomeCartao === "INTERPLATINUM" || nomeCartao === "BANCOINTERPLATINUM" || nomeCartao === "INTERMASTERCARDPLATINUM") {
                            imagemCartao = "interPlatinum.jpg";
                        } else if (nomeCartao === "SANTANDERSX" || nomeCartao === "SANTANDERSXVISA" || nomeCartao === "SANTANDERSXMASTERCARD" || nomeCartao === "SX") {
                            imagemCartao = "santanderSX.png";
                        } else if (nomeCartao === "ITAUCLICK" || nomeCartao === "CLICK" || nomeCartao === "ITAUCLICKVISA" || nomeCartao === "ITAUCLICKMASTERCARD") {
                            imagemCartao = "itauClick.png";
                        } else if (nomeCartao === "PICPAYPLATINUM" || nomeCartao === "PICPAYCARDPLATINUM" || nomeCartao === "PICPAYPLATINU") {
                            imagemCartao = "picpayPlatinum.png";
                        } else if (nomeCartao === "PICPAYBLACK" || nomeCartao === "PICPAYCARDBLACK" || nomeCartao === "PICPAYBLACK") {
                            imagemCartao = "picpayBlack.webp";
                        } else if (nomeCartao === "PICPAYGOLD" || nomeCartao === "PICPAYCARDGOLD" || nomeCartao === "PICPAYGOLD") {
                            imagemCartao = "picpayGold.webp";
                        } else if (nomeCartao === "MERCADOPAGO" || nomeCartao === "MERCADOLIVRE" || nomeCartao === "CARTAOMERCADOPAGO" || nomeCartao === "MERCADOPAGOVISA") {
                            imagemCartao = "mercadoPago.png";
                        } else if (nomeCartao === "ITAUAZULPLATINUM" || nomeCartao === "AZULPLATINUM" || nomeCartao === "AZULITAUPLATINUM") {
                            imagemCartao = "itauAzulPlatinum.avif";
                        } else if (nomeCartao === "ITAUAZULINFINITE" || nomeCartao === "AZULINFINITE" || nomeCartao === "AZULITAUVISAINFINITE") {
                            imagemCartao = "itauAzulInfinite.avif";
                        } else if (nomeCartao === "NEXTVISAPLATINUM" || nomeCartao === "NEXTPLATINUM" || nomeCartao === "NEXTVISAPLATINUM" || nomeCartao === "NEXT") {
                            imagemCartao = "NextVisaPlatinum.webp";
                        } else if (nomeCartao === "C6YELLOWPINKLOLILOP" || nomeCartao === "C6YELLOWPINK" || nomeCartao === "C6YELLOWLOLIPOP" || nomeCartao === "YELLOWPINK") {
                            imagemCartao = "c6YellowPink&Lolilop.png";
                        } else if (nomeCartao === "C6YELLOWPINEAPLE" || nomeCartao === "C6YELLOWABACAXI" || nomeCartao === "C6YELLOWPINEAPPLE" || nomeCartao === "YELLOWPINEAPLE" || nomeCartao === "C6YELLOW") {
                            imagemCartao = "c6YellowPineaple.png";
                        } else if (nomeCartao === "C6YELLOWBLUECOOLBLUE" || nomeCartao === "C6YELLOWBLUE" || nomeCartao === "C6YELLOWCOOLBLUE" || nomeCartao === "YELLOWBLUE") {
                            imagemCartao = "c6YellowBlue&CoolBlue.png";
                        } else {
                            imagemCartao = "cartaoGenerico.png";
                        }
                        
                const limite =
                    Number(
                        cartao.limite || 0
                    );

                const utilizado =
                    Number(
                        cartao.utilizado || 0
                    );

                const disponivel =
                    Number(
                        cartao.disponivel || 0
                    );

                const percentual =
                    limite > 0
                        ? (
                            utilizado /
                            limite
                        ) * 100
                        : 0;

                const percentualVisual =
                    Math.min(
                        Math.max(
                            percentual,
                            0
                        ),
                        100
                    );


                let classeBarra = "";

                if ( percentual >= 100) {
                    classeBarra =
                        "danger";

                } else if (
                    percentual >= 80
                ) {

                    classeBarra =
                        "warning";

                }


                const classeInativa =
                    cartao.ativo
                        ? ""
                        : "inactive";

                const status =
                    cartao.ativo
                        ? "Ativo"
                        : "Inativo";


    return `
    <div class="card-stack" onclick="trocarPosicaoCartao(this, event)">
        
        <div class="card-layer-back">
            <img src="./Imagens-Audios/cartoes/${imagemCartao}" alt="Design do Cartão" />
        </div>

        <article class="card-item card-layer-front ${classeInativa}">
            <div class="card-top">
                <div>
                    <span class="card-bank">${escaparHTML(cartao.banco)}</span>
                    <h3 class="card-name">${escaparHTML(cartao.nome)}</h3>
                </div>
                <span class="card-status">${status}</span>
            </div>

            <div class="card-chip"></div>

            <div class="card-limit-area">
                <div class="card-limit-block">
                    <span>Utilizado</span>
                    <strong>${formatarMoeda(utilizado)}</strong>
                </div>
                <div class="card-limit-block">
                    <span>Disponível</span>
                    <strong>${formatarMoeda(disponivel)}</strong>
                </div>
            </div>

            <div class="card-progress">
                <div class="card-progress-bar">
                    <div class="card-progress-fill ${classeBarra}" style="width: ${percentualVisual}%"></div>
                </div>
                <div class="card-progress-label">
                    <span>${percentual.toFixed(1)}% utilizado</span>
                    <span>Limite: ${formatarMoeda(limite)}</span>
                </div>
            </div>

            <div class="card-dates">
                <span>Fechamento: <strong>dia ${cartao.dia_fechamento}</strong></span>
                <span>Vencimento: <strong>dia ${cartao.dia_vencimento}</strong></span>
            </div>

            <div class="card-actions">
                <button type="button" class="card-action invoice" onclick="abrirFatura(${cartao.id})">Fatura</button>
                <button type="button" class="card-action" onclick="editarCartao(${cartao.id})">Editar</button>
                <button type="button" class="card-action" onclick="alternarCartao(${cartao.id})">${cartao.ativo ? "Desativar" : "Ativar"}</button>
                <button type="button" class="card-action delete" onclick="deletarCartao(${cartao.id})">Excluir</button>
            </div>
        </article>
    </div>
    `;
            }
        ).join("");

}


// ============================================================
// RESUMO
// ============================================================

function atualizarResumo() {

    const total =
        cartoes.length;

    const limite =
        cartoes.reduce(
            (soma, cartao) =>
                soma +
                Number(
                    cartao.limite || 0
                ),
            0
        );

    const utilizado =
        cartoes.reduce(
            (soma, cartao) =>
                soma +
                Number(
                    cartao.utilizado || 0
                ),
            0
        );

    const disponivel =
        limite - utilizado;


    totalCartoes.textContent =
        total;

    limiteTotal.textContent =
        formatarMoeda(limite);

    utilizadoTotal.textContent =
        formatarMoeda(utilizado);

    disponivelTotal.textContent =
        formatarMoeda(disponivel);

}


// ============================================================
// FORMULÁRIO
// ============================================================

// EDITAR
// ============================================================

function editarCartao(id) {

    const cartao =
        cartoes.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!cartao) {
        return;
    }


    cartaoId.value =
        cartao.id;

    nomeCartao.value =
        cartao.nome;

    bancoCartao.value =
        cartao.banco;

    limiteCartao.value =
        cartao.limite;

    diaFechamento.value =
        cartao.dia_fechamento;

    diaVencimento.value =
        cartao.dia_vencimento;


    formTitulo.textContent =
        "Editar cartão";

    salvarCartao.textContent =
        "Salvar alterações";

    cancelarEdicao.classList.remove(
        "hidden"
    );


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


window.editarCartao =
    editarCartao;


// ============================================================
// ATIVAR / DESATIVAR
// ============================================================

async function alternarCartao(id) {

    const cartao =
        cartoes.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!cartao) {
        return;
    }

   const dadosCartao = {
    nome:
        cartao.nome,

    banco:
        cartao.banco,

    limite:
        cartao.limite,

    dia_vencimento:
        cartao.dia_vencimento,

    dia_fechamento:
        cartao.dia_fechamento,

    ativo:
        !cartao.ativo

        }
    const respostaAtivo = await alternarAtivo(id, dadosCartao);    

        if (respostaAtivo === true){
        mostrarMensagem(
            "Status alterado com sucesso.",
            "success"
        );


        await carregarCartoes();} else {
                    console.error("Erro ao alterar cartão: a API retornou falha.");

        mostrarMensagem(
            
            "Erro ao alterar o cartão.",
            "error"
        );
    }
}


window.alternarCartao =
    alternarCartao;


// ============================================================
// EXCLUIR
// ============================================================

async function deletarCartao(id) {

    const confirmar =
        confirm(
            "Tem certeza que deseja excluir este cartão?"
        );

    if (!confirmar) {
        return;
    }


    const resultado = await excluirCartao(id);

    if (resultado === true) {
        mostrarMensagem(
            "Cartão excluído com sucesso!",
            "success"
        ) 
        await carregarCartoes();} 
        
        else {
        console.error("Erro ao excluir cartão: a API retornou falha.");

        mostrarMensagem(
            
            "Erro ao excluir o cartão.",
            "error"
        );
        }


}


window.deletarCartao =
    deletarCartao;


// ============================================================
// FATURA
// ============================================================

async function abrirFatura(id) {

    const agora =
        new Date();

    const mes =
        agora.getMonth() + 1;

    const ano =
        agora.getFullYear();


    const resultadoFatura = await verFatura(id, mes, ano);

    if (resultadoFatura === false) {
        console.error("Erro ao carregar a fatura: a API retornou falha.");

        mostrarMensagem(
            
            "Erro ao carregar a fatura.",
            "error"
        );
        return;

    } else {

        const total =
            formatarMoeda(
                resultadoFatura.total
            );


        const cartao =
            resultadoFatura.cartao;


        let detalhes =
            `Fatura de ${cartao.nome}

            Total: ${total}

            Fechamento: dia ${cartao.dia_fechamento}

            Vencimento: dia ${cartao.dia_vencimento}

            Transações: ${resultadoFatura.transacoes.length}`;


            alert(detalhes);

            }

}


window.abrirFatura =
    abrirFatura;


// ============================================================
// CANCELAR EDIÇÃO
// ============================================================

function registrarEventosCartoes() {
    if (cartaoForm) {
        cartaoForm.addEventListener(
            "submit",
            async evento => {
        
                evento.preventDefault();
        
        
                const id =
                    cartaoId.value;
        
        
                const dados = {
        
                    nome:
                        nomeCartao.value.trim(),
        
                    banco:
                        bancoCartao.value.trim(),
        
                    limite:
                        Number(
                            limiteCartao.value
                        ),
        
                    dia_vencimento:
                        Number(
                            diaVencimento.value
                        ),
        
                    dia_fechamento:
                        Number(
                            diaFechamento.value
                        ),
        
                    ativo:
                        true
        
                };
        
        
                if (
                    dados.dia_vencimento < 1 ||
                    dados.dia_vencimento > 31
                ) {
        
                    mostrarMensagem(
                        "O dia de vencimento deve estar entre 1 e 31.",
                        "error"
                    );
        
                    return;
        
                }
        
        
                if (
                    dados.dia_fechamento < 1 ||
                    dados.dia_fechamento > 31
                ) {
        
                    mostrarMensagem(
                        "O dia de fechamento deve estar entre 1 e 31.",
                        "error"
                    );
        
                    return;
        
                }
        
        
                salvarCartao.disabled =
                    true;
        
                salvarCartao.textContent =
                    id
                        ? "Salvando..."
                        : "Adicionando...";
        
                limparMensagem();
        
        
                    const resposta = await cadastrarCartoes(
                        id,
                        dados
                    );
        
                    if (resposta === true) {
        
                    mostrarMensagem(
                        "Cartão salvo com sucesso!",
                        "success"
                    );
        
                    limparFormulario();
        
                    await carregarCartoes();
                         } else {
        
                    console.error(
                        "Erro ao salvar cartão:"
                    );
        
                    mostrarMensagem(
                        
                        "Erro ao salvar cartão.",
                        "error"
                    ); }
        
                    salvarCartao.disabled =
                        false;
        
                    salvarCartao.textContent =
                        "Adicionar cartão";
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

    cartaoId.value = "";

    nomeCartao.value = "";

    bancoCartao.value = "";

    limiteCartao.value = "0";

    diaFechamento.value = "";

    diaVencimento.value = "";

    formTitulo.textContent =
        "Adicionar cartão";

    salvarCartao.textContent =
        "Adicionar cartão";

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

export async function iniciarCartoes() {
    capturarElementosCartoes();
    registrarEventosCartoes();
    await carregarCartoes();
}
