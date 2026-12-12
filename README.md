# AgronomIA

**Inteligência que transforma o campo.**

![Ilustração de uma propriedade rural](public/campo.svg)

Aplicação local em português para organizar propriedades rurais, calcular indicadores de produção e acompanhar preços informados pelo usuário. Feita com Node.js 24, SQLite e JavaScript, sem dependências npm.

## Experimente

Extraia o projeto em uma pasta gravável. Com [Node.js 24](https://nodejs.org/) instalado, abra **Iniciar.cmd** no Windows ou execute `node server.mjs`. Acesse [o painel local](http://127.0.0.1:4387), crie uma conta de teste e cadastre uma propriedade fictícia.

Em **Cálculos → Agricultura → População de plantas**, digite 0,5 m entre linhas e 0,2 m entre plantas. O resultado esperado é 100.000 plantas/ha. Salve e confira em **Início → Histórico**.

## Estado do projeto

| Área | Disponibilidade |
| --- | --- |
| Contas e propriedades | Sessões locais, perfis, múltiplas propriedades e histórico por propriedade |
| Cálculos | 23 ferramentas com fórmula, unidades, gravação e compartilhamento |
| Solo, terras, bovinos e insumos | Registro manual e comparações aritméticas básicas |
| Mercado | Séries manuais de preços e links para notícias |
| Clima e IA | Integrações opcionais. Respostas ao vivo ainda sem validação |
| Próximas etapas | Revisão técnica, dados automáticos, marketplace e planos |

Este MVP é experimental. Use dados fictícios e valide decisões com profissionais habilitados. A base local contém informações privadas sem criptografia em repouso. Nunca publique o banco ou as credenciais.

- [Visão integral do produto e requisitos](docs/VISAO.md)
- [Arquitetura, integrações e roteiro por fase](LEIA-ME.md)
- [Como contribuir](CONTRIBUTING.md)
- [Licença MIT](LICENSE)