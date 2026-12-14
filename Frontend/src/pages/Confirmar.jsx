import { useState, useEffect } from "react";
import { Navigate, useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../services/api.js";

import { formatarDataCurta } from "../utils/formatarDataCurta.js";
import { formatarHora } from "../utils/formatarHora.js";
import { formatarPreco } from "../utils/formatarPreco.js";

function Confirmar() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  //LER A URL
  const servicoId = Number(searchParams.get("servico"));
  const barbeiroId = Number(searchParams.get("barbeiro"));
  const horario = searchParams.get("horario");

  // VALIDAR (contas com o que veio da URL)

  const idValido =
    Number.isInteger(servicoId) &&
    servicoId > 0 &&
    Number.isInteger(barbeiroId) &&
    barbeiroId > 0;

  const horarioValido =
    horario !== null && !Number.isNaN(new Date(horario).getTime());

  //STATES
  const [servico, setServico] = useState(null);
  const [barbeiro, setBarbeiro] = useState(null);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState(null);
  const [horarioOcupado, setHorarioOcupado] = useState(false);

  // BUSCAR
  useEffect(() => {
    if (!idValido) return;

    async function buscarResumo() {
      try {
        const [resServico, resBarbeiro] = await Promise.all([
          api.get(`/servicos/${servicoId}`),
          api.get(`/barbeiros/${barbeiroId}`),
        ]);
        setServico(resServico.data);
        setBarbeiro(resBarbeiro.data);
      } catch (error) {
        if (error.response?.status === 404) {
          navigate("/servicos", { replace: true });
          return;
        }
        setErro("Não foi possível carregar o resumo do agendamento.");
      } finally {
        setCarregando(false);
      }
    }

    buscarResumo();
  }, [servicoId, barbeiroId, idValido, navigate]);

  async function confirmarAgendamento() {
    setEnviando(true);
    setErroEnvio(null);
    setHorarioOcupado(false);

    try {
      await api.post("/agendamentos", {
        nome,
        telefone,
        servicoId,
        barbeiroId,
        dataHora: horario,
      });

      navigate("/sucesso", { replace: true });
    } catch (error) {
      if (error.response?.status === 409) {
        setErroEnvio(
          "Esse horário acabou de ser reservado por outra pessoa. Escolha outro horário.",
        );
        setHorarioOcupado(true);
        return;
      }

      setErroEnvio(
        error.response?.data?.message ||
          "Não foi possível confirmar o agendamento. Tente novamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  //GUARDAS (sempre DEPOIS dos hooks)

  if (!idValido) {
    return <Navigate to="/servicos" replace />;
  }

  if (!horarioValido) {
    return (
      <Navigate
        to={`/horarios?servico=${servicoId}&barbeiro=${barbeiroId}`}
        replace
      />
    );
  }

  if (carregando) {
    return <p className="p-5 text-suave">Carregando resumo ...</p>;
  }

  if (erro) {
    return <p className="p-5 font-semibold text-red-700">{erro}</p>;
  }

  if (!servico || !barbeiro) return null;

  // FORMATAR DATA E HORÁRIO

  const horarioFormatado = `${formatarDataCurta(horario)} às ${formatarHora(horario)}`;

  return (
    <div className="min-h-screen bg-fundo text-tinta font-sans">
      <main className="p-5 flex flex-col gap-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-center">
          Quase lá!
        </h1>

        <div className="bg-white border border-borda rounded-2xl p-4.5 flex flex-col gap-3">
          <div className="flex justify-between gap-3 text-[15px]">
            <span className="text-suave">Serviço</span>
            <span className="font-bold text-right">
              {servico.nome} · {servico.duracaoMinutos} min
            </span>
          </div>

          <div className="flex justify-between gap-3 text-[15px]">
            <span className="text-suave">Barbeiro</span>
            <span className="font-bold text-right">{barbeiro.nome}</span>
          </div>

          <div className="flex justify-between gap-3 text-[15px]">
            <span className="text-suave">Quando</span>
            <span className="font-bold text-right">{horarioFormatado}</span>
          </div>

          <div className="h-px bg-borda" />

          <div className="flex justify-between gap-3 text-[17px]">
            <span className="font-bold">Total</span>
            <span className="font-extrabold">
              {formatarPreco(servico.preco)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="nome" className="text-sm font-bold">
            Seu nome
          </label>
          <input
            className="h-13 px-4 rounded-xl bg-white border border-borda focus-visible:outline-2 focus-visible:outline-azul"
            type="text"
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="telefone" className="text-sm font-bold">
            WhatsApp
          </label>
          <input
            className="h-13 px-4 rounded-xl bg-white border border-borda focus-visible:outline-2 focus-visible:outline-azul"
            type="tel"
            id="telefone"
            value={telefone}
            placeholder="(99) 99999-9999"
            onChange={(e) => setTelefone(e.target.value)}
          />
          <p className="text-sm text-suave">
            Usamos só pra identificar seu agendamento.
          </p>
        </div>

        {erroEnvio && (
          <p className="text-sm font-semibold text-red-700">{erroEnvio}</p>
        )}

        {horarioOcupado && (
          <Link
            to={`/horarios?servico=${servicoId}&barbeiro=${barbeiroId}`}
            className="text-sm font-bold text-azul underline"
          >
            Escolher outro horário
          </Link>
        )}

        <button
          type="button"
          onClick={confirmarAgendamento}
          disabled={enviando || !nome || !telefone || horarioOcupado}
          className="h-14 w-full rounded-2xl bg-azul text-white font-bold transition-colors hover:bg-blue-800 disabled:opacity-50 disabled:hover:bg-azul focus-visible:outline-2 focus-visible:outline-azul focus-visible:outline-offset-2 disabled:cursor-not-allowed cursor-pointer"
        >
          {enviando ? "Confirmando..." : "Confirmar agendamento"}
        </button>
      </main>
    </div>
  );
}

export default Confirmar;
