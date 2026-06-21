import React, { useState, useEffect } from "react";
import {
  Truck,
  Search,
  MapPin,
  User,
  AlertCircle,
  Plus,
  X,
  Phone,
  Trash2,
  Calendar,
  MessageSquare,
  FileText,
  HelpCircle,
  Briefcase,
  AlertTriangle,
  TrendingUp,
  Award,
  CheckCircle,
  Info
} from "lucide-react";

// --- CONFIGURAÇÃO E DADOS ---

const LOCAL_STORAGE_KEY = "crm_tacografo_clientes";

const ETAPAS = [
  { id: "entrar_em_contato", label: "Entrar em Contato", cor: "#6366f1", bgLight: "bg-indigo-900/20", border: "border-indigo-500/30" },
  { id: "aguardando_retorno", label: "Aguardando Retorno", cor: "#f59e0b", bgLight: "bg-amber-900/20", border: "border-amber-500/30" },
  { id: "em_negociacao", label: "Em Negociação", cor: "#004b93", bgLight: "bg-blue-900/20", border: "border-blue-500/30" },
  { id: "fechado", label: "Fechado", cor: "#10b981", bgLight: "bg-emerald-900/20", border: "border-emerald-500/30" },
  { id: "perdido", label: "Perdido", cor: "#ef4444", bgLight: "bg-rose-900/20", border: "border-rose-500/30" }
];

const ORIGENS = ["Visita", "WhatsApp", "Indicação", "Outro"];
const SERVICOS_DISPONIVEIS = ["Tacógrafo", "CIV", "CIPP"];

// Fallback de UUID simples
const generateUUID = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "uuid-" + Math.random().toString(36).substr(2, 9) + "-" + Date.now().toString(36);
};

// Seed de dados iniciais
const SEED_CLIENTES = [
  {
    id: "seed-1",
    empresa: "Transportadora Rota Oeste",
    encarregado: "Mauro Silva",
    telefone: "(65) 99654-1234",
    cidade: "Lucas do Rio Verde",
    servicos: ["Tacógrafo", "CIV"],
    frota: 15,
    etapa: "entrar_em_contato",
    condicoes: "",
    origem: "Visita",
    motivoPerda: "",
    criadoEm: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    atualizadoEm: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    interacoes: [
      {
        id: "int-1-1",
        data: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "Visita",
        descricao: "Visita inicial na transportadora. Mauro demonstrou interesse em calibrar a frota inteira no próximo mês.",
        proximoPasso: "Ligar para agendar primeira vistoria."
      }
    ]
  },
  {
    id: "seed-2",
    empresa: "Grãos do Cerrado Ltda",
    encarregado: "Juliana Santos",
    telefone: "(65) 99233-8877",
    cidade: "Sorriso",
    servicos: ["Tacógrafo", "CIPP"],
    frota: 28,
    etapa: "aguardando_retorno",
    condicoes: "",
    origem: "WhatsApp",
    motivoPerda: "",
    criadoEm: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), // 9 dias atrás, sem novas interações (alerta!)
    atualizadoEm: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    interacoes: [
      {
        id: "int-2-1",
        data: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "WhatsApp",
        descricao: "Enviado orçamento detalhado para calibração de 28 tacógrafos e certificação CIPP.",
        proximoPasso: "Aguardar retorno sobre a proposta enviada."
      }
    ]
  },
  {
    id: "seed-3",
    empresa: "Logística Nova Mutum",
    encarregado: "Carlos Eduardo",
    telefone: "(65) 99911-2233",
    cidade: "Nova Mutum",
    servicos: ["CIV"],
    frota: 12,
    etapa: "em_negociacao",
    condicoes: "",
    origem: "Indicação",
    motivoPerda: "",
    criadoEm: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    atualizadoEm: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    interacoes: [
      {
        id: "int-3-1",
        data: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "Ligação",
        descricao: "Contato inicial após indicação. Carlos precisa certificar CIV em 12 caminhões.",
        proximoPasso: "Elaborar proposta comercial com desconto de frota."
      },
      {
        id: "int-3-2",
        data: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "WhatsApp",
        descricao: "Enviada proposta comercial. Negociando desconto adicional de 5% no pacote.",
        proximoPasso: "Aguardar retorno com decisão da diretoria."
      }
    ]
  },
  {
    id: "seed-4",
    empresa: "Agro Sinop Transportes",
    encarregado: "Fernando Souza",
    telefone: "(65) 99611-4455",
    cidade: "Sinop",
    servicos: ["Tacógrafo", "CIV", "CIPP"],
    frota: 40,
    etapa: "fechado",
    condicoes: "Desconto de 10% para pagamento à vista no PIX. Faturamento em 30 dias para serviços futuros.",
    origem: "Visita",
    motivoPerda: "",
    criadoEm: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    atualizadoEm: new Date().toISOString(), // Atualizado hoje (mês atual)
    interacoes: [
      {
        id: "int-4-1",
        data: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "Visita",
        descricao: "Visita presencial para apresentar os serviços de CIV/CIPP. Fernando foi muito receptivo.",
        proximoPasso: "Enviar proposta para toda a frota."
      },
      {
        id: "int-4-2",
        data: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "Visita",
        descricao: "Contrato assinado para calibração de tacógrafo e vistoria CIV/CIPP de 40 caminhões.",
        proximoPasso: "Iniciar o cronograma de serviços nas dependências da oficina."
      }
    ]
  },
  {
    id: "seed-5",
    empresa: "Trans Parecis",
    encarregado: "Adilson Ramos",
    telefone: "(65) 98122-3344",
    cidade: "Campo Novo do Parecis",
    servicos: ["CIPP"],
    frota: 8,
    etapa: "perdido",
    condicoes: "",
    origem: "Outro",
    motivoPerda: "O concorrente local cobriu nossa proposta em 15% e ofereceu deslocamento gratuito até a garagem do cliente.",
    criadoEm: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    atualizadoEm: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    interacoes: [
      {
        id: "int-5-1",
        data: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "WhatsApp",
        descricao: "Solicitação de orçamento de CIPP para 8 tanques de transporte de combustíveis.",
        proximoPasso: "Enviar proposta."
      },
      {
        id: "int-5-2",
        data: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        tipo: "Ligação",
        descricao: "Adilson informou que fechou com o concorrente por preço mais baixo.",
        proximoPasso: "Monitorar validade das vistorias daqui a 1 ano."
      }
    ]
  },
  {
    id: "seed-6",
    empresa: "Mato Grosso Logística",
    encarregado: "Roberto Dias",
    telefone: "(65) 98455-9900",
    cidade: "Cuiabá",
    servicos: ["Tacógrafo"],
    frota: 5,
    etapa: "entrar_em_contato",
    condicoes: "",
    origem: "Indicação",
    motivoPerda: "",
    criadoEm: new Date().toISOString(), // criado hoje
    atualizadoEm: new Date().toISOString(),
    interacoes: [
      {
        id: "int-6-1",
        data: new Date().toISOString(),
        tipo: "E-mail",
        descricao: "Recebemos a indicação. Enviamos e-mail de apresentação de calibração de tacógrafo digital.",
        proximoPasso: "Ligar amanhã para confirmar recebimento e propor visita presencial."
      }
    ]
  }
];

// Abstração da camada de armazenamento (Storage)
const Storage = {
  getClientes: () => {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_CLIENTES));
      return SEED_CLIENTES;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error("Erro ao ler localStorage", e);
      return SEED_CLIENTES;
    }
  },
  saveClientes: (clientes) => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(clientes));
  },
  addCliente: (cliente) => {
    const clientes = Storage.getClientes();
    const novo = {
      ...cliente,
      id: generateUUID(),
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      interacoes: cliente.interacoes || []
    };
    clientes.push(novo);
    Storage.saveClientes(clientes);
    return novo;
  },
  updateCliente: (cliente) => {
    const clientes = Storage.getClientes();
    const index = clientes.findIndex((c) => c.id === cliente.id);
    if (index !== -1) {
      const atualizado = {
        ...cliente,
        atualizadoEm: new Date().toISOString()
      };
      clientes[index] = atualizado;
      Storage.saveClientes(clientes);
      return atualizado;
    }
    return null;
  },
  deleteCliente: (id) => {
    const clientes = Storage.getClientes();
    const filtrados = clientes.filter((c) => c.id !== id);
    Storage.saveClientes(filtrados);
    return filtrados;
  }
};

// --- MÁSCARAS E AUXILIARES ---

const formatarTelefone = (value) => {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.substring(0, 2)}) ${digits.substring(2)}`;
  return `(${digits.substring(0, 2)}) ${digits.substring(2, 7)}-${digits.substring(7, 11)}`;
};

const isCurrentMonth = (dateStr) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
};

const getDiasDesdeUltimoContato = (cliente) => {
  let ultimaData = new Date(cliente.criadoEm);
  if (cliente.interacoes && cliente.interacoes.length > 0) {
    cliente.interacoes.forEach((i) => {
      const d = new Date(i.data);
      if (d > ultimaData) {
        ultimaData = d;
      }
    });
  }
  const diffTime = Date.now() - ultimaData.getTime();
  return diffTime / (1000 * 60 * 60 * 24);
};

const formatarData = (isoString) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const getUltimaInteracaoTexto = (cliente) => {
  if (!cliente.interacoes || cliente.interacoes.length === 0) {
    return "Sem contato registrado";
  }
  let maisRecente = new Date(cliente.interacoes[0].data);
  cliente.interacoes.forEach((i) => {
    const d = new Date(i.data);
    if (d > maisRecente) {
      maisRecente = d;
    }
  });
  return `Último contato: ${maisRecente.toLocaleDateString("pt-BR")}`;
};

// --- COMPONENTES ---

// 1. Header (Métricas)
function Header({ clientes }) {
  // Total de clientes ativos (etapa != "perdido")
  const totalClientesAtivos = clientes.filter((c) => c.etapa !== "perdido").length;

  // Frota em negociação (soma de frota de clientes em "em_negociacao")
  const frotaEmNegociacao = clientes
    .filter((c) => c.etapa === "em_negociacao")
    .reduce((sum, c) => sum + (Number(c.frota) || 0), 0);

  // Fechados este mês (etapa == "fechado" e atualizadoEm no mês atual)
  const fechadosEsteMes = clientes.filter((c) => {
    if (c.etapa !== "fechado") return false;
    return isCurrentMonth(c.atualizadoEm);
  }).length;

  // Sem contato há 7+ dias
  const semContatoSeteDias = clientes.filter((c) => {
    if (c.etapa === "perdido") return false;
    const dias = getDiasDesdeUltimoContato(c);
    return dias > 7;
  }).length;

  return (
    <header className="sticky top-0 z-40 bg-[#050b14]/95 backdrop-blur border-b border-[#182a44] px-6 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="bg-[#050b14] p-1.5 rounded-xl border border-[#182a44] shadow-inner shrink-0">
          <svg className="w-8 h-8 text-[#004b93]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 5.5v2.5M5.5 12h2.5M12 16v2.5M16 12h2.5M7.5 7.5l2 2M16.5 16.5l-2-2M7.5 16.5l2-2M16.5 7.5l-2 2" />
            <path d="M12 12l4-4" strokeLinecap="round" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-1">
            <span className="text-[#004b93] font-black tracking-tighter">VG</span>
            <span className="text-white font-bold tracking-tight">Tacógrafo</span>
            <span className="text-[9px] bg-[#004b93]/20 text-[#004b93] font-bold px-1.5 py-0.5 rounded border border-[#004b93]/40 ml-1">
              MVP
            </span>
          </h1>
          <p className="text-[9px] text-[#94a3b8] uppercase tracking-wider font-bold">Sistema de gestão comercial</p>
        </div>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full md:w-auto md:flex-1 md:max-w-4xl md:ml-8">
        {/* Clientes Ativos */}
        <div className="bg-[#0f1c30] p-3 rounded-lg border border-[#182a44] flex items-center justify-between gap-3 shadow-md">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#94a3b8] tracking-wider block">Clientes Ativos</span>
            <span className="text-xl font-bold text-[#f8fafc]">{totalClientesAtivos}</span>
          </div>
          <div className="bg-indigo-950/60 p-2 rounded-md border border-indigo-800/40">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
        </div>

        {/* Frota em Negociação */}
        <div className="bg-[#0f1c30] p-3 rounded-lg border border-[#182a44] flex items-center justify-between gap-3 shadow-md">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#94a3b8] tracking-wider block">Frota em Negoc.</span>
            <span className="text-xl font-bold text-[#f8fafc]">{frotaEmNegociacao} <span className="text-xs text-[#94a3b8] font-normal">veíc.</span></span>
          </div>
          <div className="bg-blue-950/60 p-2 rounded-md border border-blue-800/40">
            <Briefcase className="w-4 h-4 text-blue-400" />
          </div>
        </div>

        {/* Fechados no Mês */}
        <div className="bg-[#0f1c30] p-3 rounded-lg border border-[#182a44] flex items-center justify-between gap-3 shadow-md">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#94a3b8] tracking-wider block">Fechados Mês</span>
            <span className="text-xl font-bold text-[#10b981]">{fechadosEsteMes}</span>
          </div>
          <div className="bg-emerald-950/60 p-2 rounded-md border border-emerald-800/40">
            <Award className="w-4 h-4 text-[#10b981]" />
          </div>
        </div>

        {/* Sem Contato 7+ Dias */}
        <div className={`p-3 rounded-lg border flex items-center justify-between gap-3 shadow-md transition duration-300 ${
          semContatoSeteDias > 0
            ? "bg-rose-950/20 border-rose-500/40 text-rose-300"
            : "bg-[#0f1c30] border-[#182a44]"
        }`}>
          <div>
            <span className="text-[10px] uppercase font-bold text-[#94a3b8] tracking-wider block">Sem Contato (7d+)</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-xl font-bold ${semContatoSeteDias > 0 ? "text-rose-400" : "text-[#f8fafc]"}`}>
                {semContatoSeteDias}
              </span>
              {semContatoSeteDias > 0 && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
              )}
            </div>
          </div>
          <div className={`p-2 rounded-md ${
            semContatoSeteDias > 0 ? "bg-rose-950/80 border border-rose-800/40" : "bg-slate-800 border border-slate-700"
          }`}>
            <AlertCircle className={`w-4 h-4 ${semContatoSeteDias > 0 ? "text-rose-400" : "text-slate-400"}`} />
          </div>
        </div>
      </div>
    </header>
  );
}

// 2. Barra de Filtros
function FilterBar({ busca, setBusca, servico, setServico, origem, setOrigem, onNewCliente }) {
  return (
    <div className="bg-[#050b14] px-6 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#182a44]/60">
      {/* Busca e Dropdowns */}
      <div className="flex flex-col sm:flex-row flex-1 gap-3 max-w-3xl">
        {/* Input de Busca */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-[#94a3b8]" />
          </span>
          <input
            type="text"
            placeholder="Buscar por empresa ou cidade..."
            className="w-full pl-9 pr-4 py-2 bg-[#0f1c30] border border-[#182a44] rounded-lg text-sm text-[#f8fafc] placeholder-[#94a3b8] focus:border-[#004b93] focus:ring-1 focus:ring-[#004b93] transition duration-150"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          {busca && (
            <button
              onClick={() => setBusca("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtro de Serviço */}
        <div className="w-full sm:w-44">
          <select
            className="w-full px-3 py-2 bg-[#0f1c30] border border-[#182a44] rounded-lg text-sm text-[#f8fafc] focus:border-[#004b93] focus:ring-1 focus:ring-[#004b93] transition duration-150"
            value={servico}
            onChange={(e) => setServico(e.target.value)}
          >
            <option value="Todos">Serviço: Todos</option>
            {SERVICOS_DISPONIVEIS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de Origem */}
        <div className="w-full sm:w-44">
          <select
            className="w-full px-3 py-2 bg-[#0f1c30] border border-[#182a44] rounded-lg text-sm text-[#f8fafc] focus:border-[#004b93] focus:ring-1 focus:ring-[#004b93] transition duration-150"
            value={origem}
            onChange={(e) => setOrigem(e.target.value)}
          >
            <option value="Todos">Origem: Todos</option>
            {ORIGENS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Botão Novo Cliente */}
      <button
        onClick={onNewCliente}
        className="w-full md:w-auto bg-[#004b93] hover:bg-[#003d7a] text-white font-medium text-sm px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 transition duration-200"
      >
        <Plus className="w-4 h-4" />
        Novo Cliente
      </button>
    </div>
  );
}

// 3. Cliente Card (draggable)
function ClienteCard({ cliente, onDragStart, onClick }) {
  const diasSemContato = getDiasDesdeUltimoContato(cliente);
  const temAlerta = diasSemContato > 7 || cliente.interacoes.length === 0;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, cliente.id)}
      onClick={() => onClick(cliente)}
      className={`bg-[#050b14] rounded-lg p-3 border-2 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md hover:bg-slate-900 transition-all duration-200 group ${
        temAlerta ? "border-[#f97316]" : "border-[#182a44] hover:border-slate-600"
      }`}
    >
      <div className="flex flex-col gap-2">
        {/* Título da Empresa */}
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-[#f8fafc] text-sm group-hover:text-[#004b93] transition duration-150 break-words leading-snug">
            {cliente.empresa}
          </h4>
          {temAlerta && (
            <span className="text-[#f97316] shrink-0" title="Sem contato há mais de 7 dias ou nunca contatado">
              <AlertCircle className="w-4 h-4" />
            </span>
          )}
        </div>

        {/* Informações Básicas */}
        <div className="flex flex-col gap-1 text-[11px] text-[#94a3b8]">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{cliente.encarregado}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{cliente.cidade}</span>
          </div>
        </div>

        {/* Serviços e Frota */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-[#182a44]/40 mt-1">
          {/* Tags de Serviços */}
          <div className="flex items-center gap-1 flex-wrap">
            {cliente.servicos.map((s) => {
              let tagStyle = "bg-purple-950/60 text-purple-300 border-purple-800";
              if (s === "CIV") tagStyle = "bg-blue-950/60 text-blue-300 border-blue-800";
              if (s === "CIPP") tagStyle = "bg-emerald-950/60 text-emerald-300 border-emerald-800";

              return (
                <span
                  key={s}
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${tagStyle}`}
                >
                  {s}
                </span>
              );
            })}
          </div>

          {/* Frota */}
          {cliente.frota > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-indigo-300 bg-indigo-950/50 border border-indigo-900/50 px-1.5 py-0.5 rounded shrink-0 font-medium">
              <Truck className="w-3 h-3 text-indigo-400" />
              <span>{cliente.frota}</span>
            </div>
          )}
        </div>

        {/* Rodapé do Card (Última Interação) */}
        <div className="mt-1 pt-1.5 border-t border-[#182a44]/40 flex items-center justify-between text-[10px]">
          <span className={`font-medium ${temAlerta ? "text-[#f97316]" : "text-slate-400"}`}>
            {getUltimaInteracaoTexto(cliente)}
          </span>
          {cliente.origem && (
            <span className="text-slate-500 font-semibold px-1 rounded bg-[#0f1c30] border border-slate-700/50">
              {cliente.origem}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// 4. Coluna do Kanban
function KanbanColuna({ etapa, clientes, onDragStart, onCardClick, draggedOverColuna, setDraggedOverColuna, onDrop }) {
  const sumFrota = clientes.reduce((acc, c) => acc + (Number(c.frota) || 0), 0);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setDraggedOverColuna(etapa.id);
  };

  const handleDragLeave = () => {
    setDraggedOverColuna(null);
  };

  const handleLocalDrop = (e) => {
    e.preventDefault();
    const clienteId = e.dataTransfer.getData("text/plain");
    onDrop(clienteId, etapa.id);
  };

  const isOver = draggedOverColuna === etapa.id;

  return (
    <div
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleLocalDrop}
      className={`flex flex-col bg-[#0f1c30] rounded-lg p-3 border-2 transition-all duration-200 flex-1 min-w-[280px] h-[calc(100vh-210px)] select-none ${
        isOver ? "border-dashed border-[#004b93] bg-[#0f1c30]/70 scale-[1.01]" : "border-[#182a44]"
      }`}
    >
      {/* Header da Coluna */}
      <div className="flex items-center justify-between mb-3 shrink-0 pb-2 border-b border-[#182a44]">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{ backgroundColor: etapa.cor }}
          ></span>
          <span className="font-semibold text-sm text-[#f8fafc]">{etapa.label}</span>
        </div>
        <span className="text-[10px] bg-slate-900 text-[#94a3b8] px-2 py-0.5 rounded-full font-medium border border-slate-700">
          {clientes.length} {clientes.length === 1 ? "cliente" : "clientes"} · {sumFrota} veíc.
        </span>
      </div>

      {/* Lista de Cards com Scroll Interno */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
        {clientes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-[#182a44]/60 rounded-lg p-4 text-[#94a3b8] text-center text-xs">
            <Info className="w-5 h-5 mb-1.5 text-slate-600" />
            Nenhum cliente nesta etapa
          </div>
        ) : (
          clientes.map((c) => (
            <ClienteCard
              key={c.id}
              cliente={c}
              onDragStart={onDragStart}
              onClick={onCardClick}
            />
          ))
        )}
      </div>
    </div>
  );
}

// 5. Kanban Board (Dashboard Geral)
function KanbanBoard({ clientes, onDragStart, onCardClick, onDrop }) {
  const [draggedOverColuna, setDraggedOverColuna] = useState(null);

  return (
    <main className="flex-1 px-6 py-4 overflow-x-auto">
      <div className="flex gap-4 h-full min-w-[1400px]">
        {ETAPAS.map((etapa) => {
          const clientesNaEtapa = clientes.filter((c) => c.etapa === etapa.id);
          const clientesOrdenados = [...clientesNaEtapa].sort((a, b) => new Date(a.atualizadoEm) - new Date(b.atualizadoEm));
          return (
            <KanbanColuna
              key={etapa.id}
              etapa={etapa}
              clientes={clientesOrdenados}
              onDragStart={onDragStart}
              onCardClick={onCardClick}
              draggedOverColuna={draggedOverColuna}
              setDraggedOverColuna={setDraggedOverColuna}
              onDrop={onDrop}
            />
          );
        })}
      </div>
    </main>
  );
}

// 6. Modal de Cadastro e Edição de Cliente
function ClienteModal({ cliente, isNew, onSave, onDelete, onClose }) {
  const [formData, setFormData] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Sub-formulário de interações
  const [exibirSubForm, setExibirSubForm] = useState(false);
  const [intTipo, setIntTipo] = useState("WhatsApp");
  const [intDesc, setIntDesc] = useState("");
  const [intProximo, setIntProximo] = useState("");
  const [intError, setIntError] = useState("");

  useEffect(() => {
    if (cliente) {
      setFormData(JSON.parse(JSON.stringify(cliente)));
      setValidationError("");
      setConfirmDelete(false);
      setExibirSubForm(false);
      setIntDesc("");
      setIntProximo("");
    }
  }, [cliente]);

  if (!formData) return null;

  const handleInputChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handlePhoneInput = (e) => {
    const formatted = formatarTelefone(e.target.value);
    handleInputChange("telefone", formatted);
  };

  const handleServiceCheckbox = (servico) => {
    const active = formData.servicos || [];
    let updated;
    if (active.includes(servico)) {
      updated = active.filter((s) => s !== servico);
    } else {
      updated = [...active, servico];
    }
    handleInputChange("servicos", updated);
  };

  const handleSaveInteraction = () => {
    if (!intDesc.trim()) {
      setIntError("A descrição da interação é obrigatória.");
      return;
    }

    const novaInt = {
      id: generateUUID(),
      data: new Date().toISOString(),
      tipo: intTipo,
      descricao: intDesc.trim(),
      proximoPasso: intProximo.trim()
    };

    const updatedInteractions = [novaInt, ...(formData.interacoes || [])];

    setFormData((prev) => ({
      ...prev,
      interacoes: updatedInteractions,
      atualizadoEm: new Date().toISOString()
    }));

    // Reset inline subform
    setIntDesc("");
    setIntProximo("");
    setExibirSubForm(false);
    setIntError("");
  };

  const handleLocalSubmit = () => {
    // Validations
    if (!formData.empresa.trim()) {
      setValidationError("O nome da empresa é obrigatório.");
      return;
    }
    if (!formData.encarregado.trim()) {
      setValidationError("O nome do encarregado é obrigatório.");
      return;
    }
    if (!formData.cidade.trim()) {
      setValidationError("A cidade é obrigatória.");
      return;
    }
    if (!formData.servicos || formData.servicos.length === 0) {
      setValidationError("Selecione ao menos 1 serviço de interesse.");
      return;
    }
    if (formData.etapa === "perdido" && !formData.motivoPerda.trim()) {
      setValidationError("O motivo da perda é obrigatório na etapa Perdido.");
      return;
    }

    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#0f1c30] border border-[#182a44] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-[#f8fafc]">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-[#182a44] flex items-center justify-between shrink-0 bg-[#050b14]/40">
          <div>
            <h3 className="text-base font-bold text-white">
              {isNew ? "Cadastrar Novo Cliente" : `Editar: ${formData.empresa}`}
            </h3>
            <p className="text-xs text-[#94a3b8]">
              {isNew ? "Insira os dados do cliente para o funil" : `Cadastrado em ${formatarData(formData.criadoEm)}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scroll Content */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6 scrollbar-thin">
          {validationError && (
            <div className="bg-rose-950/40 border border-rose-800 text-rose-300 px-4 py-3 rounded-lg flex items-center gap-2.5 text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* SEÇÃO 1: Dados da Empresa */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#004b93] border-b border-[#182a44]/60 pb-1.5">
              1. Dados Cadastrais da Empresa
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#94a3b8] font-medium">Nome da Empresa *</label>
                <input
                  type="text"
                  placeholder="Ex: Transportadora Sol Nascente"
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc]"
                  value={formData.empresa}
                  onChange={(e) => handleInputChange("empresa", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#94a3b8] font-medium">Encarregado / Contato *</label>
                <input
                  type="text"
                  placeholder="Ex: João da Silva"
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc]"
                  value={formData.encarregado}
                  onChange={(e) => handleInputChange("encarregado", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#94a3b8] font-medium">Telefone (DDD + Celular) *</label>
                <input
                  type="text"
                  placeholder="(65) 99999-9999"
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc]"
                  value={formData.telefone}
                  onChange={handlePhoneInput}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#94a3b8] font-medium">Cidade *</label>
                <input
                  type="text"
                  placeholder="Ex: Sorriso"
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc]"
                  value={formData.cidade}
                  onChange={(e) => handleInputChange("cidade", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs text-[#94a3b8] font-medium">Origem do Cliente</label>
                <select
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc]"
                  value={formData.origem}
                  onChange={(e) => handleInputChange("origem", e.target.value)}
                >
                  {ORIGENS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* SEÇÃO 2: Serviços e Frota */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#004b93] border-b border-[#182a44]/60 pb-1.5">
              2. Serviços de Interesse e Frota
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Checkboxes de Serviços */}
              <div className="flex flex-col gap-2">
                <label className="text-xs text-[#94a3b8] font-medium">Serviços Pretendidos *</label>
                <div className="flex flex-col gap-2.5 mt-1">
                  {SERVICOS_DISPONIVEIS.map((s) => {
                    const isChecked = (formData.servicos || []).includes(s);
                    return (
                      <label key={s} className="flex items-center gap-2.5 cursor-pointer text-sm">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleServiceCheckbox(s)}
                          className="h-4.5 w-4.5 rounded border-[#182a44] bg-[#050b14] text-[#004b93] focus:ring-offset-[#0f1c30]"
                        />
                        <span className={isChecked ? "text-white font-medium" : "text-slate-400"}>
                          {s}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Input Frota */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#94a3b8] font-medium">Tamanho da Frota (Nº Veículos)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Ex: 10"
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc]"
                  value={formData.frota || ""}
                  onChange={(e) => handleInputChange("frota", e.target.value ? Number(e.target.value) : 0)}
                />
                <span className="text-[10px] text-slate-500">
                  Ajuda a calcular o potencial de veículos no pipeline comercial.
                </span>
              </div>
            </div>
          </div>

          {/* SEÇÃO 3: Etapa e Condições */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#004b93] border-b border-[#182a44]/60 pb-1.5">
              3. Etapa do Funil e Condições Comerciais
            </h4>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[#94a3b8] font-medium">Etapa Comercial Atual</label>
                <select
                  className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc] font-semibold"
                  value={formData.etapa}
                  onChange={(e) => handleInputChange("etapa", e.target.value)}
                >
                  {ETAPAS.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Se Fechado: Condições Comerciais */}
              {formData.etapa === "fechado" && (
                <div className="flex flex-col gap-1.5 bg-emerald-950/20 border border-emerald-800/40 p-4 rounded-lg animate-fadeIn">
                  <label className="text-xs text-[#10b981] font-bold flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Condições Comerciais Acordadas
                  </label>
                  <textarea
                    placeholder="Descreva detalhes como desconto, parcelamento, datas de vistoria..."
                    className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc] min-h-[80px]"
                    value={formData.condicoes}
                    onChange={(e) => handleInputChange("condicoes", e.target.value)}
                  />
                </div>
              )}

              {/* Se Perdido: Motivo da Perda */}
              {formData.etapa === "perdido" && (
                <div className="flex flex-col gap-1.5 bg-rose-950/20 border border-rose-800/40 p-4 rounded-lg animate-fadeIn">
                  <label className="text-xs text-rose-400 font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    Motivo da Perda *
                  </label>
                  <textarea
                    placeholder="Obrigatório. Explique por que a venda não concretizou (preço, concorrente, etc)..."
                    className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc] min-h-[80px]"
                    value={formData.motivoPerda}
                    onChange={(e) => handleInputChange("motivoPerda", e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* SEÇÃO 4: Histórico de Interações */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#182a44]/60 pb-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#004b93]">
                4. Histórico de Interações ({formData.interacoes?.length || 0})
              </h4>
              {!exibirSubForm && (
                <button
                  type="button"
                  onClick={() => setExibirSubForm(true)}
                  className="text-xs bg-[#004b93]/10 hover:bg-[#004b93]/20 border border-[#004b93]/30 text-[#004b93] px-2.5 py-1 rounded flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar Interação
                </button>
              )}
            </div>

            {/* Inline Sub-formulário */}
            {exibirSubForm && (
              <div className="bg-[#050b14]/60 border border-[#182a44] p-4 rounded-lg flex flex-col gap-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Nova Interação Comercial</span>
                  <button
                    onClick={() => {
                      setExibirSubForm(false);
                      setIntError("");
                    }}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {intError && <p className="text-xs text-rose-400 font-semibold">{intError}</p>}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-[#94a3b8] font-bold">Tipo de Contato</label>
                    <select
                      className="bg-[#0f1c30] border border-[#182a44] rounded px-2.5 py-1.5 text-xs text-white"
                      value={intTipo}
                      onChange={(e) => setIntTipo(e.target.value)}
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Ligação">Ligação</option>
                      <option value="Visita">Visita Presencial</option>
                      <option value="E-mail">E-mail</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1 sm:col-span-2">
                    <label className="text-[10px] text-[#94a3b8] font-bold">Próximo Passo / Tarefa (opcional)</label>
                    <input
                      type="text"
                      placeholder="Ex: Enviar orçamento retificado amanhã"
                      className="bg-[#0f1c30] border border-[#182a44] rounded px-2.5 py-1.5 text-xs text-white"
                      value={intProximo}
                      onChange={(e) => setIntProximo(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#94a3b8] font-bold">Descrição da Interação *</label>
                  <textarea
                    placeholder="Descreva o que foi conversado ou acordado nesta interação..."
                    className="bg-[#0f1c30] border border-[#182a44] rounded px-2.5 py-1.5 text-xs text-white min-h-[60px]"
                    value={intDesc}
                    onChange={(e) => setIntDesc(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setExibirSubForm(false);
                      setIntError("");
                    }}
                    className="px-3 py-1.5 rounded text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveInteraction}
                    className="px-3 py-1.5 rounded text-xs bg-[#004b93] hover:bg-[#003d7a] text-white font-medium transition"
                  >
                    Salvar Interação
                  </button>
                </div>
              </div>
            )}

            {/* Lista de Interações */}
            <div className="space-y-3">
              {!formData.interacoes || formData.interacoes.length === 0 ? (
                <p className="text-xs text-slate-500 italic text-center py-4 bg-[#050b14]/30 rounded-lg border border-[#182a44]/40">
                  Nenhuma interação cadastrada para este cliente.
                </p>
              ) : (
                formData.interacoes.map((int) => {
                  let badgeStyle = "bg-emerald-950/60 text-emerald-400 border border-emerald-800";
                  if (int.tipo === "Ligação") badgeStyle = "bg-blue-950/60 text-blue-300 border border-blue-800";
                  if (int.tipo === "Visita") badgeStyle = "bg-indigo-950/60 text-indigo-300 border border-indigo-800";
                  if (int.tipo === "E-mail") badgeStyle = "bg-purple-950/60 text-purple-300 border border-purple-800";

                  return (
                    <div
                      key={int.id}
                      className="bg-[#050b14]/30 border border-[#182a44]/60 rounded-lg p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-400 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          {formatarData(int.data)}
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${badgeStyle}`}>
                          {int.tipo}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 break-words font-sans whitespace-pre-line leading-relaxed">
                        {int.descricao}
                      </p>
                      {int.proximoPasso && (
                        <div className="mt-1 pt-1.5 border-t border-[#182a44]/30 flex items-start gap-1.5 text-[11px]">
                          <span className="font-bold text-[#f59e0b] shrink-0">PRÓXIMO PASSO:</span>
                          <span className="text-[#94a3b8] italic break-words">{int.proximoPasso}</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="px-6 py-4 border-t border-[#182a44] flex items-center justify-between shrink-0 bg-[#050b14]/40">
          <div>
            {!isNew && (
              <>
                {confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-400 font-semibold animate-pulse">Excluir?</span>
                    <button
                      onClick={() => onDelete(formData.id)}
                      className="bg-[#ef4444] hover:bg-rose-700 text-white text-xs px-2.5 py-1.5 rounded transition"
                    >
                      Sim
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-2.5 py-1.5 rounded transition"
                    >
                      Não
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="text-xs text-rose-400 hover:text-white bg-rose-950/30 hover:bg-[#ef4444] border border-rose-900/60 hover:border-transparent px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Excluir Cliente
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleLocalSubmit}
              className="bg-[#004b93] hover:bg-[#003d7a] text-white text-sm font-semibold px-5 py-2 rounded-lg transition shadow-md shadow-blue-500/10"
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 7. Modal de Confirmação de Perda
function ConfirmarPerdaModal({ data, onConfirm, onCancel }) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");

  if (!data) return null;

  const handleConfirm = () => {
    if (!motivo.trim()) {
      setError("O motivo da perda é obrigatório.");
      return;
    }
    onConfirm(motivo.trim());
    setMotivo("");
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#0f1c30] border border-[#182a44] rounded-xl shadow-2xl w-full max-w-md text-[#f8fafc]">
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 border-b border-[#182a44] pb-3 text-[#ef4444]">
            <div className="bg-rose-950/80 p-2 rounded-lg border border-rose-800/40">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Marcar como Perdido</h3>
          </div>

          <p className="text-xs text-[#94a3b8] leading-relaxed">
            Você está movendo o cliente <strong className="text-white">{data.empresa}</strong> para a coluna{" "}
            <strong className="text-rose-400">Perdido</strong>. É obrigatório descrever o motivo da perda comercial.
          </p>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#94a3b8] font-bold">Motivo da Perda *</label>
            <textarea
              placeholder="Ex: O preço do concorrente foi inferior; O cliente não respondeu..."
              className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc] min-h-[100px]"
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value);
                if (e.target.value.trim()) setError("");
              }}
            />
            {error && <span className="text-xs text-[#ef4444] font-semibold">{error}</span>}
          </div>

          <div className="flex justify-end gap-3 mt-2 border-t border-[#182a44] pt-3">
            <button
              onClick={onCancel}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold px-4 py-2 rounded-lg transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className="bg-[#ef4444] hover:bg-rose-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-md shadow-rose-500/10"
            >
              Confirmar Perda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 8. Modal de Confirmação de Fechamento
function ConfirmarFechamentoModal({ data, onConfirm, onCancel }) {
  const [condicoes, setCondicoes] = useState("");

  useEffect(() => {
    if (data) {
      setCondicoes(data.condicoes || "");
    }
  }, [data]);

  if (!data) return null;

  const handleConfirm = () => {
    onConfirm(condicoes.trim());
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#0f1c30] border border-[#182a44] rounded-xl shadow-2xl w-full max-w-md text-[#f8fafc]">
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 border-b border-[#182a44] pb-3 text-[#10b981]">
            <div className="bg-emerald-950/80 p-2 rounded-lg border border-emerald-800/40 animate-bounce">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Parceria Fechada! 🎉</h3>
          </div>

          <p className="text-xs text-[#94a3b8] leading-relaxed">
            Parabéns pela venda para <strong className="text-white">{data.empresa}</strong>! Descreva as
            condições comerciais acordadas nesta parceria (opcional).
          </p>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#94a3b8] font-bold">Condições Comerciais</label>
            <textarea
              placeholder="Descreva detalhes adicionais como desconto de frota, prazos de pagamento..."
              className="bg-[#050b14] border border-[#182a44] rounded-lg px-3 py-2 text-sm text-[#f8fafc] min-h-[100px]"
              value={condicoes}
              onChange={(e) => setCondicoes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 mt-2 border-t border-[#182a44] pt-3">
            <button
              onClick={onCancel}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold px-4 py-2 rounded-lg transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className="bg-[#10b981] hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-md shadow-emerald-500/10"
            >
              Confirmar Fechamento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- COMPONENTE GERAL (APP) ---

function App() {
  const [clientes, setClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);

  // Estados dos filtros
  const [busca, setBusca] = useState("");
  const [servico, setServico] = useState("Todos");
  const [origem, setOrigem] = useState("Todos");

  // Estados dos modais
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [isNewCliente, setIsNewCliente] = useState(false);

  // Estados de confirmação drag and drop
  const [pendingPerda, setPendingPerda] = useState(null);
  const [pendingFechado, setPendingFechado] = useState(null);

  // Carregar dados iniciais
  useEffect(() => {
    setClientes(Storage.getClientes());
  }, []);

  // Filtragem combinada em tempo real
  useEffect(() => {
    let list = [...clientes];

    // 1. Busca textual por empresa ou cidade (case-insensitive)
    if (busca.trim()) {
      const q = busca.toLowerCase();
      list = list.filter(
        (c) =>
          c.empresa.toLowerCase().includes(q) ||
          c.cidade.toLowerCase().includes(q)
      );
    }

    // 2. Filtro de Serviço
    if (servico !== "Todos") {
      list = list.filter((c) => (c.servicos || []).includes(servico));
    }

    // 3. Filtro de Origem
    if (origem !== "Todos") {
      list = list.filter((c) => c.origem === origem);
    }

    setClientesFiltrados(list);
  }, [clientes, busca, servico, origem]);

  // --- DRAG AND DROP NATIVO ---

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (clienteId, targetEtapaId) => {
    const targetCliente = clientes.find((c) => c.id === clienteId);
    if (!targetCliente || targetCliente.etapa === targetEtapaId) return;

    // Se for mover para fechado ou perdido, abre o respectivo modal
    if (targetEtapaId === "fechado") {
      setPendingFechado({ ...targetCliente, targetEtapa: targetEtapaId });
    } else if (targetEtapaId === "perdido") {
      setPendingPerda({ ...targetCliente, targetEtapa: targetEtapaId });
    } else {
      // Movimentação direta comum
      const updated = {
        ...targetCliente,
        etapa: targetEtapaId,
        motivoPerda: "", // Limpa campos de outras etapas
        condicoes: ""
      };
      const result = Storage.updateCliente(updated);
      if (result) {
        setClientes(Storage.getClientes());
      }
    }
  };

  // Confirmações de arrasto
  const handleConfirmPerdaDrag = (motivo) => {
    if (pendingPerda) {
      const updated = {
        ...pendingPerda,
        etapa: "perdido",
        motivoPerda: motivo,
        condicoes: ""
      };
      Storage.updateCliente(updated);
      setClientes(Storage.getClientes());
      setPendingPerda(null);
    }
  };

  const handleConfirmFechamentoDrag = (condicoes) => {
    if (pendingFechado) {
      const updated = {
        ...pendingFechado,
        etapa: "fechado",
        condicoes: condicoes,
        motivoPerda: ""
      };
      Storage.updateCliente(updated);
      setClientes(Storage.getClientes());
      setPendingFechado(null);
    }
  };

  // --- INTERAÇÃO COM FORMULÁRIOS ---

  const handleOpenNewModal = () => {
    setSelectedCliente({
      empresa: "",
      encarregado: "",
      telefone: "",
      cidade: "",
      servicos: ["Tacógrafo"],
      frota: 0,
      etapa: "entrar_em_contato",
      origem: "Visita",
      condicoes: "",
      motivoPerda: "",
      interacoes: []
    });
    setIsNewCliente(true);
  };

  const handleOpenEditModal = (cliente) => {
    setSelectedCliente(cliente);
    setIsNewCliente(false);
  };

  const handleSaveCliente = (updatedData) => {
    if (isNewCliente) {
      Storage.addCliente(updatedData);
    } else {
      Storage.updateCliente(updatedData);
    }
    setClientes(Storage.getClientes());
    setSelectedCliente(null);
  };

  const handleDeleteCliente = (id) => {
    Storage.deleteCliente(id);
    setClientes(Storage.getClientes());
    setSelectedCliente(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#050b14]">
      {/* Header com métricas em tempo real */}
      <Header clientes={clientes} />

      {/* Barra de Filtros cumulativos e Busca */}
      <FilterBar
        busca={busca}
        setBusca={setBusca}
        servico={servico}
        setServico={setServico}
        origem={origem}
        setOrigem={setOrigem}
        onNewCliente={handleOpenNewModal}
      />

      {/* Quadro Kanban principal */}
      <KanbanBoard
        clientes={clientesFiltrados}
        onDragStart={handleDragStart}
        onCardClick={handleOpenEditModal}
        onDrop={handleDrop}
      />

      {/* Modal Principal de Edição e Cadastro */}
      {selectedCliente && (
        <ClienteModal
          cliente={selectedCliente}
          isNew={isNewCliente}
          onSave={handleSaveCliente}
          onDelete={handleDeleteCliente}
          onClose={() => setSelectedCliente(null)}
        />
      )}

      {/* Modais de Confirmação para Drag-and-Drop */}
      {pendingPerda && (
        <ConfirmarPerdaModal
          data={pendingPerda}
          onConfirm={handleConfirmPerdaDrag}
          onCancel={() => setPendingPerda(null)}
        />
      )}

      {pendingFechado && (
        <ConfirmarFechamentoModal
          data={pendingFechado}
          onConfirm={handleConfirmFechamentoDrag}
          onCancel={() => setPendingFechado(null)}
        />
      )}
    </div>
  );
}

export default App;
