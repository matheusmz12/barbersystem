import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api.js";
import { formatarPreco } from "../utils/formatarPreco.js";

function Barbeiros() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  // Ler o servico da URL e transformar em número

  const servicoId = Number(searchParams.get("servico"));

  // GUARDA: não é um id válido? -> volta para /servicos

  const idValido = Number.isInteger(servicoId) && servicoId > 0;

  // barbeiroSelecionado: também mora na URL (?barbeiro=3)

  const barbeiroSelecionado = Number(searchParams.get("barbeiro"));

  // Estados

  const [servico, setServico] = useState(null);
  const [barbeiros, setBarbeiros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // useEffect: Promise.all com os dois api.get

  useEffect(() => {
    if (!idValido) return;

    async function buscarDados() {
      try {
        const [resServico, resBarbeiros] = await Promise.all([
          api.get(`/servicos/${servicoId}`),
          api.get("/barbeiros"),
        ]);

        setServico(resServico.data);
        setBarbeiros(resBarbeiros.data);
      } catch (error) {
        if (error.response?.status === 404) {
          navigate("/servicos", { replace: true });
          return;
        }
        setErro("Não foi possível carregar os barbeiros. Tente novamente.");
      } finally {
        setCarregando(false);
      }
    }

    buscarDados();
  }, [servicoId, idValido, navigate]);

  if (!idValido) {
    return <Navigate to="/servicos" replace />;
  }

  if (carregando) {
    return <p className="p-5 text-suave">Carregando barbeiros ...</p>;
  }

  if (erro) {
    return <p className="p-5 font-semibold text-red-700">{erro}</p>;
  }

  if (!servico) return null;

  //Tela: resumo do serviço no topo + grid de barbeiros + Continuar
  return (
    <div className="min-h-screen bg-fundo text-tinta font-sans">
      <header className="px-5 pt-5 flex flex-col gap-1.5 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Escolha um barbeiro
        </h1>
        <p className="text-suave">
          {`${servico.nome} · ${servico.duracaoMinutos} min · ${formatarPreco(servico.preco)}`}
        </p>
      </header>

      <main className="p-5 grid grid-cols-2 gap-3">
        {barbeiros.map((barbeiro) => {
          const selecionado = barbeiro.id === barbeiroSelecionado;

          return (
            <button
              key={barbeiro.id}
              type="button"
              onClick={() =>
                setSearchParams(
                  { servico: servicoId, barbeiro: barbeiro.id },
                  { replace: true },
                )
              }
              aria-pressed={selecionado}
              className={`flex flex-col items-center gap-3 py-5.5 px-3 rounded-2xl bg-white border-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-azul focus-visible:outline-offset-2 cursor-pointer  ${
                selecionado
                  ? "border-azul"
                  : "border-borda hover:border-gray-400"
              }`}
            >
              <span
                className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-extrabold ${
                  selecionado
                    ? "bg-azul-claro text-azul"
                    : "bg-gray-100 text-tinta"
                }`}
              >
                {barbeiro.nome[0]}
              </span>
              <span className="text-lg font-bold">{barbeiro.nome}</span>
            </button>
          );
        })}
      </main>
      <div className="m-5">
        <button
          type="button"
          disabled={!barbeiroSelecionado}
          onClick={() =>
            navigate(
              `/horarios?servico=${servicoId}&barbeiro=${barbeiroSelecionado}`,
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

export default Barbeiros;
