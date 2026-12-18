// ============================================================
// ESTADO GLOBAL DO YOFI
// ============================================================
//
// Este módulo mantém dados compartilhados entre as telas.
// Não armazene tokens ou credenciais aqui: a autenticação continua
// sendo controlada pelo cookie HttpOnly do backend.
//

function criarPeriodoAtual() {
    const agora = new Date();

    return {
        mes: agora.getMonth(),
        ano: agora.getFullYear()
    };
}

function criarEstadoInicial() {
    return {
        // Sessão do usuário
        usuario: null,
        usuarioId: null,
        autenticado: false,

        // Períodos independentes: navegar no calendário não altera
        // automaticamente o mês selecionado no Dashboard.
        periodoDashboard: criarPeriodoAtual(),
        periodoCalendario: criarPeriodoAtual(),

        // Dados em memória durante a sessão da página.
        dados: {
            // Cache por período: chave no formato AAAA-MM.
            dashboard: {},
            transacoes: null,
            transacoesReservadas: null,
            custosRecorrentes: null
        }
    };
}

export const estado = criarEstadoInicial();

export function definirUsuario(usuario) {
    estado.usuario = usuario ?? null;
    estado.usuarioId = usuario?.usuario_id ?? null;
    estado.autenticado = Boolean(estado.usuarioId);

    return estado.autenticado;
}

export function limparEstadoUsuario() {
    const novoEstado = criarEstadoInicial();

    estado.usuario = novoEstado.usuario;
    estado.usuarioId = novoEstado.usuarioId;
    estado.autenticado = novoEstado.autenticado;
    estado.periodoDashboard = novoEstado.periodoDashboard;
    estado.periodoCalendario = novoEstado.periodoCalendario;
    estado.dados = novoEstado.dados;
}

export function atualizarPeriodo(tipo, mes, ano) {
    if (tipo !== "dashboard" && tipo !== "calendario") {
        throw new Error(`Período desconhecido: ${tipo}`);
    }

    const periodo = tipo === "dashboard"
        ? estado.periodoDashboard
        : estado.periodoCalendario;

    periodo.mes = mes;
    periodo.ano = ano;

    return periodo;
}
