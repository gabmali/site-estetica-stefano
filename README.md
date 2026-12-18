# Emanuelle Stefano · Estética e Saúde

Site oficial da clínica de estética Emanuelle Stefano, em Barueri/SP.

🌸 **No ar:** https://emanuelle-stefano-clinica.pages.dev

## Páginas
- **Início:** apresentação com a logo da clínica em destaque, procedimentos em carrossel, resultados e depoimentos
- **Tratamentos:** catálogo completo com descrição, benefícios, duração e valores
- **Resultados:** fotos reais de antes e depois (limpeza de pele e massagem modeladora)
- **Sobre:** a profissional, o espaço e avaliações de clientes
- **Contato:** endereço, mapa, horários, formas de pagamento e dúvidas frequentes
- **Agendamento:** a cliente escolhe procedimento, dia e horário, e o pedido chega pronto no WhatsApp

## Tecnologias
HTML, CSS e JavaScript puros, sem etapa de build e sem bibliotecas externas.

## Como rodar
Abra a pasta `site` com qualquer servidor estático.

## Publicação
O site é publicado no **Cloudflare Pages** (projeto `emanuelle-stefano-clinica`), ligado a este repositório: cada alteração enviada para a branch `main` é publicada automaticamente pelo aplicativo Cloudflare Workers and Pages do GitHub. Configuração: sem comando de build, pasta de saída `site`.

## Configurações rápidas
- WhatsApp, Instagram e links do Google: `site/assets/js/main.js`
- Data da promoção: `promoEnd` em `site/assets/js/main.js`
- Dias sem atendimento e horários: `site/assets/js/agendamento.js`
- Logo: `site/assets/img/logo-es.svg`
