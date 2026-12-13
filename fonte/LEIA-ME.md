# Fonte do site

O site é editado em um único arquivo, `site.html` (o mesmo HTML que é enviado para revisão).
As páginas publicadas são geradas a partir dele:

    python3 fonte/build.py fonte/site.html .

O script gera `index.html`, uma pasta por página (`/premios/`, `/quem-sou-eu/`…), `404.html`,
`sitemap.xml` e os arquivos compartilhados `assets/css/site.*.css` e `assets/js/site.*.js`.
Não edite as páginas geradas à mão: a próxima geração sobrescreve.
