// ============================================================
// IMPORT
// ============================================================

import { transacoesAPI, transacoesReservadasAPI, custosRecorrentesAPI, escaparHTML, formatarMoeda } from "../API.js";
import { atualizarMesNaTela, ajustarMesSelecionado, mesSelecionado, anoSelecionado } from "../dashboard.js";
// ============================================================
// ELEMENTOS
// ============================================================


let transactionModal, closeTransactionModal, transactionModalIcon;
let transactionModalTitle, transactionModalDate, transactionModalType;
let transactionModalCategory, transactionModalValue, calendarDays;
let transactionModalDescription, transactionModalSource;
let calMesAnterior, calProximoMes, calMesAtual, calAnoAtual;
let calendarController;

function capturarElementosCalendario() {
    transactionModal = document.getElementById("transactionModal");
    closeTransactionModal = document.getElementById("closeTransactionModal");
    transactionModalIcon = document.getElementById("transactionModalIcon");
    transactionModalTitle = document.getElementById("transactionModalTitle");
    transactionModalDate = document.getElementById("transactionModalDate");
    transactionModalType = document.getElementById("transactionModalType");
    transactionModalCategory = document.getElementById("transactionModalCategory");
    transactionModalValue = document.getElementById("transactionModalValue");
    calendarDays = document.getElementById("calendarDays");
    transactionModalDescription = document.getElementById("transactionModalDescription");
    transactionModalSource = document.getElementById("transactionModalSource");
    calMesAnterior = document.getElementById("calMesAnterior");
    calProximoMes = document.getElementById("calProximoMes");
    calMesAtual = document.getElementById("calMesAtual");
    calAnoAtual = document.getElementById("calAnoAtual");
}

function atualizarCabecalhoCalendario() {
    const meses = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
    if (calMesAtual) calMesAtual.textContent = meses[mesSelecionado];
    if (calAnoAtual) calAnoAtual.textContent = String(anoSelecionado);
}

async function navegarMesCalendario(delta) {
    ajustarMesSelecionado(delta);
    atualizarCabecalhoCalendario();
    await carregarCalendario();
}

function registrarEventosCalendario() {
    calendarController?.abort();
    calendarController = new AbortController();
    const signal = calendarController.signal;
    closeTransactionModal?.addEventListener("click", fecharModal, { signal });
    transactionModal?.addEventListener("click", event => {
        if (event.target === transactionModal) fecharModal();
    }, { signal });
    calMesAnterior?.addEventListener("click", () => navegarMesCalendario(-1), { signal });
    calProximoMes?.addEventListener("click", () => navegarMesCalendario(1), { signal });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") fecharModal();
    }, { signal });
}

let calMesAnterior = document.getElementById("calMesAnterior");
let calProximoMes = document.getElementById("calProximoMes");

// ============================================================
// DATA
// ============================================================

function formatarData(data) {

    if (!data) {
        return "-";
    }

    const objeto =
        new Date(data);

    if (
        Number.isNaN(
            objeto.getTime()
        )
    ) {
        return "-";
    }

    return objeto.toLocaleDateString(
        "pt-BR"
    );
}


function obterDataISO(data) {

    if (!data) {
        return null;
    }

    const objeto =
        new Date(data);

    if (
        Number.isNaN(
            objeto.getTime()
        )
    ) {
        return null;
    }

    return objeto;
}


function obterChaveDia(data) {

    const objeto =
        obterDataISO(data);

    if (!objeto) {
        return null;
    }

    const ano =
        objeto.getFullYear();

    const mes =
        String(
            objeto.getMonth() + 1
        ).padStart(2, "0");

    const dia =
        String(
            objeto.getDate()
        ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

// ============================================================
// GERAÇÃO DE OCORRÊNCIAS DOS CUSTOS
// ============================================================

function ultimoDiaDoMes(
    ano,
    mes
    ) {

    return new Date(
        ano,
        mes + 1,
        0
    ).getDate();
}


function gerarDatasCusto(
    custo
    ) {

    const eventos = [];

    if (!custo) {
        return eventos;
    }


    const inicio =
        new Date(
            `${custo.data_inicio}T12:00:00`
        );


    if (
        Number.isNaN(
            inicio.getTime()
        )
    ) {
        return eventos;
    }


    let fim;

    if (custo.data_fim) {

        fim =
            new Date(
                `${custo.data_fim}T12:00:00`
            );

    } else {

        fim =
            new Date(
                anoSelecionado + 1,
                mesSelecionado,
                0,
                12
            );
    }


    if (
        custo.frequencia ===
        "mensal"
    ) {

        const dias =
            Array.isArray(
                custo.dias
            )
                ? custo.dias
                : [];


        if (!dias.length) {
            return eventos;
        }


        let cursor =
            new Date(
                inicio.getFullYear(),
                inicio.getMonth(),
                1,
                12
            );


        while (
            cursor <= fim
        ) {

            const ano =
                cursor.getFullYear();

            const mes =
                cursor.getMonth();

            const ultimo =
                ultimoDiaDoMes(
                    ano,
                    mes
                );


            dias.forEach(
                dia => {

                    const numero =
                        Math.min(
                            Number(dia),
                            ultimo
                        );


                    const data =
                        new Date(
                            ano,
                            mes,
                            numero,
                            12
                        );


                    if (
                        data >= inicio &&
                        data <= fim &&
                        data.getMonth() === mesSelecionado &&
                        data.getFullYear() === anoSelecionado
                    ) {

                        eventos.push({
                            id:
                                `custo-${custo.id}-${data.toISOString()}`,
                            tipo:
                                "custo",
                            categoria:
                                custo.categoria ||
                                "Custo",
                            valor:
                                Number(
                                    custo.valor
                                ) || 0,
                            descricao:
                                custo.descricao ||
                                "Custo recorrente",
                            data:
                                data.toISOString(),
                            conta:
                                custo.conta ||
                                null,
                            cartao:
                                custo.cartao ||
                                null,
                            origem:
                                "Custo recorrente"
                        });
                    }
                }
            );


            cursor.setMonth(
                cursor.getMonth() + 1
            );
        }
    }


    if (
        custo.frequencia ===
        "anual" &&
        custo.data_anual
    ) {

        const dataAnual =
            new Date(
                `${custo.data_anual}T12:00:00`
            );


        if (
            !Number.isNaN(
                dataAnual.getTime()
            ) &&
            dataAnual.getFullYear() <=
                anoSelecionado
        ) {

            const data =
                new Date(
                    anoSelecionado,
                    dataAnual.getMonth(),
                    Math.min(
                        dataAnual.getDate(),
                        ultimoDiaDoMes(
                            anoSelecionado,
                            dataAnual.getMonth()
                        )
                    ),
                    12
                );


            if (
                data >= inicio &&
                data <= fim &&
                data.getMonth() === mesSelecionado
            ) {

                eventos.push({
                    id:
                        `custo-${custo.id}-${data.toISOString()}`,
                    tipo:
                        "custo",
                    categoria:
                        custo.categoria ||
                        "Custo",
                    valor:
                        Number(
                            custo.valor
                        ) || 0,
                    descricao:
                        custo.descricao ||
                        "Custo recorrente",
                    data:
                        data.toISOString(),
                    conta:
                        custo.conta ||
                        null,
                    cartao:
                        custo.cartao ||
                        null,
                    origem:
                        "Custo recorrente"
                });
            }
        }
    }


    return eventos;
}


// ============================================================
// ORGANIZAÇÃO DOS EVENTOS
// ============================================================

function adicionarEvento(
    mapa,
    evento
    ) {

    const chave =
        obterChaveDia(
            evento.data
        );


    if (!chave) {
        return;
    }


    if (!mapa[chave]) {

        mapa[chave] = [];
    }


    mapa[chave].push(
        evento
    );
}


function prepararEventos(
    transacoes,
    reservadas,
    custos
    ) {

    const mapa = {};


    transacoes.forEach(
        transacao => {

            const data =
                obterDataISO(
                    transacao.data
                );


            if (!data) {
                return;
            }


            if (
                data.getMonth() !==
                mesSelecionado ||
                data.getFullYear() !==
                anoSelecionado
            ) {
                return;
            }


            adicionarEvento(
                mapa,
                {
                    ...transacao,
                    tipo:
                        String(
                            transacao.tipo ||
                            "gasto"
                        ).toLowerCase(),
                    origem:
                        "Transação"
                }
            );
        }
    );


    reservadas.forEach(
        reservada => {

            if (
                reservada.executada ===
                true
            ) {
                return;
            }


            const data =
                obterDataISO(
                    reservada.data
                );


            if (!data) {
                return;
            }


            if (
                data.getMonth() !==
                mesSelecionado ||
                data.getFullYear() !==
                anoSelecionado
            ) {
                return;
            }


            adicionarEvento(
                mapa,
                {
                    ...reservada,
                    tipo:
                        "reservada",
                    origem:
                        "Transação reservada"
                }
            );
        }
    );


    custos.forEach(
        custo => {

            const eventos =
                gerarDatasCusto(
                    custo
                );


            eventos.forEach(
                evento => {

                    adicionarEvento(
                        mapa,
                        evento
                    );
                }
            );
        }
    );


    Object.values(mapa)
        .forEach(
            eventos => {

                eventos.sort(
                    (
                        a,
                        b
                    ) =>
                        new Date(
                            a.data
                        ) -
                        new Date(
                            b.data
                        )
                );
            }
        );


    return mapa;
}


// ============================================================
// CALENDÁRIO
// ============================================================

function renderizarCalendario(
    mapaEventos
    ) {

    if (!calendarDays) {
        return;
    }


    calendarDays.innerHTML =
        "";


    const primeiroDia =
        new Date(
            anoSelecionado,
            mesSelecionado,
            1
        );


    const ultimoDia =
        new Date(
            anoSelecionado,
            mesSelecionado + 1,
            0
        );


    const quantidadeDias =
        ultimoDia.getDate();


    const primeiroDiaSemana =
        primeiroDia.getDay();


    const totalCelulas =
        Math.ceil(
            (
                primeiroDiaSemana +
                quantidadeDias
            ) / 7
        ) * 7;


    const hoje =
        new Date();


    const hojeChave =
        `${hoje.getFullYear()}-${String(
            hoje.getMonth() + 1
        ).padStart(2, "0")}-${String(
            hoje.getDate()
        ).padStart(2, "0")}`;


    for (
        let indice = 0;
        indice < totalCelulas;
        indice++
    ) {

        const numeroDia =
            indice -
            primeiroDiaSemana +
            1;


        const celula =
            document.createElement(
                "div"
            );

        celula.className =
            "calendar-day";


        if (
            numeroDia < 1
        ) {

            const dataAnterior =
                new Date(
                    anoSelecionado,
                    mesSelecionado,
                    numeroDia
                );

            celula.classList.add(
                "other-month"
            );


            const numero =
                dataAnterior.getDate();


            celula.innerHTML = `
                <div class="calendar-day-number">
                    ${numero}
                </div>
                <div class="calendar-events"></div>
            `;

            calendarDays.appendChild(
                celula
            );

            continue;
        }


        if (
            numeroDia >
            quantidadeDias
        ) {

            const dataPosterior =
                new Date(
                    anoSelecionado,
                    mesSelecionado,
                    numeroDia
                );

            celula.classList.add(
                "other-month"
            );


            const numero =
                dataPosterior.getDate();


            celula.innerHTML = `
                <div class="calendar-day-number">
                    ${numero}
                </div>
                <div class="calendar-events"></div>
            `;

            calendarDays.appendChild(
                celula
            );

            continue;
        }


        const dia =
            String(
                numeroDia
            ).padStart(2, "0");


        const mes =
            String(
                mesSelecionado + 1
            ).padStart(2, "0");


        const chave =
            `${anoSelecionado}-${mes}-${dia}`;


        if (
            chave ===
            hojeChave
        ) {

            celula.classList.add(
                "today"
            );
        }


        const eventos =
            mapaEventos[chave] ||
            [];


        celula.innerHTML = `
            <div class="calendar-day-number">
                ${numeroDia}
            </div>

            <div class="calendar-events">
            </div>
        `;


        const containerEventos =
            celula.querySelector(
                ".calendar-events"
            );


        eventos.forEach(
            evento => {

                const botao =
                    document.createElement(
                        "button"
                    );


                const tipo =
                    String(
                        evento.tipo ||
                        "gasto"
                    ).toLowerCase();


                let classe =
                    "gasto";

                let icone =
                    "💸";

                let titulo =
                    evento.categoria ||
                    "Gasto";


                if (
                    tipo ===
                    "ganho"
                ) {

                    classe =
                        "ganho";

                    icone =
                        "💲";

                    titulo =
                        evento.categoria ||
                        "Ganho";

                } else if (
                    tipo ===
                    "custo"
                ) {

                    classe =
                        "custo";

                    icone =
                        "🕒";

                    titulo =
                        evento.categoria ||
                        "Custo";

                } else if (
                    tipo ===
                    "reservada"
                ) {

                    classe =
                        "reservada";

                    icone =
                        "📌";

                    titulo =
                        evento.categoria ||
                        "Reservada";
                }


                botao.className =
                    `calendar-event ${classe}`;


                botao.type =
                    "button";


                botao.dataset.evento =
                    JSON.stringify(
                        evento
                    );


                botao.innerHTML = `
                    <span class="calendar-event-icon">
                        ${icone}
                    </span>

                    <span class="calendar-event-text">
                        ${escaparHTML(
                            titulo
                        )}
                    </span>
                `;


                botao.addEventListener(
                    "click",
                    () => {

                        abrirDetalhesTransacao(
                            evento
                        );
                    }
                );


                containerEventos.appendChild(
                    botao
                );
            }
        );


        calendarDays.appendChild(
            celula
        );
    }
}


// ============================================================
// POPUP
// ============================================================

function abrirDetalhesTransacao(
    evento
    ) {

    if (!transactionModal) {
        return;
    }


    const tipo =
        String(
            evento?.tipo ||
            "gasto"
        ).toLowerCase();


    let icone =
        "💸";

    let titulo =
        "Gasto";


    if (
        tipo ===
        "ganho"
    ) {

        icone =
            "💲";

        titulo =
            "Ganho";

    } else if (
        tipo ===
        "custo"
    ) {

        icone =
            "🕒";

        titulo =
            "Custo recorrente";

    } else if (
        tipo ===
        "reservada"
    ) {

        icone =
            "📌";

        titulo =
            "Transação reservada";
    }


    if (transactionModalIcon) {

        transactionModalIcon.textContent =
            icone;
    }


    if (transactionModalTitle) {

        transactionModalTitle.textContent =
            evento.categoria ||
            titulo;
    }


    if (transactionModalDate) {

        transactionModalDate.textContent =
            formatarData(
                evento.data
            );
    }


    if (transactionModalType) {

        transactionModalType.textContent =
            titulo;
    }


    if (transactionModalCategory) {

        transactionModalCategory.textContent =
            evento.categoria ||
            "Sem categoria";
    }


    if (transactionModalValue) {

        const valor =
            Number(
                evento.valor
            ) || 0;


        const sinal =
            tipo === "ganho"
                ? "+ "
                : "- ";


        transactionModalValue.textContent =
            `${sinal}${formatarMoeda(valor)}`;
    }


    if (
        transactionModalDescription
    ) {

        transactionModalDescription.textContent =
            evento.descricao ||
            "Sem descrição";
    }


    if (
        transactionModalSource
    ) {

        const conta =
            evento.conta;

        const cartao =
            evento.cartao;


        transactionModalSource.textContent =
            conta?.nome ||
            cartao?.nome ||
            evento.origem ||
            "Não informado";
    }


    transactionModal.classList.remove(
        "hidden"
    );
}


function fecharModal() {

    if (!transactionModal) {
        return;
    }

    transactionModal.classList.add(
        "hidden"
    );
}


// ============================================================
// CARREGAR CALENDÁRIO
// ============================================================

async function carregarCalendario() {

    try {

        atualizarMesNaTela();
        atualizarCabecalhoCalendario();

        const mapaEventos =
            prepararEventos(
                transacoesAPI,
                transacoesReservadasAPI,
                custosRecorrentesAPI
            );


        renderizarCalendario(
            mapaEventos
        );

    } catch (erro) {

        console.error(
            "Erro ao carregar calendário:",
            erro
        );
    }
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

export async function iniciarCalendario() {
    capturarElementosCalendario();
    registrarEventosCalendario();
    atualizarMesNaTela();
    atualizarCabecalhoCalendario();
    await carregarCalendario();
}