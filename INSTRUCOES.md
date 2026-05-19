# Orçamento da Família

App web para notebook/desktop, com salvamento direto em arquivo `.json` no seu computador (ex: dentro do OneDrive). Privado — nada vai para servidor. Otimizado para Chrome e Edge no desktop.

## Como funciona

- **Painel**: cartões de resumo (mês atual, total do ano, média mensal, maior mês) + gráfico de evolução dos últimos 12 meses + gráfico por categoria do mês corrente. Use o seletor "Todos / Casa / CNPJ" para filtrar.
- **Casa**: lançamentos das despesas da casa (mês a mês). Para cada despesa há valor, data de vencimento e botão "Pago".
- **CNPJ**: mesma coisa, só que para as despesas do CNPJ (já vêm pré-programadas).
- **Histórico**: tabela cruzada mês × categoria, com totais por linha e coluna.
- **Ajustes**: gerencia categorias, armazenamento (arquivo .json), backup automático, senha de acesso (opcional) e notificações.

## Armazenamento — onde ficam seus dados

Vá em **Ajustes → Armazenamento** e escolha:

- **Criar arquivo no disco**: o app cria um `orcamento.json` em uma pasta que você escolher. Recomendado: dentro do **OneDrive**, para sincronizar automaticamente entre seus computadores.
- **Abrir arquivo existente**: se já tem um `.json` de uma instalação anterior ou de outro computador, abra-o aqui.

A partir do vínculo, **toda alteração é gravada no arquivo automaticamente** (cerca de meio segundo após cada mudança). O `localStorage` do navegador continua sendo usado como cache local.

Se a permissão de acesso ao arquivo expirar (acontece após reiniciar o navegador, por design), aparece uma barra amarela no topo pedindo para reautorizar com um clique.

## Backup

- **Manual**: Ajustes → Baixar backup (.json).
- **Automático**: ative em Ajustes → Backup → "Backup automático". Escolha 1, 7 ou 30 dias. Quando o intervalo é atingido, o app dispara um download automático na próxima abertura.

## Senha de acesso (opcional)

Em **Ajustes → Senha de acesso** você pode definir uma senha local. Quando definida, o app pede senha na abertura. Útil se o notebook é compartilhado.

Importante: **a senha NÃO criptografa o arquivo .json** — ela só bloqueia o acesso pela interface do app. Esquecer a senha não causa perda de dados: basta abrir o `.json` em outro navegador/usuário e usar Ajustes → Senha → Remover.

## Categorias pré-carregadas

**Casa**: Aluguel/Financiamento · Condomínio · Energia · Água · Gás · Internet · Telefone · Supermercado · Padaria/Hortifrúti · Combustível · Transporte · Plano de saúde · Farmácia · Educação · Lazer · Vestuário · Streaming · Cartão de crédito · Outros

**CNPJ**: PIS · Confins · ISS · DARF Prev · FGTS · Salário Secretária · Extra Secretária · Rio Card · Faxina · Bruna · Luz · Condomínio · Vivo · IPTU · ADCONT · Plano de Saúde

## Alertas de vencimento

Para cada despesa, preencha a **data de vencimento**. O app mostra um banner amarelo no Painel quando o vencimento está em 2 dias, 1 dia, no dia ou já está vencido em até 1 dia. Marque **Pago** no lançamento e o alerta some.

Notificações do sistema operacional opcionais em **Ajustes → Alertas de vencimento → Ativar notificações**.

## Hospedagem

Por ser HTML/CSS/JS puro, basta servir os arquivos por HTTPS. Opções:

1. **Netlify Drop**: arraste a pasta em https://app.netlify.com/drop.
2. **Local**: abra `index.html` por um servidor estático (`python3 -m http.server`).

> Importante: a File System Access API exige **HTTPS ou localhost**.

## Requisitos

- Navegador: **Chrome ou Edge** no desktop (Windows/Mac/Linux). Versões a partir de 2021.
- Firefox e Safari funcionam, mas sem a vinculação de arquivo — apenas `localStorage` + backup manual/automático.

## Privacidade

- Nada vai para servidor.
- O arquivo `.json` fica no seu disco (e, se você colocar no OneDrive, na sua conta OneDrive — sob seu controle).
- O cache `localStorage` pode ser limpo pelo navegador a qualquer momento; o arquivo é a fonte de verdade.
