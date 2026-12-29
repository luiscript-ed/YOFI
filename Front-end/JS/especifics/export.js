import {
    buscarDadosIntegracoes,
    buscarDestinosImportacao,
    importarTransacaoIntegracao,
    registrarHistoricoImportacao as registrarHistoricoImportacaoAPI,
    registrarHistoricoExportacao as registrarHistoricoExportacaoAPI,
    buscarHistoricoIntegracoes,
    escaparHTML
} from "../API.js";

// ============================================================
// ESTADO DOS DADOS FINANCEIROS
// ============================================================

let dadosFinanceiros = {
    transacoes: [],
    contas: [],
    cartoes: [],
    objetivos: [],
    orcamentos: []
};

// ============================================================
// ELEMENTOS DA PÁGINA
// ============================================================

let fileInput;
let importBtn;
let exportBtn;
let exportFormat;

// ============================================================
// DADOS FINANCEIROS
// ============================================================

async function carregarDadosFinanceiros(chavesSelecionadas = []) {
    dadosFinanceiros = await buscarDadosIntegracoes(chavesSelecionadas);
    return dadosFinanceiros;
}

async function carregarDestinosImportacao() {
    const destinos = await buscarDestinosImportacao();

    dadosFinanceiros.contas = destinos.contas;
    dadosFinanceiros.cartoes = destinos.cartoes;

    return destinos;
}

// ============================================================
// PARTE DA IMPORTAÇÃO
// ============================================================

let arquivoSelecionado = null;
let importacoesPendentes = [];
let totalRegistrosImportacao = 0;
let registrosInvalidosImportacao = 0;

function criarAreaPreview() {
    let preview = document.getElementById(
        "importPreview"
    );

    if (preview) {
        return preview;
    }

    preview = document.createElement("div");
    preview.id = "importPreview";
    preview.className = "import-preview";
    preview.style.display = "none";

    const cardImportar =
        document.querySelector(".sections .card-section");

    if (cardImportar) {
        cardImportar.appendChild(preview);
    } else {
        document.body.appendChild(preview);
    }

    return preview;
}


function detectarTipoArquivo(arquivo) {
    const nome =
        String(arquivo?.name || "").toLowerCase();

    if (nome.endsWith(".csv")) {
        return "csv";
    }

    if (nome.endsWith(".ofx")) {
        return "ofx";
    }

    return null;
}


async function lerArquivo(arquivo) {
    if (!arquivo) {
        throw new Error(
            "Nenhum arquivo selecionado."
        );
    }

    const tipo = detectarTipoArquivo(arquivo);

    if (!tipo) {
        throw new Error(
            "Formato não suportado. Use CSV ou OFX."
        );
    }

    const texto = await arquivo.text();

    if (!texto.trim()) {
        throw new Error(
            "O arquivo está vazio."
        );
    }

    if (tipo === "csv") {
        return lerCSV(texto);
    }

    return lerOFX(texto);
}


function detectarDelimitador(linha) {
    const opcoes = [",", ";", "\t"];

    let melhor = ",";
    let maior = 0;

    opcoes.forEach(delimitador => {
        let quantidade = 0;
        let dentroAspas = false;

        for (let i = 0; i < linha.length; i++) {
            const caractere = linha[i];

            if (caractere === '"') {
                if (
                    dentroAspas &&
                    linha[i + 1] === '"'
                ) {
                    i++;
                    continue;
                }

                dentroAspas = !dentroAspas;
                continue;
            }

            if (
                caractere === delimitador &&
                !dentroAspas
            ) {
                quantidade++;
            }
        }

        if (quantidade > maior) {
            maior = quantidade;
            melhor = delimitador;
        }
    });

    return melhor;
}


function normalizarNomeCampo(nome) {
    return String(nome || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}


function encontrarCampo(objeto, nomes) {
    const chaves = Object.keys(objeto);

    for (const nome of nomes) {
        const procurado =
            normalizarNomeCampo(nome);

        const chave = chaves.find(
            item =>
                normalizarNomeCampo(item) ===
                procurado
        );

        if (chave) {
            return objeto[chave];
        }
    }

    return null;
}


function converterValor(valor) {
    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {
        return 0;
    }

    if (typeof valor === "number") {
        return valor;
    }

    let texto = String(valor)
        .trim()
        .replace(/\s/g, "");

    if (
        texto.includes(",") &&
        texto.includes(".")
    ) {
        if (
            texto.lastIndexOf(",") >
            texto.lastIndexOf(".")
        ) {
            texto = texto
                .replace(/\./g, "")
                .replace(",", ".");
        } else {
            texto = texto.replace(/,/g, "");
        }
    } else if (texto.includes(",")) {
        texto = texto.replace(",", ".");
    }

    texto = texto.replace(/[^\d.-]/g, "");

    const numero = Number(texto);

    return Number.isFinite(numero)
        ? numero
        : 0;
}


function dataCalendarioValida(ano, mes, dia) {
    if (!Number.isInteger(ano) || !Number.isInteger(mes) ||
        !Number.isInteger(dia) || ano < 1 || mes < 1 ||
        mes > 12 || dia < 1) return false;

    const data = new Date(0);
    data.setUTCHours(0, 0, 0, 0);
    data.setUTCFullYear(ano, mes - 1, dia);

    return data.getUTCFullYear() === ano &&
        data.getUTCMonth() === mes - 1 &&
        data.getUTCDate() === dia;
}

function dataISOValida(valor) {
    const match = String(valor || "").trim()
        .match(/^(\d{4})-(\d{2})-(\d{2})$/);

    return !!match && dataCalendarioValida(
        Number(match[1]), Number(match[2]), Number(match[3])
    );
}

function normalizarData(valor) {
    if (valor === null || valor === undefined || valor === "") return null;

    const texto = String(valor).trim();
    const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])(?:.*)?$/);

    if (iso) {
        return dataCalendarioValida(
            Number(iso[1]), Number(iso[2]), Number(iso[3])
        ) ? iso[1] + "-" + iso[2] + "-" + iso[3] : null;
    }

    let partes = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!partes) partes = texto.match(/^(\d{2})-(\d{2})-(\d{4})$/);

    if (partes) {
        const dia = Number(partes[1]);
        const mes = Number(partes[2]);
        const ano = Number(partes[3]);

        if (!dataCalendarioValida(ano, mes, dia)) return null;

        return String(ano).padStart(4, "0") + "-" +
            String(mes).padStart(2, "0") + "-" +
            String(dia).padStart(2, "0");
    }

    const data = new Date(texto);
    if (Number.isNaN(data.getTime())) return null;

    const ano = data.getFullYear();
    const mes = data.getMonth() + 1;
    const dia = data.getDate();

    if (!dataCalendarioValida(ano, mes, dia)) return null;

    return String(ano).padStart(4, "0") + "-" +
        String(mes).padStart(2, "0") + "-" +
        String(dia).padStart(2, "0");
}


function normalizarTipo(valor, valorNumerico = 0) {
    const tipo = normalizarNomeCampo(valor);

    if (
        tipo === "ganho" ||
        tipo === "receita" ||
        tipo === "credito" ||
        tipo === "credit"
    ) {
        return "ganho";
    }

    if (
        tipo === "gasto" ||
        tipo === "despesa" ||
        tipo === "debito" ||
        tipo === "debit"
    ) {
        return "gasto";
    }

    return valorNumerico < 0
        ? "gasto"
        : "ganho";
}


function normalizarTransacao(objeto) {
    let valorOriginal =
        encontrarCampo(
            objeto,
            [
                "valor",
                "amount",
                "value",
                "quantia"
            ]
        );

    let valor = converterValor(
        valorOriginal
    );

    const tipoOriginal =
        encontrarCampo(
            objeto,
            [
                "tipo",
                "type",
                "transactionType"
            ]
        );

    const data =
        normalizarData(
            encontrarCampo(
                objeto,
                [
                    "data",
                    "date",
                    "transactionDate",
                    "dataTransacao"
                ]
            )
        );

    const descricao =
        encontrarCampo(
            objeto,
            [
                "descricao",
                "description",
                "memo",
                "histórico",
                "historico",
                "nome"
            ]
        );

    const categoria =
        encontrarCampo(
            objeto,
            [
                "categoria",
                "category"
            ]
        );

    const conta_id =
        encontrarCampo(
            objeto,
            [
                "conta_id",
                "contaId",
                "account_id",
                "accountId"
            ]
        );

    const cartao_id =
        encontrarCampo(
            objeto,
            [
                "cartao_id",
                "cartaoId",
                "card_id",
                "cardId"
            ]
        );

    const tipo =
        normalizarTipo(
            tipoOriginal,
            valor
        );

    if (valor < 0) {
        valor = Math.abs(valor);
    }

    return {
        tipo,
        categoria:
            String(
                categoria || "Importado"
            ).trim(),
        valor,
        descricao:
            String(
                descricao || "Transação importada"
            ).trim(),
        data,
        conta_id: conta_id ? Number(conta_id) : null,
        cartao_id: cartao_id ? Number(cartao_id) : null
    };
}


function separarCSVRegistros(texto, delimitador) {
    const registros = [];
    let registro = [];
    let campo = "";
    let dentroAspas = false;
    let campoEntreAspas = false;
    let aposAspas = false;

    const finalizarCampo = () => {
        registro.push(campoEntreAspas ? campo : campo.trim());
        campo = "";
        campoEntreAspas = false;
        aposAspas = false;
    };
    const finalizarRegistro = () => {
        finalizarCampo();
        registros.push(registro);
        registro = [];
    };

    for (let i = 0; i < texto.length; i++) {
        const c = texto[i];

        if (dentroAspas) {
            if (c === '"') {
                if (texto[i + 1] === '"') {
                    campo += '"';
                    i++;
                } else {
                    dentroAspas = false;
                    aposAspas = true;
                }
                continue;
            }
            if (c === "\r") {
                if (texto[i + 1] === "\n") i++;
                campo += "\n";
                continue;
            }
            campo += c;
            continue;
        }

        if (c === delimitador) {
            finalizarCampo();
            continue;
        }
        if (c === "\r" || c === "\n") {
            if (c === "\r" && texto[i + 1] === "\n") i++;
            finalizarRegistro();
            continue;
        }
        if (c === '"') {
            if (campo.length === 0 && !aposAspas) {
                dentroAspas = true;
                campoEntreAspas = true;
                continue;
            }
            throw new Error("O CSV contém aspas em uma posição inválida.");
        }
        if (aposAspas) {
            if (c === " " || c === "\t") continue;
            throw new Error("O CSV contém conteúdo depois do fechamento de aspas.");
        }
        campo += c;
    }

    if (dentroAspas) {
        throw new Error("O CSV contém um campo entre aspas que não foi fechado.");
    }
    if (campo.length || registro.length || campoEntreAspas || aposAspas) {
        finalizarRegistro();
    }
    return registros;
}

function removerProtecaoFormulaCSV(valor) {
    const texto = String(valor ?? "");
    return /^\t[\u0000-\u0020\uFEFF]*[=+\-@＝＋－＠]/u.test(texto)
        ? texto.slice(1)
        : texto;
}

function converterRegistrosCSV(registros, arquivoYOFI = false) {
    if (registros.length < 2) return [];

    const cabecalhos = registros[0].map(
        cabecalho => String(cabecalho || "").trim()
    );

    if (!cabecalhos.length || cabecalhos.every(item => !item)) {
        throw new Error("O CSV não possui cabeçalhos válidos.");
    }

    const transacoes = [];
    for (let i = 1; i < registros.length; i++) {
        const valores = registros[i];
        if (valores.every(valor => String(valor ?? "").trim() === "")) continue;

        if (valores.length > cabecalhos.length) {
            throw new Error(
                "O CSV possui mais colunas do que o cabeçalho na linha " +
                (i + 1) + "."
            );
        }

        const objeto = {};
        cabecalhos.forEach((cabecalho, indice) => {
            let valor = valores[indice] ?? "";
            if (arquivoYOFI) valor = removerProtecaoFormulaCSV(valor);
            objeto[cabecalho] = valor;
        });

        transacoes.push(normalizarTransacao(objeto));
    }
    return transacoes;
}

function lerCSV(texto) {
    const conteudo = String(texto || "").replace(/^\uFEFF/, "");
    const linhas = conteudo.split(/\r?\n/);
    const primeiraLinhaTabela = linhas.find(
        linha => linha.trim() && !/^###\s*/.test(linha.trim())
    );
    const delimitador = detectarDelimitador(
        primeiraLinhaTabela || linhas[0] || ","
    );

    const registros = separarCSVRegistros(conteudo, delimitador).filter(
        registro => !registro.every(
            valor => String(valor ?? "").trim() === ""
        )
    );

    if (!registros.length) throw new Error("O arquivo CSV está vazio.");

    const possuiSecoesYOFI = registros.some(
        registro => registro.length === 1 &&
            /^###\s*.+$/.test(String(registro[0] || "").trim())
    );

    if (!possuiSecoesYOFI) {
        const transacoes = converterRegistrosCSV(registros);
        if (!transacoes.length) {
            throw new Error(
                "O CSV precisa possuir cabeçalho e pelo menos uma transação."
            );
        }
        return transacoes;
    }

    const transacoes = [];
    let encontrouSecaoTransacoes = false;

    for (let i = 0; i < registros.length; i++) {
        const registro = registros[i];
        if (
            registro.length !== 1 ||
            !/^###\s*.+$/.test(String(registro[0] || "").trim())
        ) continue;

        const secao = normalizarNomeCampo(
            String(registro[0]).replace(/^###\s*/, "")
        );
        if (secao !== "transacoes") continue;

        encontrouSecaoTransacoes = true;
        let fimSecao = i + 1;

        while (
            fimSecao < registros.length &&
            !(
                registros[fimSecao].length === 1 &&
                /^###\s*.+$/.test(
                    String(registros[fimSecao][0] || "").trim()
                )
            )
        ) fimSecao++;

        const conteudoSecao = registros.slice(i + 1, fimSecao);
        const primeiro = conteudoSecao[0];

        if (
            !primeiro ||
            (
                primeiro.length === 1 &&
                normalizarNomeCampo(primeiro[0]) === "nenhumregistro"
            )
        ) {
            i = fimSecao - 1;
            continue;
        }

        transacoes.push(...converterRegistrosCSV(conteudoSecao, true));
        i = fimSecao - 1;
    }

    if (!encontrouSecaoTransacoes) {
        throw new Error("O CSV do YOFI não contém uma seção de transações.");
    }
    if (!transacoes.length) {
        throw new Error("A seção de transações do CSV não contém registros.");
    }
    return transacoes;
}


// ============================================================
// LEITURA OFX
// ============================================================

function decodificarEntidadesOFX(valor) {
    return String(valor ?? "").replace(
        /&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,
        (entidade, codigo) => {
            const c = codigo.toLowerCase();
            if (c === "amp") return "&";
            if (c === "lt") return "<";
            if (c === "gt") return ">";
            if (c === "quot") return '"';
            if (c === "apos") return "'";
            if (c.startsWith("#x")) return String.fromCodePoint(parseInt(c.slice(2), 16));
            if (c.startsWith("#")) return String.fromCodePoint(parseInt(c.slice(1), 10));
            return entidade;
        }
    ).trim();
}

function obterTagOFX(texto, tag) {
    const fechada = new RegExp(
        "<" + tag + "\\b[^>]*>([\\s\\S]*?)<\\/" + tag + "\\s*>",
        "i"
    );
    let resultado = texto.match(fechada);

    if (!resultado) {
        const sgml = new RegExp(
            "(?:^|\\r?\\n)\\s*<" + tag + "\\s*>([^\\r\\n<]*)",
            "i"
        );
        resultado = texto.match(sgml);
    }

    return resultado ? decodificarEntidadesOFX(resultado[1]) : null;
}

function extrairBlocosTransacaoOFX(texto) {
    const xml = [
        ...texto.matchAll(/<STMTTRN\b[^>]*>([\s\S]*?)<\/STMTTRN\s*>/gi)
    ].map(item => item[1]);

    if (xml.length) return xml;

    const aberturas = [...texto.matchAll(/<STMTTRN\s*>/gi)];
    return aberturas.map((abertura, indice) => {
        const inicio = abertura.index + abertura[0].length;
        const proxima = aberturas[indice + 1]?.index;
        const fechamento = texto.indexOf("</BANKTRANLIST", inicio);
        const fins = [proxima, fechamento].filter(
            valor => Number.isInteger(valor) && valor >= inicio
        );
        return texto.slice(inicio, fins.length ? Math.min(...fins) : texto.length);
    });
}

function lerOFX(texto) {
    const conteudo = String(texto || "");
    const blocos = extrairBlocosTransacaoOFX(conteudo);

    if (!blocos.length) {
        throw new Error("Nenhuma transação foi encontrada no arquivo OFX.");
    }

    const legadoYOFI =
        /<OFXHEADER>\s*100\s*<\/OFXHEADER>/i.test(conteudo) ||
        /<DATA>\s*OFXSGML\s*<\/DATA>/i.test(conteudo);

    return blocos.map(bloco => {
        const valor = converterValor(obterTagOFX(bloco, "TRNAMT"));
        const dataRaw = obterTagOFX(bloco, "DTPOSTED");
        const match = dataRaw?.match(/^(\d{4})(\d{2})(\d{2})/);
        const data = match
            ? normalizarData(match[1] + "-" + match[2] + "-" + match[3])
            : null;

        const nome = obterTagOFX(bloco, "NAME");
        const memo = obterTagOFX(bloco, "MEMO");
        const fitid = obterTagOFX(bloco, "FITID") || "";
        const categoriaTag = obterTagOFX(bloco, "CATEGORY");
        const tipo = obterTagOFX(bloco, "TRNTYPE");

        const formatoYOFI = legadoYOFI || fitid.startsWith("YOFI-");
        const categoria = formatoYOFI ? nome || "Importado" : categoriaTag || "Importado";
        const descricao = formatoYOFI
            ? memo || nome || "Transação OFX"
            : nome || memo || "Transação OFX";

        return normalizarTransacao({tipo, categoria, valor, descricao, data});
    });
}


function validarTransacoes(transacoes) {
    const validas = [];
    const erros = [];

    transacoes.forEach((transacao, indice) => {
        const linha = indice + 1;
        const data = normalizarData(transacao?.data);

        if (!data || !dataISOValida(data)) {
            erros.push("Linha " + linha + ": data inválida.");
            return;
        }

        const valor = Number(transacao?.valor);
        if (!Number.isFinite(valor) || valor <= 0) {
            erros.push("Linha " + linha + ": valor inválido.");
            return;
        }

        if (!["ganho", "gasto"].includes(transacao?.tipo)) {
            erros.push("Linha " + linha + ": tipo inválido.");
            return;
        }

        validas.push({...transacao, data, valor});
    });

    return {validas, erros};
}


// ============================================================
// DESTINO DA IMPORTAÇÃO// ============================================================
// DESTINO DA IMPORTAÇÃO
// ============================================================

function criarSeletorDestino() {
    let area =
        document.getElementById(
            "importDestination"
        );

    if (area) {
        return area;
    }

    area = document.createElement("div");
    area.id = "importDestination";
    area.className = "import-destination";

    const titulo =
        document.createElement("label");

    titulo.textContent =
        "Destino das transações:";

    const select =
        document.createElement("select");

    select.id = "importDestinationSelect";
    select.className = "custom-select";

    const vazio =
        document.createElement("option");

    vazio.value = "";
    vazio.textContent =
        "Selecione uma conta ou cartão";

    select.appendChild(vazio);

    dadosFinanceiros.contas
        .filter(conta => conta.ativo !== false)
        .forEach(
        conta => {
            const option =
                document.createElement("option");

            option.value =
                `conta:${conta.id}`;

            option.textContent =
                `Conta: ${
                    conta.nome ||
                    `Conta ${conta.id}`
                }`;

            select.appendChild(option);
        }
    );

    dadosFinanceiros.cartoes
        .filter(cartao => cartao.ativo !== false)
        .forEach(
        cartao => {
            const option =
                document.createElement("option");

            option.value =
                `cartao:${cartao.id}`;

            option.textContent =
                `Cartão: ${
                    cartao.nome ||
                    cartao.banco ||
                    `Cartão ${cartao.id}`
                }`;

            select.appendChild(option);
        }
    );

    area.appendChild(titulo);
    area.appendChild(select);

    const preview =
        criarAreaPreview();

    preview.before(area);

    return area;
}


// ============================================================
// PREVIEW
// ============================================================

function montarPreview(transacoes, erros = []) {
    const preview =
        criarAreaPreview();

    preview.style.display =
        "block";

    let html = `
        <div class="import-preview-header">
            <h3>Pré-visualização da importação</h3>
            <p>
                ${transacoes.length}
                transação(ões) válida(s) encontrada(s).
            </p>
        </div>
    `;

    if (erros.length) {
        html += `
            <div class="import-errors">
                <strong>
                    ${erros.length} item(ns) ignorado(s)
                </strong>
                ${erros
                    .slice(0, 10)
                    .map(
                        erro =>
                            `<p>${escaparHTML(erro)}</p>`
                    )
                    .join("")}
            </div>
        `;
    }

    html += `
        <div class="import-preview-table">
            <div class="import-preview-row import-preview-head">
                <span>Data</span>
                <span>Descrição</span>
                <span>Categoria</span>
                <span>Tipo</span>
                <span>Valor</span>
            </div>
    `;

    transacoes
        .slice(0, 100)
        .forEach(transacao => {
            html += `
                <div class="import-preview-row">
                    <span>
                        ${escaparHTML(
                            transacao.data
                        )}
                    </span>
                    <span>
                        ${escaparHTML(
                            transacao.descricao
                        )}
                    </span>
                    <span>
                        ${escaparHTML(
                            transacao.categoria
                        )}
                    </span>
                    <span>
                        ${escaparHTML(
                            transacao.tipo
                        )}
                    </span>
                    <span>
                        R$ ${Number(
                            transacao.valor
                        ).toFixed(2)}
                    </span>
                </div>
            `;
        });

    html += `
        </div>

        ${
            transacoes.length > 100
                ? `
                    <small>
                        Exibindo as primeiras 100
                        transações.
                    </small>
                `
                : ""
        }

        <div class="import-preview-actions">
            <button
                type="button"
                id="cancelImportBtn"
                class="btn"
            >
                Cancelar
            </button>

            <button
                type="button"
                id="confirmImportBtn"
                class="btn btn-purple"
            >
                Importar ${transacoes.length}
            </button>
        </div>
    `;

    preview.innerHTML = html;

    const cancelar =
        document.getElementById(
            "cancelImportBtn"
        );

    const confirmar =
        document.getElementById(
            "confirmImportBtn"
        );

    if (cancelar) {
        cancelar.addEventListener(
            "click",
            cancelarImportacao
        );
    }

    if (confirmar) {
        confirmar.addEventListener(
            "click",
            () => importarTransacoes(
                transacoes
            )
        );
    }
}


function cancelarImportacao() {
    importacoesPendentes = [];
    totalRegistrosImportacao = 0;
    registrosInvalidosImportacao = 0;

    const preview = document.getElementById("importPreview");
    const destino = document.getElementById("importDestination");
    if (preview) {
        preview.style.display = "none";
        preview.innerHTML = "";
    }
    if (destino) destino.remove();
    if (fileInput) fileInput.value = "";
    arquivoSelecionado = null;
}


async function prepararImportacao() {
    if (!arquivoSelecionado) {
        alert("Selecione um arquivo CSV ou OFX.");
        return;
    }

    try {
        importBtn.disabled = true;
        importBtn.textContent = "Lendo arquivo...";

        const transacoes = await lerArquivo(arquivoSelecionado);
        const resultado = validarTransacoes(transacoes);

        totalRegistrosImportacao = transacoes.length;
        registrosInvalidosImportacao = resultado.erros.length;

        console.log("Transações lidas:", transacoes);
        console.log("Válidas:", resultado.validas.length);
        console.log("Erros por linha:", resultado.erros);

        if (!resultado.validas.length) {
            throw new Error(
                "Nenhuma transação válida foi encontrada. " +
                (resultado.erros[0] || "")
            );
        }

        await carregarDestinosImportacao();
        importacoesPendentes = resultado.validas;
        criarSeletorDestino();
        montarPreview(resultado.validas, resultado.erros);
        importBtn.textContent = "Importação preparada";

    } catch (erro) {
        console.error("Erro ao preparar importação:", erro);
        alert(erro.message || "Não foi possível processar o arquivo.");
        importBtn.textContent = "Importar dados";

    } finally {
        importBtn.disabled = false;
    }
}


// ============================================================
// ENVIO PARA /transacoes// ============================================================
// ENVIO PARA /transacoes
// ============================================================

async function importarTransacoes(transacoes) {
    const destino = document.getElementById("importDestinationSelect");

    if (!destino?.value) {
        alert("Selecione a conta ou cartão de destino.");
        return;
    }

    const [tipoDestino, idDestino] = destino.value.split(":");
    if (!["conta", "cartao"].includes(tipoDestino) ||
        !/^\d+$/.test(idDestino || "")) {
        alert("O destino selecionado é inválido.");
        return;
    }

    const botao = document.getElementById("confirmImportBtn");
    if (botao) {
        botao.disabled = true;
        botao.textContent = "Importando...";
    }

    let sucesso = 0;
    let falhasEnvio = 0;

    try {
        for (const transacao of transacoes) {
            const corpo = {
                tipo: transacao.tipo,
                categoria: transacao.categoria,
                valor: Number(transacao.valor),
                descricao: transacao.descricao,
                data: transacao.data,
                conta_id: tipoDestino === "conta" ? Number(idDestino) : null,
                cartao_id: tipoDestino === "cartao" ? Number(idDestino) : null
            };

            try {
                await importarTransacaoIntegracao(corpo);
                sucesso++;
            } catch (erro) {
                if (erro?.status === 401) throw erro;
                falhasEnvio++;
                console.error("Falha ao importar transação:", erro);
            }
        }

        const totalArquivo = totalRegistrosImportacao ||
            transacoes.length + registrosInvalidosImportacao;

        await registrarImportacao({
            arquivo: arquivoSelecionado?.name || "arquivo",
            formato: detectarTipoArquivo(arquivoSelecionado),
            total: totalArquivo,
            sucesso,
            falhas: falhasEnvio,
            invalidos: registrosInvalidosImportacao
        });

        const ignorados = registrosInvalidosImportacao + falhasEnvio;
        alert(
            ignorados === 0
                ? sucesso + " transação(ões) importada(s) com sucesso."
                : sucesso + " importada(s) e " + ignorados + " ignorada(s)."
        );

        cancelarImportacao();

        try {
            await carregarDestinosImportacao();
        } catch (erroAtualizacao) {
            console.warn(
                "As transações foram processadas, mas não foi possível atualizar os destinos:",
                erroAtualizacao
            );
        }

        await carregarHistorico();

    } catch (erro) {
        console.error("Erro durante importação:", erro);
        alert(erro.message || "Ocorreu um erro durante a importação.");

    } finally {
        if (botao) {
            botao.disabled = false;
            botao.textContent = "Importar";
        }
    }
}


// ============================================================
// REGISTRO DE HISTÓRICO// ============================================================
// REGISTRO DE HISTÓRICO
// ============================================================

async function registrarImportacao(dados) {
    const total = Number(dados?.total) || 0;
    const sucesso = Number(dados?.sucesso) || 0;
    const falhasEnvio = Number(dados?.falhas) || 0;
    const invalidos = Number(dados?.invalidos) || 0;
    const ignorados = invalidos + falhasEnvio;

    const corpo = {
        nome_arquivo: String(dados?.arquivo || "arquivo"),
        formato: String(dados?.formato || "desconhecido").toLowerCase(),
        quantidade_registros: total,
        quantidade_importada: sucesso,
        quantidade_ignorados: ignorados,
        status: sucesso === 0 ? "falha" : ignorados === 0 ? "sucesso" : "parcial",
        mensagem: sucesso + " importados, " + ignorados +
            " ignorados (" + invalidos + " inválidos; " +
            falhasEnvio + " falhas no envio)"
    };

    try {
        return await registrarHistoricoImportacaoAPI(corpo);
    } catch (erro) {
        console.error("Erro ao registrar importação no histórico:", erro);
        return null;
    }
}


async function registrarExportacao(dados) {
    // O backend espera List[str] em dados_exportados.
    const listaExportada = Array.isArray(dados?.dados)
        ? dados.dados.map(item => String(item))
        : [];

    const corpo = {
        formato: String(dados?.formato || "csv").toLowerCase(),
        dados_exportados: listaExportada,
        quantidade_registros: Number(dados?.quantidade) || 0
    };

    try {
        return await registrarHistoricoExportacaoAPI(corpo);
    } catch (erro) {
        console.error("Erro ao registrar exportação no histórico:", erro);
        return null;
    }
}


// ============================================================
// EXPORTAÇÃO
// ============================================================

function obterDadosSelecionados() {
    const checkboxes =
        document.querySelectorAll(
            ".checkbox-group input[type='checkbox']"
        );

    const mapa = [
        "transacoes",
        "contas",
        "cartoes",
        "objetivos",
        "orcamentos"
    ];

    const selecionados = {};

    checkboxes.forEach(
        (checkbox, indice) => {
            selecionados[
                mapa[indice]
            ] = checkbox.checked;
        }
    );

    return selecionados;
}


async function carregarDadosParaExportacao(chavesSelecionadas) {
    return await carregarDadosFinanceiros(chavesSelecionadas);
}


function gerarCSV(dados) {
    const blocos = [];

    const escaparCampoCSV = valor => {
        if (valor === null || valor === undefined) return '""';
        if (typeof valor === "number") {
            return Number.isFinite(valor) ? String(valor) : '""';
        }
        if (typeof valor === "boolean") return '"' + String(valor) + '"';

        let texto = typeof valor === "object"
            ? JSON.stringify(valor)
            : String(valor);

        if (/^[\u0000-\u0020\uFEFF]*[=+\-@＝＋－＠]/u.test(texto)) {
            texto = "\t" + texto;
        }

        return '"' + texto.replace(/"/g, '""') + '"';
    };

    Object.entries(dados).forEach(([nome, lista]) => {
        if (!Array.isArray(lista)) return;
        blocos.push("### " + nome.toUpperCase());

        if (!lista.length) {
            blocos.push("Nenhum registro");
            blocos.push("");
            return;
        }

        const chaves = [
            ...new Set(
                lista.flatMap(item => Object.keys(item || {}))
            )
        ];

        blocos.push(chaves.map(escaparCampoCSV).join(","));
        lista.forEach(item => {
            blocos.push(
                chaves.map(chave =>
                    escaparCampoCSV(item?.[chave])
                ).join(",")
            );
        });
        blocos.push("");
    });

    return "\uFEFF" + blocos.join("\r\n");
}


function gerarJSON(dados) {
    return JSON.stringify(
        dados,
        null,
        2
    );
}


function gerarOFX(dados) {
    const transacoes = Array.isArray(dados?.transacoes)
        ? dados.transacoes
        : [];

    if (!transacoes.length) {
        throw new Error("Não há transações para incluir no arquivo OFX.");
    }

    const validacao = validarTransacoes(transacoes);
    if (validacao.validas.length !== transacoes.length) {
        throw new Error(
            "Existem transações com data, tipo ou valor inválido para exportação OFX."
        );
    }

    const formatarDataOFX = (data, horario = "120000") => {
        const iso = normalizarData(data);
        if (!iso) throw new Error("Não foi possível converter uma data para o formato OFX.");
        return iso.replaceAll("-", "") + horario;
    };

    const datas = validacao.validas.map(item => item.data).sort();
    const agora = new Date();
    const dataServidor =
        String(agora.getFullYear()).padStart(4, "0") +
        String(agora.getMonth() + 1).padStart(2, "0") +
        String(agora.getDate()).padStart(2, "0") +
        String(agora.getHours()).padStart(2, "0") +
        String(agora.getMinutes()).padStart(2, "0") +
        String(agora.getSeconds()).padStart(2, "0");

    const identificadorConta = "YOFI-CONSOLIDADO";
    let saldoMovimentacao = 0;

    const linhas = [
        '<?xml version="1.0" encoding="UTF-8" standalone="no"?>',
        '<?OFX OFXHEADER="200" VERSION="220" SECURITY="NONE" OLDFILEUID="NONE" NEWFILEUID="NONE"?>',
        "<OFX>",
        "  <SIGNONMSGSRSV1>",
        "    <SONRS>",
        "      <STATUS><CODE>0</CODE><SEVERITY>INFO</SEVERITY></STATUS>",
        "      <DTSERVER>" + dataServidor + "</DTSERVER>",
        "      <LANGUAGE>POR</LANGUAGE>",
        "    </SONRS>",
        "  </SIGNONMSGSRSV1>",
        "  <BANKMSGSRSV1>",
        "    <STMTTRNRS>",
        "      <TRNUID>1</TRNUID>",
        "      <STATUS><CODE>0</CODE><SEVERITY>INFO</SEVERITY></STATUS>",
        "      <STMTRS>",
        "        <CURDEF>BRL</CURDEF>",
        "        <BANKACCTFROM>",
        "          <BANKID>000000000</BANKID>",
        "          <ACCTID>" + identificadorConta + "</ACCTID>",
        "          <ACCTTYPE>CHECKING</ACCTTYPE>",
        "        </BANKACCTFROM>",
        "        <BANKTRANLIST>",
        "          <DTSTART>" + formatarDataOFX(datas[0], "000000") + "</DTSTART>",
        "          <DTEND>" + formatarDataOFX(datas[datas.length - 1], "235959") + "</DTEND>"
    ];

    validacao.validas.forEach((transacao, indice) => {
        const valor = Math.abs(Number(transacao.valor));
        const valorAssinado = transacao.tipo === "gasto" ? -valor : valor;
        saldoMovimentacao += valorAssinado;

        const fitid = transacao.id
            ? "YOFI-" + String(transacao.id)
            : "YOFI-" + (indice + 1) + "-" +
                formatarDataOFX(transacao.data, "000000");

        // OFX NAME is limited to 32 chars; MEMO retains up to 255 chars.
        // This maintains the original YOFI mapping and its import compatibility.
        const categoria = String(transacao.categoria || "Importado").trim();
        const descricao = String(
            transacao.descricao || categoria || "Transação YOFI"
        ).trim();

        linhas.push(
            "          <STMTTRN>",
            "            <TRNTYPE>" + (transacao.tipo === "gasto" ? "DEBIT" : "CREDIT") + "</TRNTYPE>",
            "            <DTPOSTED>" + formatarDataOFX(transacao.data) + "</DTPOSTED>",
            "            <TRNAMT>" + valorAssinado.toFixed(2) + "</TRNAMT>",
            "            <FITID>" + escaparOFX(fitid) + "</FITID>",
            "            <NAME>" + escaparOFX(categoria.slice(0, 32)) + "</NAME>",
            "            <MEMO>" + escaparOFX(descricao.slice(0, 255)) + "</MEMO>",
            "          </STMTTRN>"
        );
    });

    // The statement is synthetic; the ledger amount is the net movement, not
    // the user's real bank balance (there is no single opening balance).
    linhas.push(
        "        </BANKTRANLIST>",
        "        <LEDGERBAL>",
        "          <BALAMT>" + saldoMovimentacao.toFixed(2) + "</BALAMT>",
        "          <DTASOF>" + dataServidor + "</DTASOF>",
        "        </LEDGERBAL>",
        "      </STMTRS>",
        "    </STMTTRNRS>",
        "  </BANKMSGSRSV1>",
        "</OFX>"
    );

    return linhas.join("\n");
}


function escaparOFX(valor) {
    return String(valor || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}


function criarDownload(
    conteudo,
    nomeArquivo,
    tipo
    ) {
    const blob =
        new Blob(
            [conteudo],
            {
                type: tipo
            }
        );

    const url =
        URL.createObjectURL(
            blob
        );

    const link =
        document.createElement("a");

    link.href = url;
    link.download =
        nomeArquivo;

    document.body.appendChild(
        link
    );

    link.click();

    link.remove();

    URL.revokeObjectURL(
        url
    );
}


async function exportarDados() {
    try {
        if (exportBtn) {
            exportBtn.disabled = true;
            exportBtn.textContent = "Preparando...";
        }

        const selecionados = obterDadosSelecionados();
        const chavesSelecionadas = Object.entries(selecionados)
            .filter(([, selecionado]) => selecionado)
            .map(([chave]) => chave);

        if (!chavesSelecionadas.length) {
            alert("Selecione pelo menos um tipo de dado.");
            return;
        }

        const formato = exportFormat?.value || "csv";
        if (!["csv", "json", "ofx"].includes(formato)) {
            alert("O formato de exportação selecionado é inválido.");
            return;
        }

        if (formato === "ofx" &&
            (chavesSelecionadas.length !== 1 ||
             chavesSelecionadas[0] !== "transacoes")) {
            alert(
                "O formato OFX exporta somente transações. " +
                "Selecione apenas Transações para continuar."
            );
            return;
        }

        const dados = await carregarDadosParaExportacao(chavesSelecionadas);
        const escolhidos = {};
        chavesSelecionadas.forEach(chave => {
            escolhidos[chave] = dados[chave] || [];
        });

        let conteudo;
        let nomeArquivo;
        let mimeType;

        if (formato === "json") {
            conteudo = gerarJSON(escolhidos);
            nomeArquivo = "yofi-exportacao.json";
            mimeType = "application/json;charset=utf-8";
        } else if (formato === "csv") {
            conteudo = gerarCSV(escolhidos);
            nomeArquivo = "yofi-exportacao.csv";
            mimeType = "text/csv;charset=utf-8";
        } else {
            conteudo = gerarOFX(escolhidos);
            nomeArquivo = "yofi-exportacao.ofx";
            mimeType = "application/x-ofx";
        }

        criarDownload(conteudo, nomeArquivo, mimeType);

        const quantidade = Object.values(escolhidos).reduce(
            (total, lista) =>
                total + (Array.isArray(lista) ? lista.length : 0),
            0
        );

        await registrarExportacao({
            formato,
            dados: chavesSelecionadas,
            quantidade
        });

        await carregarHistorico();

    } catch (erro) {
        console.error("Erro ao exportar dados:", erro);
        alert(erro.message || "Não foi possível exportar os dados.");
    } finally {
        if (exportBtn) {
            exportBtn.disabled = false;
            exportBtn.textContent = "Exportar dados";
        }
    }
}


// ============================================================
// HISTÓRICO// ============================================================
// HISTÓRICO
// ============================================================

function formatarDataHistorico(data) {
    if (!data) {
        return "";
    }

    const valor =
        new Date(data);

    if (
        Number.isNaN(
            valor.getTime()
        )
    ) {
        return String(data);
    }

    return valor.toLocaleDateString(
        "pt-BR"
    );
}


function renderizarHistorico(
    itens
    ) {
    const container =
        document.querySelector(
            ".history-card"
        );

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (
        !Array.isArray(itens) ||
        !itens.length
    ) {
        container.innerHTML = `
            <div class="history-item">
                <span class="date">—</span>
                <span class="type">
                    Nenhuma operação registrada.
                </span>
                <span class="badge success">
                    —
                </span>
            </div>
        `;

        return;
    }

    itens.forEach(item => {
        const operacao =
            String(
                item.tipo ||
                item.operacao ||
                ""
            ).toLowerCase();

        const importacao =
            operacao.includes(
                "import"
            );

        const formato =
            String(
                item.formato ||
                "CSV"
            ).toUpperCase();

        const data =
            formatarDataHistorico(
                item.data ||
                item.criado_em ||
                item.criadoEm
            );

        const sucesso =
            item.status ||
            "Concluída";

        container.innerHTML += `
            <div class="history-item">
                <span class="date">
                    ${escaparHTML(data)}
                </span>

                <span class="type">
                    ${
                        importacao
                            ? "Importação"
                            : "Exportação"
                    }
                    ${escaparHTML(formato)}
                </span>

                <span class="badge success">
                    ✓ ${escaparHTML(
                        sucesso
                    )}
                </span>
            </div>
        `;
    });
}


async function carregarHistorico() {
    try {
        const {
            importacoes: listaImportacoes,
            exportacoes: listaExportacoes
        } = await buscarHistoricoIntegracoes();

        const historico = [
            ...listaImportacoes.map(item => ({
                ...item,
                tipo: "Importação"
            })),
            ...listaExportacoes.map(item => ({
                ...item,
                tipo: "Exportação"
            }))
        ]
            .sort((a, b) => new Date(b.criado_em || 0) - new Date(a.criado_em || 0))
            .slice(0, 20);

        renderizarHistorico(historico);
    } catch (erro) {
        console.warn("Não foi possível carregar o histórico:", erro);
    }
}

// ============================================================
// INICIALIZAÇÃO DA PÁGINA
// ============================================================

export async function iniciarIntegracoes() {
    // O dashboard injeta o HTML antes de chamar esta função.
    // Por isso, os elementos são capturados a cada navegação.
    fileInput = document.getElementById("fileInput");
    importBtn = document.getElementById("importBtn");
    exportBtn = document.getElementById("exportBtn");
    exportFormat = document.getElementById("exportFormat");

    const elementosObrigatorios = [
        fileInput,
        importBtn,
        exportBtn,
        exportFormat
    ];

    if (elementosObrigatorios.some(elemento => !elemento)) {
        throw new Error(
            "Não foi possível inicializar Integrações: elementos da página não encontrados."
        );
    }

    // Limpa o estado da página anterior, caso o módulo já tenha sido importado.
    arquivoSelecionado = null;
    importacoesPendentes = [];
    dadosFinanceiros = {
        transacoes: [],
        contas: [],
        cartoes: [],
        objetivos: [],
        orcamentos: []
    };

    fileInput.value = "";

    const labelArquivo = document.querySelector(
        ".file-label span:last-child"
    );

    if (labelArquivo) {
        labelArquivo.textContent = "Escolher arquivo";
    }

    fileInput.addEventListener("change", () => {
        arquivoSelecionado = fileInput.files?.[0] || null;

        const label = document.querySelector(
            ".file-label span:last-child"
        );

        if (label) {
            label.textContent = arquivoSelecionado
                ? arquivoSelecionado.name
                : "Escolher arquivo";
        }

        const destino = document.getElementById("importDestination");
        destino?.remove();

        const preview = document.getElementById("importPreview");

        if (preview) {
            preview.style.display = "none";
            preview.innerHTML = "";
        }

        importacoesPendentes = [];
        totalRegistrosImportacao = 0;
        registrosInvalidosImportacao = 0;
        importBtn.textContent = "Importar dados";
    });

    importBtn.addEventListener("click", prepararImportacao);
    exportBtn.addEventListener("click", exportarDados);

    await carregarHistorico();
}
