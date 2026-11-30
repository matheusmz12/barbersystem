export function formatarHora(iso){
    if(!iso)return "";
     return new Date(iso).toLocaleTimeString("pt-BR",{
        hour:"2-digit",
        minute:"2-digit",
     });
}