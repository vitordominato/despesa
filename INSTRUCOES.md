# Orçamento da Família

App web (PWA) simples e privado para a família lançar despesas mensais e acompanhar a evolução dos custos. Funciona em iPhone, Android e desktop. Os dados ficam **apenas no dispositivo** — nada vai para servidor.

## Como funciona

- **Painel**: cartões de resumo (mês atual, total do ano, média mensal, maior mês) + gráfico de evolução dos últimos 12 meses + gráfico por categoria do mês corrente. Use o seletor "Todos / Casa / CNPJ" para filtrar.
- **Casa**: lançamentos das despesas da casa (mês a mês). Para cada despesa há valor, data de vencimento e botão "Pago".
- **CNPJ**: mesma coisa, só que para as despesas do CNPJ (já vêm pré-programadas).
- **Histórico**: tabela cruzada mês × categoria, com totais por linha e coluna. Filtra por Casa / CNPJ / Todos.
- **Ajustes**: adicione, renomeie, reordene, troque a cor ou remova categorias (escolhendo Casa ou CNPJ). Ative notificações do sistema. Faça backup `.json` e restaure depois.

### Categorias pré-carregadas

**Casa**: Aluguel/Financiamento · Condomínio · Energia · Água · Gás · Internet · Telefone · Supermercado · Padaria/Hortifrúti · Combustível · Transporte · Plano de saúde · Farmácia · Educação · Lazer · Vestuário · Streaming · Cartão de crédito · Outros

**CNPJ**: PIS · Confins · ISS · DARF Prev · FGTS · Salário Secretária · Extra Secretária · Rio Card · Faxina · Bruna · Luz · Condomínio · Vivo · IPTU · ADCONT · Plano de Saúde

### Alertas de vencimento

Para cada despesa, preencha a **data de vencimento**. O app mostra um banner amarelo no Painel quando o vencimento está em 2 dias, 1 dia, no dia (ou já está vencido em até 1 dia). Marque **Pago** no lançamento e o alerta some daquela despesa.

Para receber **notificações do sistema** (fora do app), vá em **Ajustes → Ativar notificações**. No iPhone só funciona depois de "Adicionar à Tela de Início".

## Hospedar no Netlify Drop

1. Baixe esta pasta como zip e descompacte.
2. Abra https://app.netlify.com/drop e arraste a **pasta inteira** (não arquivos soltos).
3. Aguarde 10–20s. Vai aparecer uma URL `https://xxx-xxx.netlify.app` — abra para confirmar.

> Sem cadastro o site fica 24h. Para manter permanente, faça login no Netlify (Google ou email).

## Instalar no iPhone

1. Abra a URL **no Safari** (precisa ser Safari no iPhone).
2. Toque no ícone de compartilhar (□↑).
3. Toque em **Adicionar à Tela de Início**. Confirme.
4. Abre em tela cheia como um app.

## Instalar no Mac/Windows

1. Abra a URL em Chrome, Edge ou Safari.
2. Clique no ícone de "instalar" na barra de endereço (geralmente à direita).

## Backup e privacidade

- Os dados ficam no `localStorage` do navegador — **privados, no seu aparelho**.
- Faça backup periódico: **Ajustes → Baixar backup (.json)**. Guarde no iCloud/Drive.
- Para migrar para outro celular: instale o app no novo, **Ajustes → Restaurar backup**.
- Excluir uma categoria com histórico **apaga os valores dela em todos os meses anteriores** — exporte backup antes se quiser preservar.

## Funciona offline

Após a primeira visita, o service worker cacheia o app e as bibliotecas. Você pode usar sem internet.

## Problemas comuns

**"Adicionar à Tela de Início" não aparece**  
Confirme que está no Safari (não Chrome do iPhone).

**Página em branco / fica carregando**  
Na 1ª visita o app baixa React/Recharts via CDN. Espere 5s. Se persistir, recarregue. Depois funciona offline.

**Os ícones de baixo (Painel/Lançar/Histórico/Ajustes) somem**  
Atualize a página — o Safari às vezes serve uma versão antiga em cache nos primeiros segundos.
