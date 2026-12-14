
import { NOMES_DIAS } from './diasDaSemana.js';

export function formatarDataCurta(iso) {
    const data = new Date(iso);
    const diaSemana = NOMES_DIAS[data.getDay()];
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    
    return `${diaSemana}, ${dia}/${mes}`;
}