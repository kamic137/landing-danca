#!/usr/bin/env bash
# Copia a landing para uma pasta de prévia dentro de outro site, fora das buscas.
#
#   scripts/copiar-previa.sh <pasta-de-destino> <endereço-público-da-pasta>
#   ex.: scripts/copiar-previa.sh ../meu-site/previa-x7k2 https://meusite.com.br/previa-x7k2
#
# Leva só o que a página usa, põe noindex nas duas páginas e troca o
# domínio-marcador pelo endereço real (a prévia do link no WhatsApp depende dele).
# Não faz commit nem publica. O endereço da prévia não deve ser escrito neste
# repositório, que é público.
set -euo pipefail

destino=${1:?faltou a pasta de destino}
endereco=${2:?faltou o endereço público, com https://}
endereco=${endereco%/}
origem=$(cd "$(dirname "$0")/.." && pwd)
[[ $endereco == https://* ]] || { echo "O endereço precisa começar com https://" >&2; exit 1; }

# Só apaga uma pasta que já seja uma cópia desta landing
if [[ -e $destino ]] && ! grep -qs 'Prévia: acesso só por link\|Cópia na S.A.I.F.A. Code' "$destino/index.html"; then
  echo "$destino já existe e não é uma prévia desta landing. Nada foi alterado." >&2
  exit 1
fi
rm -rf "$destino"
mkdir -p "$destino"
cp -R "$origem"/{index.html,debutantes.html,favicon.svg,css,js,fonts,img,video} "$destino/"
rm -f "$destino/img/.gitkeep"

# Os arquivos ficam no cache do navegador (imagens e vídeos, por semanas): a versão no
# endereço faz quem já abriu a prévia receber tudo novo
versao=$(git -C "$origem" rev-parse --short HEAD)

for pagina in index.html debutantes.html; do
  ENDERECO=$endereco VERSAO=$versao perl -0pi -e '
    s{https://\[SEU-DOMINIO\.com\.br\]/}{$ENV{ENDERECO}/}g;
    s{((?:img|video)/[\w-]+\.(?:webp|jpe?g|png|mp4))(?![\w?])}{$1?v=$ENV{VERSAO}}g;
    s{((?:href|src)=")(css/style\.css|js/script\.js)"}{$1$2?v=$ENV{VERSAO}"}g;
    s{(<meta name="viewport"[^>]*>)}{$1\n  <!-- Prévia: acesso só por link, fora das buscas -->\n  <meta name="robots" content="noindex, nofollow" />};
  ' "$destino/$pagina"
  grep -q 'content="noindex, nofollow"' "$destino/$pagina" || { echo "$pagina ficou sem noindex" >&2; exit 1; }
done
echo "Prévia copiada para $destino"
