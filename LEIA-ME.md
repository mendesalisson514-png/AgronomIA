# AgronomIA
Inteligência que transforma o campo.

## Início rápido
Extraia o ZIP em uma pasta gravável. Com Node.js 24 instalado, abra Iniciar.cmd no Windows e mantenha a janela aberta. Se necessário, acesse http://127.0.0.1:4387 no mesmo computador. Em outro sistema execute node server.mjs na pasta. Não há pacotes npm para instalar. Use Ctrl+C para parar.

Crie uma conta local. O e-mail é um identificador sem confirmação ou recuperação. Cadastre uma propriedade no painel. Altere ou exclua pelo ícone de perfil. Os registros dependem da propriedade selecionada. Copie campo.sqlite com o servidor parado para fazer backup. O arquivo contém dados privados sem criptografia em repouso. Não compartilhe esse arquivo nem o .env. Use dados de teste nesta versão.

## Arquitetura
A interface em public/ consome uma API JSON de mesma origem ligada somente ao endereço de loopback. server.mjs valida a sessão e a propriedade a cada acesso. SQLite armazena users (perfil e hash scrypt), sessions (hash do token e expiração de 24h), farms (várias por conta) e entries (histórico por propriedade e tipo). A exclusão de propriedade apaga os registros associados. Cada perfil de navegador mantém uma sessão. O modo local dispensa hospedagem e build. Para escalar, migrar os dados para PostgreSQL com políticas por usuário e organização, separar anexos em armazenamento privado e adotar autenticação gerenciada com recuperação.

## Integrações
- IA opcional. Configure OPENAI_API_KEY no ambiente do servidor ou em .env junto de Iniciar.cmd, no formato OPENAI_API_KEY=sua_chave. Reinicie. O modelo padrão é gpt-4.1-mini e pode ser alterado com OPENAI_MODEL. O uso da API pode gerar cobrança. Não há chave incluída. assistant.mjs usa a Responses API com store=false, texto, JPG, PNG ou PDF de até 5 MB. O servidor guarda os textos no histórico, sem guardar o anexo. O contexto opcional inclui a ficha da propriedade e até quatro trocas anteriores. Não há busca bibliográfica automática ou modelo próprio treinado. Consulte https://platform.openai.com/docs/api-reference/responses
- Clima opcional via navegador e https://open-meteo.com/en/docs . Salvar coordenadas ativa as consultas. Previsão de 15 dias e 7 dias anteriores de modelo. Revise licenciamento antes da exploração comercial. IA e clima não foram validados com respostas reais neste ambiente.
- Mercado manual. Compare apenas preços de mesma unidade, praça, produto e fonte. Para variar em 1, 7 ou 30 dias é necessário registro na data exata. Notícias por links externos.
- Calculadoras em public/calc.js. Execute node formulas.mjs e node test.mjs na pasta. O segundo usa banco em memória e porta 4389. Os testes verificam aritmética e fluxos da API, sem validar decisões profissionais.

## Continuação por fase
1. Base local funcional. Antes da publicação, testar recuperação, permissões, auditoria, exclusão de conta, backups, HTTPS, acessibilidade, privacidade e LGPD.
2. Validar a IA com credenciais, limites de custo, referências técnicas revisadas e avaliações de segurança.
3. Revisar fórmulas com profissional habilitado. Solo é um registro manual. Ainda faltam interpretação automatizada validada, recomendações regionais e ferramentas avançadas.
4. Integrar cotações licenciadas e notícias. Bovinos, terras e insumos têm comparações aritméticas básicas, sem parecer técnico, classificação de compra ou verificação documental.
5. AgroNegócios pendente. Prever anúncios, fotos, contatos, favoritos, denúncias, moderação e prevenção de fraude antes de publicar.
6. Sem pagamentos. Gratuito previsto com ferramentas básicas, Pro com multimodal e histórico avançado e Empresarial com equipes e relatórios. Validar limites, isolamento entre organizações e permissões antes de ativar assinaturas.

A interface se adapta a telas estreitas. Esta distribuição não inclui acesso remoto, hospedagem, aplicativo nativo ou garantia de disponibilidade.
