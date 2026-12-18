// ============================================================
// YOFI - PONTO DE ENTRADA DA APLICAÇÃO
// ============================================================
//
// Responsabilidades deste arquivo:
// 1. Verificar a sessão do usuário uma única vez ao iniciar.
// 2. Guardar os dados do usuário no estado compartilhado.
// 3. Registrar as rotas da aplicação.
// 4. Inicializar o router.
//
// IMPORTANTE:
// - O router controla navegação e carregamento de páginas.
// - API.js continua responsável pelas requisições HTTP.
// - Cada módulo em ./pages/ será responsável pela sua própria tela.
// - Não coloque aqui eventos específicos de botões ou regras financeiras.

// ============================================================
// IMPORTS
// ============================================================

import { apiGet, AUTH_URL } from "./API.js";
import { definirUsuario, limparEstadoUsuario } from "./state.js";

import {
    registerRoute,
    startRouter
} from "./router.js";

// ============================================================
// CONFIGURAÇÃO DAS ROTAS
// ============================================================
//
// Os módulos de página serão criados/adaptados gradualmente.
// O import() é dinâmico: o JavaScript da tela só será solicitado
// quando a rota correspondente for acessada.
//
// Por enquanto registramos apenas o Dashboard. As demais rotas
// serão adicionadas quando seus módulos forem preparados.

function registrarRotas() {
    registerRoute(
        "/dashboard",
        () => import("./pages/dashboard.js"),
        {
            // O container definitivo será definido na correção
            // do page.html, na próxima etapa.
            container: "#page-content",
            // O caminho do CSS será definido após confirmar a
            // organização final dos estilos na etapa do page.html.
            styles: []
        }
    );
}

// ============================================================
// AUTENTICAÇÃO INICIAL
// ============================================================
//
// A chamada /me acontece uma vez por carregamento da aplicação.
// As telas devem consultar state.js depois disso, em vez de
// repetir a verificação a cada navegação.

async function verificarSessaoInicial() {
    try {
        const { resposta, dados } = await apiGet("/me");

        if (!resposta.ok || !dados?.usuario_id) {
            limparEstadoUsuario();
            window.location.replace(AUTH_URL);
            return false;
        }

        definirUsuario(dados);

        console.log("YOFI: sessão autenticada.", {
            usuarioId: dados.usuario_id
        });

        return true;

    } catch (erro) {
        console.error("Erro ao verificar a sessão do YOFI:", erro);

        limparEstadoUsuario();
        window.location.replace(AUTH_URL);

        return false;
    }
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

async function iniciarAplicacao() {
    console.log("Iniciando YOFI...");

    // Não registra eventos nem carrega páginas antes de confirmar
    // que existe uma sessão válida.
    const autenticado = await verificarSessaoInicial();

    if (!autenticado) {
        return;
    }

    registrarRotas();

    startRouter({
        container: "#page-content",
        defaultRoute: "/dashboard"
    });

    console.log("YOFI iniciado.");
}

// Evita inicialização duplicada caso app.js seja importado
// acidentalmente por mais de um módulo.
let inicializacao = null;

export function iniciarYOFI() {
    if (!inicializacao) {
        inicializacao = iniciarAplicacao();
    }

    return inicializacao;
}

// O app.js será carregado uma única vez pelo page.html com
// <script type="module" src="JS/app.js"></script>.
iniciarYOFI();
