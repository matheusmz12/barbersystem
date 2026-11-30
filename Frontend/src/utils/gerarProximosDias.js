import { formatarDataIso } from "./formatarDataIso.js";

const NOMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function gerarProximosDias(quantidade = 6) {
  const dias = [];
  const d = new Date();

  while (dias.length < quantidade) {
    if (d.getDay() !== 0) {
      dias.push({
        data: formatarDataIso(d),
        semana: NOMES[d.getDay()],
        dia: d.getDate(),
      });
    }
    d.setDate(d.getDate() + 1);
  }

  return dias;
}
