import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api.js";

import { formatarHora } from "../utils/formatarHora.js";
import { gerarProximosDias } from "../utils/gerarProximosDias.js";

function Horarios() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [dias] = useState(() => gerarProximosDias());

  const servicoId = Number(searchParams.get("servico"));
  const barbeiroId = Number(searchParams.get("barbeiro"));
  const data = searchParams.get("data") || dias[0].data;

  const horarioSelecionado = searchParams.get("horario");

  const idValido =
    Number.isInteger(servicoId) &&
    servicoId > 0 &&
    Number.isInteger(barbeiroId) &&
    barbeiroId > 0;

  const [servico, setServico] = useState(null);
  const [barbeiro, setBarbeiro] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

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
        setErro("Não foi possível carregar os horários disponíveis.");
      }
    }

    buscarResumo();
  }, [servicoId, barbeiroId, idValido, navigate]);

  useEffect(() => {
    if (!idValido) return;

    async function buscarHorarios() {
      setCarregando(true);
      setErro(null);

      try {
        const resposta = await api.get("/agendamentos/horarios-livres", {
          params: { servicoId, barbeiroId, data },
        });
        setHorarios(resposta.data);
      } catch {
        setErro("Não foi possível carregar os horários disponíveis.");
      } finally {
        setCarregando(false);
      }
    }

    buscarHorarios();
  }, [servicoId, barbeiroId, data, idValido]);

  function selecionarHorario(horario) {
    setSearchParams(
      { servico: servicoId, barbeiro: barbeiroId, data, horario },
      { replace: true },
    );
  }

  function selecionarDia(novaData) {
    setSearchParams(
      { servico: servicoId, barbeiro: barbeiroId, data: novaData },
      { replace: true },
    );
  }

  if (!idValido) {
    return <Navigate to="/servicos" replace />;
  }

  function renderizarHorarios() {
    if (carregando) {
      return <p className="text-suave">Carregando horários ...</p>;
    }

    if (erro) {
      return <p className="font-semibold text-red-700">{erro}</p>;
    }

    if (horarios.length === 0) {
      return <p className="text-suave">Nenhum horário livre neste dia</p>;
    }

    return (
      <div className="grid grid-cols-3 gap-2.5">
        {horarios.map((horario) => {
          const selecionado = horario === horarioSelecionado;
          return (
            <button
              key={horario}
              type="button"
              onClick={() => selecionarHorario(horario)}
              aria-pressed={selecionado}
              className={`p-6 rounded-xl border-2 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-azul focus-visible:outline-offset-2 cursor-pointer ${
                selecionado
                  ? "bg-azul border-azul text-white"
                  : "bg-white border-borda hover:border-gray-400"
              }`}
            >
              {formatarHora(horario)}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fundo text-tinta font-sans">
      <header className="px-5 pt-5 flex flex-col gap-1.5 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Escolha um horário
        </h1>

        {servico && barbeiro && (
          <p className="text-suave">
            {servico.nome} com {barbeiro.nome} · {servico.duracaoMinutos} min
          </p>
        )}
      </header>

      <div className="px-5 pt-5 grid grid-cols-6 gap-1.5">
        {dias.map((item) => {
          const selecionado = item.data === data;
          return (
            <button
              key={item.data}
              type="button"
              onClick={() => selecionarDia(item.data)}
              aria-pressed={selecionado}
              className={`py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-azul focus-visible:outline-offset-2 cursor-pointer ${
                selecionado
                  ? "bg-azul border-azul text-white"
                  : "bg-white border-borda hover:border-gray-400"
              }`}
            >
              <span
                className={`text-xs font-semibold uppercase ${
                  selecionado ? "text-white/80" : "text-suave"
                }`}
              >
                {item.semana}
              </span>
              <span className="text-xl font-extrabold leading-tight">
                {item.dia}
              </span>
            </button>
          );
        })}
      </div>

      <main className="p-5">{renderizarHorarios()}</main>

      <div className="m-5">
        <button
          type="button"
          disabled={!horarioSelecionado}
          onClick={() =>
            navigate(
              `/confirmar?servico=${servicoId}&barbeiro=${barbeiroId}&horario=${horarioSelecionado}`,
            )
          }
          className="h-14 w-full rounded-2xl bg-azul text-white font-bold transition-colors hover:bg-blue-800 disabled:opacity-50 disabled:hover:bg-azul focus-visible:outline-2 focus-visible:outline-azul focus-visible:outline-offset-2 disabled:cursor-not-allowed cursor-pointer"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

export default Horarios;
