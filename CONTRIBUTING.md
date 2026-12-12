# Contribuindo

Para relatar um erro, descreva versão do Node, navegador, passos, resultado esperado e resultado observado. Use dados fictícios. Não publique chaves, documentos, endereços ou dados de propriedades.

Antes de abrir um pull request, rode na raiz do projeto

```sh
node --check public/main.js
node formulas.mjs
node test.mjs
```

O teste da API usa SQLite em memória e a porta 4389. Para modificar uma fórmula, inclua referência técnica, unidades, hipóteses, limitações e um exemplo verificável em formulas.mjs. Para mudanças na interface, verifique celular e desktop. Descreva as limitações que ainda precisam de validação.