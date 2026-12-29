import {
    carregarContextoFinanceiroMYA,
    enviarMensagemMYA
} from "../API.js";

// ============================================================
// ESTADO E ELEMENTOS DA MYA
// ============================================================

let myaPage = null;
let chatContainer = null;
let chatForm = null;
let userInput = null;
let botaoEnviarMYA = null;
let buttonUpload = null;
let imageInput = null;
let imagePreview = null;
let imagePreviewImg = null;
let imagePreviewName = null;
let removeImageBtn = null;
let imageAudio = null;
let buttonAudio = null;

let imagemSelecionada = null;
let urlImagemPreview = null;
let enviandoMensagem = false;
let controllerAtual = null;
let reconhecimentoVoz = null;
let eventosMYA = null;
let observadorMYA = null;
let paginaInicializada = null;
let animationFrameMYA = null;
let loadingAtual = null;
let sessaoMYA = 0;

const mensagemErroMYAcansada =
    "A MYA está temporariamente com alta demanda. Aguarde alguns segundos e tente novamente.";

function criarDadosFinanceirosVazios() {
    return {
        resumo: {
            saldo: 0,
            ganhos: 0,
            gastos: 0
        },
        economia: {
            receitas: 0,
            despesas: 0,
            valorEconomizado: 0,
            taxa: 0
        },
        ultimasTransacoes: [],
        categorias: [],
        evolucao: [],
        contas: [],
        cartoes: []
    };
}

let dadosFinanceirosAnteriores = criarDadosFinanceirosVazios();
let dadosFinanceirosAtuais = criarDadosFinanceirosVazios();

// ============================================================
// CICLO DE VIDA
// ============================================================

function limparInicializacaoMYA() {
    sessaoMYA++;

    if (observadorMYA) {
        observadorMYA.disconnect();
        observadorMYA = null;
    }

    if (eventosMYA) {
        eventosMYA.abort();
        eventosMYA = null;
    }

    if (controllerAtual) {
        controllerAtual.abort();
        controllerAtual = null;
    }

    if (reconhecimentoVoz) {
        try {
            reconhecimentoVoz.abort();
        } catch (erro) {
            console.warn(
                "Não foi possível encerrar o reconhecimento de voz:",
                erro
            );
        }

        reconhecimentoVoz = null;
    }

    if (animationFrameMYA !== null) {
        cancelAnimationFrame(animationFrameMYA);
        animationFrameMYA = null;
    }

    if (loadingAtual) {
        if (typeof loadingAtual.pararAnimacao === "function") {
            loadingAtual.pararAnimacao();
        }

        loadingAtual.remove();
        loadingAtual = null;
    }

    if (urlImagemPreview) {
        URL.revokeObjectURL(urlImagemPreview);
        urlImagemPreview = null;
    }

    imagemSelecionada = null;
    enviandoMensagem = false;
    paginaInicializada = null;

    myaPage = null;
    chatContainer = null;
    chatForm = null;
    userInput = null;
    buttonUpload = null;
    imageInput = null;
    imagePreview = null;
    imagePreviewImg = null;
    imagePreviewName = null;
    removeImageBtn = null;
    imageAudio = null;
    buttonAudio = null;

    dadosFinanceirosAnteriores = criarDadosFinanceirosVazios();
    dadosFinanceirosAtuais = criarDadosFinanceirosVazios();
}

function observarRemocaoMYA(pagina) {
    const pai = pagina.parentElement;

    if (!pai || typeof MutationObserver === "undefined") {
        return;
    }

    observadorMYA = new MutationObserver(() => {
        if (
            paginaInicializada === pagina &&
            !pagina.isConnected
        ) {
            limparInicializacaoMYA();
        }
    });

    // Observa apenas os filhos diretos do contêiner da SPA.
    // Alterações dentro do chat não disparam a limpeza.
    observadorMYA.observe(pai, {
        childList: true
    });
}

// ============================================================
// CHAT
// ============================================================

function adicionarMensagem(
    texto,
    tipo
) {

    if (!chatContainer) {
        return null;
    }


    const messageDiv =
        document.createElement("div");


    messageDiv.classList.add(
        "message-bubble"
    );


    if (
        tipo === "user"
    ) {

        messageDiv.classList.add(
            "user-message"
        );

    } else if (
        tipo === "bot"
    ) {

        messageDiv.classList.add(
            "bot-message"
        );

    } else {

        messageDiv.classList.add(
            "error-message"
        );

    }

    if (
        tipo === "bot" &&
        typeof marked !== "undefined"
    ) {

        messageDiv.innerHTML =
            marked.parse(texto);

    } else {

        messageDiv.textContent =
            texto;

    }


    chatContainer.appendChild(
        messageDiv
    );


    chatContainer.scrollTop =
        chatContainer.scrollHeight;


    return messageDiv;

}


function criarLoading() {

    if (!chatContainer) {
        return null;
    }

    const loading = document.createElement("div");

    loading.classList.add(
        "message-bubble",
        "bot-message",
        "mya-loading"
    );

    const mensagens = [
        "MYA está pensando...",
        "MYA está analisando seus dados...",
        "MYA está preparando uma resposta...",
        "MYA está verificando as informações...",
        "MYA está organizando tudo...",
        "MYA está quase pronta..."
    ];

    loading.innerHTML = `
        <img
            src="./Imagens-Audios/MYA.png"
            alt="MYA"
            class="mya-loading-logo"
        >

        <span class="mya-loading-text">
            ${mensagens[0]}
        </span>
    `;

    chatContainer.appendChild(loading);

    chatContainer.scrollTop =
        chatContainer.scrollHeight;

    let indice = 0;

    const intervalo = setInterval(() => {

        indice = (indice + 1) % mensagens.length;

        const texto =
            loading.querySelector(".mya-loading-text");

        if (texto) {
            texto.textContent =
                mensagens[indice];
        }

        chatContainer.scrollTop =
            chatContainer.scrollHeight;

    }, 1800);

    loading.dataset.loadingInterval = "ativo";

    loading.pararAnimacao = () => {
        clearInterval(intervalo);
    };

    return loading;
}



// ============================================================
// RECONHECIMENTO DE VOZ
// ============================================================

function inicializarReconhecimentoVoz(signal) {
    const SpeechRecognitionAPI =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
        console.warn(
            "Seu navegador não suporta reconhecimento de voz."
        );
        return;
    }

    if (!buttonAudio) {
        console.error(
            'Elemento "#buttonAudo" não encontrado.'
        );
        return;
    }

    const recognition = new SpeechRecognitionAPI();
    reconhecimentoVoz = recognition;

    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.continuous = false;

    let reconhecendo = false;

    buttonAudio.addEventListener(
        "click",
        () => {
            if (reconhecendo) {
                return;
            }

            try {
                if (imageAudio) {
                    imageAudio.src =
                        "../Imagens-Audios/homepage/carregandoAudio.gif";
                }

                recognition.start();
                reconhecendo = true;
                buttonAudio.classList.add("gravando");

                console.log(
                    "Reconhecimento de voz iniciado."
                );
            } catch (erro) {
                console.error(
                    "Erro ao iniciar reconhecimento de voz:",
                    erro
                );
            }
        },
        { signal }
    );

    recognition.addEventListener(
        "result",
        evento => {
            const transcricao = Array.from(evento.results)
                .map(result => result[0])
                .map(result => result.transcript)
                .join("")
                .trim();

            if (!transcricao || !userInput) {
                return;
            }

            userInput.value = transcricao;
            userInput.focus();
        }
    );

    recognition.addEventListener(
        "error",
        evento => {
            if (imageAudio) {
                imageAudio.src =
                    "../Imagens-Audios/homepage/microfone.png";
            }

            console.error(
                "Erro no reconhecimento de voz:",
                evento.error
            );

            reconhecendo = false;
            buttonAudio.classList.remove("gravando");
        }
    );

    recognition.addEventListener(
        "end",
        () => {
            if (imageAudio) {
                imageAudio.src =
                    "../Imagens-Audios/homepage/microfone.png";
            }

            reconhecendo = false;
            buttonAudio.classList.remove("gravando");

            console.log(
                "Reconhecimento de voz encerrado."
            );
        }
    );
}

// ============================================================
// ENVIAR MENSAGEM PARA A MYA
// ============================================================

async function enviarMensagem(mensagem) {
    if (
        enviandoMensagem ||
        !mensagem ||
        !chatContainer
    ) {
        return;
    }

    enviandoMensagem = true;

    const sessaoDaRequisicao = sessaoMYA;
    const inputDaRequisicao = userInput;
    const formDaRequisicao = chatForm;
    const inputImagemDaRequisicao = imageInput;
    const previewDaRequisicao = imagePreview;
    const previewImagemDaRequisicao = imagePreviewImg;
    const imagemAtual = imagemSelecionada || null;

    if (myaPage) {
        myaPage.classList.add("mya-started");
    }

    if (inputDaRequisicao) {
        inputDaRequisicao.disabled = true;
    }

    const botaoEnviar =
        formDaRequisicao?.querySelector(".buttonMya");

    if (botaoEnviar) {
        botaoEnviar.disabled = true;
    }

    if (imagemAtual) {
        adicionarMensagem(
            mensagem + "\n📎 " + imagemAtual.name,
            "user"
        );
    } else {
        adicionarMensagem(
            mensagem,
            "user"
        );
    }

    if (inputDaRequisicao) {
        inputDaRequisicao.value = "";
        atualizarBotaoEnviarMYA();
    }

    const loading = criarLoading();
    loadingAtual = loading;
    controllerAtual = new AbortController();

    try {
        const contextoFinanceiro = {
            mes_anterior: dadosFinanceirosAnteriores,
            mes_atual: dadosFinanceirosAtuais
        };

        const formData = new FormData();

        formData.append(
            "pergunta",
            mensagem
        );

        formData.append(
            "contexto_financeiro",
            JSON.stringify(contextoFinanceiro)
        );

        if (imagemAtual) {
            formData.append(
                "imagem",
                imagemAtual
            );
        }

        const dados = await enviarMensagemMYA(
            formData,
            controllerAtual.signal
        );

        if (sessaoDaRequisicao !== sessaoMYA) {
            return;
        }

        adicionarMensagem(
            dados.resposta,
            "bot"
        );

        imagemSelecionada = null;

        if (inputImagemDaRequisicao) {
            inputImagemDaRequisicao.value = "";
        }

        if (urlImagemPreview) {
            URL.revokeObjectURL(urlImagemPreview);
            urlImagemPreview = null;
        }

        if (previewImagemDaRequisicao) {
            previewImagemDaRequisicao.src = "";
        }

        if (previewDaRequisicao) {
            previewDaRequisicao.classList.add("hidden");
        }

    } catch (erro) {
        if (
            erro.name === "AbortError" ||
            sessaoDaRequisicao !== sessaoMYA
        ) {
            return;
        }

        console.error(
            "Erro ao conversar com a MYA:",
            erro
        );

        if (erro.status === 429) {
            adicionarMensagem(
                mensagemErroMYAcansada,
                "error"
            );
        }

        adicionarMensagem(
            "Não foi possível falar com a MYA.",
            "error"
        );

    } finally {
        if (loading) {
            if (typeof loading.pararAnimacao === "function") {
                loading.pararAnimacao();
            }

            loading.remove();
        }

        if (loadingAtual === loading) {
            loadingAtual = null;
        }

        if (sessaoDaRequisicao === sessaoMYA) {
            controllerAtual = null;
            enviandoMensagem = false;

            if (inputDaRequisicao) {
                inputDaRequisicao.disabled = false;

                if (inputDaRequisicao.isConnected) {
                    inputDaRequisicao.focus();
                }
            }

            atualizarBotaoEnviarMYA();
        }
    }
}

function atualizarBotaoEnviarMYA() {
    if (!botaoEnviarMYA) return;
    botaoEnviarMYA.disabled = !userInput?.value.trim() || enviandoMensagem;
}

// ============================================================
// EVENTOS DA INTERFACE
// ============================================================

function prepararEventosChat(signal) {
    if (chatForm) {
        chatForm.addEventListener(
            "submit",
            evento => {
                evento.preventDefault();

                const mensagem = userInput?.value.trim() || "";

                if (!mensagem) {
                    return;
                }

                enviarMensagem(mensagem);
            },
            { signal }
        );
    }

    if (userInput) {
        userInput.addEventListener("input", atualizarBotaoEnviarMYA, { signal });
        userInput.addEventListener(
            "keydown",
            evento => {
                if (
                    evento.key === "Enter" &&
                    !evento.shiftKey
                ) {
                    evento.preventDefault();

                    if (chatForm) {
                        chatForm.requestSubmit();
                    }
                }
            },
            { signal }
        );
    }

    if (buttonUpload && imageInput) {
        buttonUpload.addEventListener(
            "click",
            () => {
                imageInput.click();
            },
            { signal }
        );

        imageInput.addEventListener(
            "change",
            () => {
                const arquivo = imageInput.files?.[0];

                if (!arquivo) {
                    return;
                }

                const tiposPermitidos = [
                    "image/png",
                    "image/jpeg",
                    "image/webp",
                    "image/gif"
                ];

                if (!tiposPermitidos.includes(arquivo.type)) {
                    alert("Formato de imagem não permitido.");
                    imageInput.value = "";
                    imagemSelecionada = null;
                    return;
                }

                const tamanhoMaximo = 5 * 1024 * 1024;

                if (arquivo.size > tamanhoMaximo) {
                    alert("A imagem deve ter no máximo 5 MB.");
                    imageInput.value = "";
                    imagemSelecionada = null;
                    return;
                }

                if (urlImagemPreview) {
                    URL.revokeObjectURL(urlImagemPreview);
                }

                imagemSelecionada = arquivo;
                urlImagemPreview = URL.createObjectURL(arquivo);

                if (imagePreviewName) {
                    imagePreviewName.textContent = arquivo.name;
                }

                if (imagePreviewImg) {
                    imagePreviewImg.src = urlImagemPreview;
                }

                if (imagePreview) {
                    imagePreview.classList.remove("hidden");
                }

                console.log(
                    "Imagem selecionada:",
                    arquivo.name
                );
            },
            { signal }
        );
    }

    if (removeImageBtn) {
        removeImageBtn.addEventListener(
            "click",
            () => {
                imagemSelecionada = null;

                if (imageInput) {
                    imageInput.value = "";
                }

                if (urlImagemPreview) {
                    URL.revokeObjectURL(urlImagemPreview);
                    urlImagemPreview = null;
                }

                if (imagePreviewImg) {
                    imagePreviewImg.src = "";
                }

                if (imagePreview) {
                    imagePreview.classList.add("hidden");
                }

                if (imagePreviewName) {
                    imagePreviewName.textContent =
                        "Imagem selecionada";
                }
            },
            { signal }
        );
    }
}

// ============================================================
// PROMPTS E CARROSSEL
// ============================================================

function inicializarPrompts(signal) {
    const promptList = myaPage?.querySelector(".prompt-list");

    if (!promptList) {
        return;
    }

    const originalPrompts = Array.from(promptList.children);

    if (!originalPrompts.length) {
        return;
    }

    originalPrompts.forEach(prompt => {
        promptList.appendChild(prompt.cloneNode(true));
    });

    originalPrompts.forEach(prompt => {
        promptList.appendChild(prompt.cloneNode(true));
    });

    let originalWidth = 0;

    const calculateWidth = () => {
        originalWidth = 0;

        const items = promptList.children;

        for (let i = 0; i < originalPrompts.length; i++) {
            originalWidth += items[i].offsetWidth;
        }

        originalWidth += 8 * (originalPrompts.length - 1);
    };

    calculateWidth();
    promptList.scrollLeft = originalWidth;

    window.addEventListener(
        "resize",
        calculateWidth,
        { signal }
    );

    promptList.addEventListener(
        "click",
        evento => {
            const button = evento.target.closest(
                ".prompt-card, .finance-card-prompt"
            );

            if (!button) {
                return;
            }

            const prompt = button.dataset.prompt;

            if (!prompt || !userInput) {
                return;
            }

            userInput.value = prompt;
            atualizarBotaoEnviarMYA();
            userInput.focus();
            userInput.setSelectionRange(
                userInput.value.length,
                userInput.value.length
            );
        },
        { signal }
    );

    const scrollSpeed = 0.5;

    const animatePrompts = () => {
        if (signal.aborted || !promptList.isConnected) {
            animationFrameMYA = null;
            return;
        }

        promptList.scrollLeft += scrollSpeed;

        if (
            originalWidth > 0 &&
            promptList.scrollLeft >= originalWidth * 2
        ) {
            promptList.scrollLeft -= originalWidth;
        }

        animationFrameMYA =
            window.requestAnimationFrame(animatePrompts);
    };

    animationFrameMYA =
        window.requestAnimationFrame(animatePrompts);

    promptList.addEventListener(
        "scroll",
        () => {
            if (!originalWidth) {
                return;
            }

            if (promptList.scrollLeft <= 0) {
                promptList.scrollLeft += originalWidth;
            }

            if (promptList.scrollLeft >= originalWidth * 2) {
                promptList.scrollLeft -= originalWidth;
            }
        },
        { signal }
    );
}

// ============================================================
// INICIALIZAÇÃO PÚBLICA
// ============================================================

export async function iniciarMYA() {
    const pagina = document.getElementById("myaPage");

    if (!pagina) {
        console.warn(
            'Não foi possível inicializar a MYA: elemento "#myaPage" não encontrado.'
        );
        return;
    }

    // Chamadas repetidas para a mesma instância não duplicam listeners.
    if (
        paginaInicializada === pagina &&
        eventosMYA &&
        !eventosMYA.signal.aborted
    ) {
        return;
    }

    if (paginaInicializada) {
        limparInicializacaoMYA();
    } else {
        sessaoMYA++;
    }

    paginaInicializada = pagina;

    // Os elementos são capturados novamente a cada instância da página.
    chatContainer = pagina.querySelector("#chatContainer");
    chatForm = pagina.querySelector("#chatForm");
    userInput = pagina.querySelector("#userInput");
    botaoEnviarMYA = pagina.querySelector(".buttonMya");
    buttonUpload = pagina.querySelector(".buttonUpload");
    imageInput = pagina.querySelector("#imageInput");
    imagePreview = pagina.querySelector("#imagePreview");
    imagePreviewImg = pagina.querySelector("#imagePreviewImg");
    imagePreviewName = pagina.querySelector("#imagePreviewName");
    removeImageBtn = pagina.querySelector("#removeImageBtn");
    imageAudio = pagina.querySelector("#imageAudio");
    buttonAudio = pagina.querySelector("#buttonAudo");

    imagemSelecionada = null;
    enviandoMensagem = false;
    dadosFinanceirosAnteriores = criarDadosFinanceirosVazios();
    dadosFinanceirosAtuais = criarDadosFinanceirosVazios();

    eventosMYA = new AbortController();
    const { signal } = eventosMYA;
    const sessaoDaPagina = sessaoMYA;

    observarRemocaoMYA(pagina);

    window.addEventListener(
        "pagehide",
        () => {
            if (paginaInicializada === pagina) {
                limparInicializacaoMYA();
            }
        },
        {
            once: true,
            signal
        }
    );

    prepararEventosChat(signal);
    atualizarBotaoEnviarMYA();
    inicializarReconhecimentoVoz(signal);
    inicializarPrompts(signal);

    if (userInput) {
        userInput.focus();
    }

    try {
        const contexto = await carregarContextoFinanceiroMYA();

        // Não permite que uma resposta antiga altere uma nova instância da MYA.
        if (
            sessaoDaPagina === sessaoMYA &&
            paginaInicializada === pagina &&
            pagina.isConnected
        ) {
            dadosFinanceirosAnteriores = contexto.mes_anterior;
            dadosFinanceirosAtuais = contexto.mes_atual;
        }
    } catch (erro) {
        console.error(
            "Erro ao carregar o contexto financeiro da MYA:",
            erro
        );
    }
}

// Compatibilidade temporária: o dashboard atual importa o módulo sem chamar
// iniciarMYA(). Na próxima etapa, ele passará a chamar o export a cada entrada.
iniciarMYA();

